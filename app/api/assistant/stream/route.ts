import { requireEstateOwner } from "@/lib/owner";
import { NextRequest } from "next/server";

const requests = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const { supabase, estateId, user } = await requireEstateOwner();
  const body = await request.json().catch(() => null);
  const cleanQuestion = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : "";
  if (!cleanQuestion) {
    return Response.json({ error: "Enter a question." }, { status: 400 });
  }

  if (/^(hey|hi|hello|hiya|good (morning|afternoon|evening))[\s!.,]*$/i.test(cleanQuestion)) {
    return new Response(`data: ${JSON.stringify({ text: "Hi! I can help explain estate totals, weekly production, costs, and whether the available records are sufficient." })}\n\ndata: [DONE]\n\n`, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" },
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
  const [entries, blocks, expenses] = await Promise.all([
    supabase.from("entries").select("entry_date,is_picking,kg_picked,quantity,casual_full,casual_half").eq("estate_id", estateId).gte("entry_date", since).lte("entry_date", today),
    supabase.from("blocks").select("id,name,acres").eq("estate_id", estateId),
    supabase.from("expenses").select("spent_on,category,amount").eq("estate_id", estateId).gte("spent_on", since).lte("spent_on", today),
  ]);
  if (entries.error || blocks.error || expenses.error) {
    return Response.json({ error: "Estate records could not be loaded." }, { status: 500 });
  }

  const entryRows = entries.data ?? [];
  const blockRows = blocks.data ?? [];
  const expenseRows = expenses.data ?? [];
  const facts = {
    period: `${since} to ${today}`,
    entryCount: entryRows.length,
    totalKg: entryRows.reduce((sum, row) => sum + (row.is_picking ? Number(row.kg_picked ?? 0) : 0), 0),
    expenseTotal: expenseRows.reduce((sum, row) => sum + Number(row.amount), 0),
    totalAcres: blockRows.reduce((sum, row) => sum + Number(row.acres), 0),
    blockCount: blockRows.length,
  };

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY is not configured." }, { status: 500 });
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-helium";
  const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Use only these estate facts. Explain plainly. If insufficient, say so. Do not invent records or mention workers.\nFacts: ${JSON.stringify(facts)}\nQuestion: ${cleanQuestion}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1000 },
    }),
  });
  if (!upstream.ok) {
    const details = (await upstream.text()).slice(0, 300);
    return Response.json({ error: `AI request failed (${upstream.status}). ${details}` }, { status: 502 });
  }
  if (!upstream.body) return Response.json({ error: "The assistant stream was unavailable." }, { status: 502 });

  const decoder = new TextDecoder();
  let buffer = "";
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
              if (text) controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text })}\n\n`));
            } catch {
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ error: "The assistant stream returned invalid data." })}\n\n`));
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
            if (text) controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text })}\n\n`));
          }
        }
        controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
      } catch (error) {
        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ error: error instanceof Error ? error.message : "The assistant stream failed." })}\n\n`));
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" },
  });
}
