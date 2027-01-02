"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

export function AssistantClient() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);

  async function submit() {
    setLoading(true);
    setStreaming(false);
    setError("");
    setAnswer("");
    try {
      const response = await fetch("/api/assistant/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Unable to ask the assistant.");
      }
      if (!response.body) throw new Error("The assistant stream was unavailable.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedText = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        for (const event of events) {
          const data = event.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("");
          if (data === "[DONE]") continue;
          const chunk = JSON.parse(data);
          if (chunk.error) throw new Error(chunk.error);
          if (chunk.text) {
            receivedText = true;
            setStreaming(true);
            setAnswer((current) => current + chunk.text);
          }
        }
      }
      if (!receivedText) throw new Error("The assistant returned no reply. Please try again.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to ask the assistant.");
    } finally {
      setLoading(false);
      setStreaming(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-bold">Estate Assistant</h1>
      <p className="mt-2 text-muted-foreground">The assistant explains estate totals calculated by the app. It does not receive worker names or send emails.</p>
      <label className="mt-8 block text-sm font-bold">Question<textarea value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} rows={4} className="mt-2 w-full rounded-[var(--radius-input)] border border-input bg-background p-4" /></label>
      <button onClick={submit} disabled={loading || !question.trim()} className="mt-4 min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50">{loading ? "Thinking…" : "Send"}</button>
      {loading && <p role="status" aria-live="polite" className="mt-4 text-muted-foreground">{streaming ? "Replying…" : "Thinking…"}</p>}
      {error && <p role="alert" className="mt-5 font-bold text-destructive">{error}</p>}
      {answer && (
        <div className="assistant-markdown mt-6 rounded-[var(--radius-card)] border border-border bg-card p-6">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      )}
      {!loading && answer && <p role="status" aria-live="polite" className="sr-only">Assistant reply finished.</p>}
    </section>
  );
}
