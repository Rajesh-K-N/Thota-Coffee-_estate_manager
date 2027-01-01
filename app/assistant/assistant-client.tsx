"use client";

import { useState } from "react";
import { askAssistant } from "./actions";

export function AssistantClient() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError("");
    setAnswer("");
    try {
      setAnswer(await askAssistant(question));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to ask the assistant.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-bold">Estate Assistant</h1>
      <p className="mt-2 text-muted-foreground">The assistant explains estate totals calculated by the app. It does not receive worker names or send emails.</p>
      <label className="mt-8 block text-sm font-bold">Question<textarea value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} rows={4} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background p-4" /></label>
      <button onClick={submit} disabled={loading || !question.trim()} className="mt-4 min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50">{loading ? "Thinking…" : "Ask"}</button>
      {loading && <p role="status" className="mt-4 text-muted-foreground">Waiting for a reply…</p>}
      {error && <p role="alert" className="mt-5 font-bold text-destructive">{error}</p>}
      {answer && <div role="status" className="mt-6 whitespace-pre-wrap rounded-[var(--radius-card)] border border-border bg-card p-6">{answer}</div>}
    </section>
  );
}
