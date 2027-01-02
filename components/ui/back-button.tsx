"use client";

import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  return (
    <button type="button" onClick={() => { if (window.history.length > 1) router.back(); else router.push("/"); }} className="min-h-12 rounded-[var(--radius-button)] border border-input px-4 font-bold">
      ← Back
    </button>
  );
}
