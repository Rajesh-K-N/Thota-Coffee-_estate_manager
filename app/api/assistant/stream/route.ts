import { requireEstateOwner } from "@/lib/owner";
import { NextRequest } from "next/server";

const requests = new Map<string, { count: number; resetAt: number }>();
const encoder = new TextEncoder();

function sse(data: unknown) {
  return encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  const { supabase, estateId, user } = await requireEstateOwner();
  const body = await request.json().catch(() => null);
  const cleanQuestion = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : "";
  if (!cleanQuestion) return Response.json({ error: "Enter a question." }, { status: 400 });

  if (/^(hey|hi|hello|hiya|good (morning|afternoon|evening))[\s!.,]*$/i.test(cleanQuestion)) {
    const greeting = "Hi! I can help explain estate totals, weekly production, costs, and whether the available records are sufficient.";
    return new Response(new Blob([`${JSON.stringify({ text: greeting })}\n\n`].map((line) => `data: ${line}`)), {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });
  }

  const now = Date.now();
  const bucket = requests.get(user.id);
  if (bucket && bucket.resetAt > now && bucket.count >= 10) {
    return Response.json({ error: "Request limit reached. Try again later." }, { status: 429 });
  }
  requests.set(user.id, bucket && bucket.resetAt > now
    ? { count: bucket.count + 1, resetAt: bucket.resetAt }
    : { count: 1, resetAt: now + 60 * 60 * 1000 });

  const since = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const today = new Date(now).toISOString().slice(0, 10);
  const databaseStartedAt = performance.now();
  const [entries, blocks, expenses] = await Promise.all([
    supabase.from("entries").select("entry_date,is_picking,kg_picked,quantity,casual_full,casual_half").eq("estate_id", estateId).gte("entry_date", since).lte("entry_date", today),
    supabase.from("blocks").select("id,name,acres").eq("estate_id", estateId),
    supabase.from("expenses").select("spent_on,category,amount").eq("estate_id", estateId).gte("spent_on", since).lte("spent_on", today),
  ]);
  const databaseMs = performance.now() - databaseStartedAt;
  if (entries.error || blocks.error || expenses.error) {
    return Response.json({ error: "Estate records could not be loaded." }, { status: 500 });
  }

  const entryRows = entries.data ?? [];
  const blockRows = blocks.data ?? [];
  const expenseRows = expenses.data ?? [];
  const facts = {
    period: `${since} to ${today}`,
    totals: {
      entryCount: entryRows.length,
      totalKg: entryRows.reduce((sum, row) => sum + (row.is_picking ? Number(row.kg_picked ?? 0) : 0), 0),
      expenseTotal: expenseRows.reduce((sum, row) => sum + Number(row.amount), 0),
      totalAcres: blockRows.reduce((sum, row) => sum + Number(row.acres), 0),
      blockCount: blockRows.length,
    },
  };

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY is not configured." }, { status: 500 });
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const geminiStartedAt = performance.now();
  const abortController = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    abortController.abort();
  }, 20_000);
  let upstream: Response;
  try {
    upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: abortController.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Use only these estate facts. Answer in short, plain sentences. Use a simple list only when needed. Never use headings or tables. Keep the complete reply to 3 short sentences or fewer. Do not invent records or mention workers.\nFacts: ${JSON.stringify(facts)}\nQuestion: ${cleanQuestion}` }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 240, thinkingConfig: { thinkingLevel: "minimal" } },
      }),
    });
  } catch (error) {
    clearTimeout(timeout);
    if (abortController.signal.aborted) return Response.json({ error: "The assistant took too long. Please try again." }, { status: 504 });
    throw error;
  }
  if (!upstream.ok) {
    clearTimeout(timeout);
    const details = (await upstream.text()).slice(0, 300);
    return Response.json({ error: `AI request failed (${upstream.status}). ${details}` }, { status: 502 });
  }
  if (!upstream.body) {
    clearTimeout(timeout);
    return Response.json({ error: "The assistant stream was unavailable." }, { status: 502 });
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let firstTextAt: number | null = null;
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body!.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() ?? "";
          for (const event of events) {
            const data = event.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("");
            if (!data) continue;
            try {
              const chunk = JSON.parse(data);
              const text = chunk.candidates?.flatMap((candidate: { content?: { parts?: { text?: string }[] } }) =>
                candidate.content?.parts?.map((part) => part.text).filter(Boolean) ?? []
              ).join("") ?? "";
              if (text) {
                firstTextAt ??= performance.now();
                controller.enqueue(sse({ text }));
              }
            } catch {
              controller.enqueue(sse({ error: "The assistant stream returned invalid data." }));
            }
          }
        }
        if (buffer.trim()) {
          const data = buffer.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("");
          if (data) {
            const chunk = JSON.parse(data);
            const text = chunk.candidates?.flatMap((candidate: { content?: { parts?: { text?: string }[] } }) =>
              candidate.content?.parts?.map((part) => part.text).filter(Boolean) ?? []
            ).join("") ?? "";
            if (text) controller.enqueue(sse({ text }));
          }
        }
        controller.enqueue(sse({ done: true }));
        console.info("assistant_timing", JSON.stringify({
          databaseMs: Math.round(databaseMs),
          geminiFirstTextMs: firstTextAt == null ? null : Math.round(firstTextAt - geminiStartedAt),
          geminiFullReplyMs: Math.round(performance.now() - geminiStartedAt),
          totalMs: Math.round(performance.now() - startedAt),
        }));
      } catch (error) {
        controller.enqueue(sse({ error: timedOut ? "The assistant took too long. Please try again." : error instanceof Error ? error.message : "The assistant stream failed." }));
      } finally {
        clearTimeout(timeout);
        reader.releaseLock();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" },
  });
}
