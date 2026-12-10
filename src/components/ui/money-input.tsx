"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** "1500000" → "1.500.000" (pemisah ribuan Indonesia). */
export const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/**
 * Format ulang isian di tempat (tanpa state, jadi form.reset() tetap bekerja)
 * dan pertahankan posisi kursor: dihitung dari jumlah angka di kanan kursor.
 */
function formatInPlace(el: HTMLInputElement, maxDigits: number) {
  const caret = el.selectionStart ?? el.value.length;
  const digitsRight = el.value.slice(caret).replace(/\D/g, "").length;
  const digits = el.value
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "")
    .slice(0, maxDigits);
  const out = groupThousands(digits);
  if (out === el.value) return;
  el.value = out;
  let pos = out.length;
  for (let seen = 0; pos > 0 && seen < Math.min(digitsRight, digits.length); ) {
    pos--;
    if (/\d/.test(out[pos])) seen++;
  }
  if (document.activeElement === el) el.setSelectionRange(pos, pos);
}

/**
 * Isian nominal rupiah: awalan "Rp", pemisah ribuan otomatis saat mengetik
 * ("1.500.000"), keyboard angka di HP. Nilai yang terkirim berpemisah titik —
 * server WAJIB membuang karakter non-angka sebelum dibaca sebagai angka.
 */
export function MoneyInput({
  className,
  onChange,
  defaultValue,
  maxDigits = 12,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue"> & {
  defaultValue?: number | string | null;
  maxDigits?: number;
}) {
  const initial =
    defaultValue === null || defaultValue === undefined || defaultValue === ""
      ? undefined
      : groupThousands(String(defaultValue).replace(/\D/g, ""));
  return (
    <div className="relative">
      <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-sm">
        Rp
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={initial}
        className={cn("pl-8 tabular-nums", className)}
        onChange={(e) => {
          formatInPlace(e.currentTarget, maxDigits);
          onChange?.(e);
        }}
      />
    </div>
  );
}
