"use client";

import { suggestEmail } from "@/lib/email-suggest";

/** "Maksud Anda budi@gmail.com?" di bawah isian email (klik = pakai saran). */
export function EmailSuggestion({
  value,
  onAccept,
}: {
  value: string;
  onAccept: (email: string) => void;
}) {
  const s = suggestEmail(value);
  if (!s) return null;
  return (
    <p role="status" className="text-xs text-amber-700 dark:text-amber-400">
      Maksud Anda{" "}
      <button
        type="button"
        onClick={() => onAccept(s)}
        className="font-semibold underline underline-offset-2"
      >
        {s}
      </button>
      ?
    </p>
  );
}
