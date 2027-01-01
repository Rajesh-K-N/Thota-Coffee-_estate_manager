"use client";

export function BackButton() {
  return (
    <button type="button" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.href = "/"; }} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 font-bold">
      ← Back
    </button>
  );
}
