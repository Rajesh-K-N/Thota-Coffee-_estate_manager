"use server";

import { requireEstateOwner } from "@/lib/owner";

const requests = new Map<string, { count: number; resetAt: number }>();

export async function askAssistant(question: string) {
  const { supabase, estateId, user } = await requireEstateOwner();
  const cleanQuestion = question.trim().slice(0, 500);
  if (!cleanQuestion) throw new Error("Enter a question.");

  if (/^(hey|hi|hello|hiya|good (morning|afternoon|evening))[\s!.,]*$/i.test(cleanQuestion)) {
    return "Hi! I can help explain estate totals, weekly production, costs, and whether the available records are sufficient.";
  }

  const now = Date.now();
  const bucket = requests.get(user.id);
  if (bucket && bucket.resetAt > now && bucket.count >= 10) {
    throw new Error("Request limit reached. Try again later.");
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
  if (entries.error || blocks.error || expenses.error) throw new Error("Estate records could not be loaded.");

  const entryRows = entries.data ?? [];
  const blockRows = blocks.data ?? [];
  const expenseRows = expenses.data ?? [];
  const totalKg = entryRows.reduce((sum, row) => sum + (row.is_picking ? Number(row.kg_picked ?? 0) : 0), 0);
  const expenseTotal = expenseRows.reduce((sum, row) => sum + Number(row.amount), 0);
  const totalAcres = blockRows.reduce((sum, row) => sum + Number(row.acres), 0);
  const facts = {
    period: `${since} to ${today}`,
    entryCount: entryRows.length,
    totalKg,
    expenseTotal,
    totalAcres,
    yieldPerAcre: totalAcres ? totalKg / totalAcres : null,
    blockCount: blockRows.length,
  };

  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured.");
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-helium";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Use only these estate facts. Explain plainly. If insufficient, say so. Do not invent records or mention workers.\nFacts: ${JSON.stringify(facts)}\nQuestion: ${cleanQuestion}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1000 },
    }),
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`AI request failed (${response.status}). ${details.slice(0, 300)}`);
  }
  const data = await response.json();
  const reply = data.candidates?.flatMap((candidate: { content?: { parts?: { text?: string }[] } }) =>
    candidate.content?.parts?.map((part) => part.text).filter(Boolean) ?? []
  ).join("\n").trim();
  if (!reply) throw new Error("The assistant returned no reply. Please try again.");
  return reply;
}
