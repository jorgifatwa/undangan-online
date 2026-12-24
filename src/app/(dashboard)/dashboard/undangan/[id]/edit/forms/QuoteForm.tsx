"use client";

import { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import {
  QUOTE_GROUP_LABELS,
  QUOTE_PRESETS,
  defaultQuoteId,
  getQuotePreset,
  matchPreset,
  quoteGroupsFor,
} from "@/lib/quotes";
import { isCoupleEvent, isHostEvent, type SupportedEvent } from "@/lib/event-types";
import type { OccasionKind } from "@/schemas";
import { cn } from "@/lib/utils";

import { FieldShell, TextField, inputClass } from "./fields";

/**
 * Ayat / kutipan: pilih dari kutipan siap pakai (src/lib/quotes.ts — teks dari
 * sumber resmi) atau tulis sendiri. Memilih preset mengisi teks Arab,
 * terjemahan, dan sumber, lalu tampil sebagai kartu (tanpa kotak isian);
 * "Tulis sendiri…" membuka isian (berisi kutipan saat itu untuk disunting).
 * Kutipan bawaan ikut berganti bersama gaya salam: useQuoteFollowsStyle.
 */
export function QuoteForm({ eventType }: { eventType: SupportedEvent }) {
  const { control, setValue } = useFormContext();
  const quote = useWatch({ control, name: "quote" }) as
    { arabic?: string; translation?: string; source?: string } | undefined;
  const preset = matchPreset(quote);
  const greeting = useWatch({ control, name: "greeting.style" }) as string | undefined;
  const nonIslamicWithBasmalah =
    isCoupleEvent(eventType) && greeting === "islami" && preset && preset.group !== "islami";
  const empty = !quote?.translation && !quote?.arabic;
  const [writing, setWriting] = useState(false);
  const custom = writing || (!preset && !empty);
  const current = custom ? "custom" : preset ? preset.id : "";

  const apply = (id: string) => {
    const opts = { shouldDirty: true, shouldValidate: true } as const;
    if (id === "custom") return setWriting(true);
    setWriting(false);
    const p = id ? getQuotePreset(id) : undefined;
    setValue("quote.arabic", p?.arabic ?? "", opts);
    setValue("quote.translation", p?.translation ?? "", opts);
    setValue("quote.source", p?.source ?? "", opts);
  };

  return (
    <div className="space-y-3">
      <FieldShell
        name="quote.preset"
        label="Kutipan"
        hint={
          isCoupleEvent(eventType)
            ? "Teks Al-Qur'an: Terjemahan Kemenag RI · Alkitab: Terjemahan Baru LAI."
            : eventType === "BIRTHDAY"
              ? undefined
              : "Teks Al-Qur'an: Terjemahan Kemenag RI."
        }
      >
        <select
          id="f-quote-preset"
          value={current}
          onChange={(e) => apply(e.target.value)}
          className={cn(inputClass, "h-9")}
        >
          <option value="">Tanpa kutipan</option>
          {quoteGroupsFor(eventType).map((g) => (
            <optgroup key={g} label={QUOTE_GROUP_LABELS[g]}>
              {QUOTE_PRESETS.filter((q) => q.group === g).map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="custom">Tulis sendiri…</option>
        </select>
      </FieldShell>
      {nonIslamicWithBasmalah && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Gaya salam masih <strong>Islami</strong>, jadi basmalah & salam tetap tampil. Ubah ke
          &ldquo;Umum&rdquo; di bagian Salam &amp; pembuka bila tidak diinginkan.
        </p>
      )}
      {custom ? (
        <>
          <TextField
            name="quote.arabic"
            label="Teks Arab"
            hint="Opsional — hanya untuk ayat Al-Qur'an / doa berbahasa Arab."
            rows={3}
            dir="rtl"
            maxLength={2000}
          />
          <TextField name="quote.translation" label="Teks / terjemahan" rows={5} maxLength={1500} />
          <TextField
            name="quote.source"
            label="Sumber"
            placeholder="QS. Ar-Rum: 21"
            maxLength={120}
          />
        </>
      ) : (
        preset && (
          <figure
            className="bg-muted/50 space-y-1.5 rounded-lg border px-3 py-2.5"
            data-testid="quote-card"
          >
            {preset.arabic && (
              <p dir="rtl" className="line-clamp-2 text-base leading-loose">
                {preset.arabic}
              </p>
            )}
            <blockquote className="text-muted-foreground line-clamp-4 text-sm leading-relaxed">
              {preset.translation}
            </blockquote>
            {preset.source && (
              <figcaption className="text-xs font-medium">— {preset.source}</figcaption>
            )}
          </figure>
        )
      )}
    </div>
  );
}

/**
 * Dipasang di form Salam (tempat pilihan gaya salam): bila gaya salam diganti
 * (Islami ↔ Umum) dan kutipan masih bawaan gaya lama, ganti ke bawaan gaya baru.
 */
export function useQuoteFollowsStyle(eventType: SupportedEvent) {
  const { control, getValues, setValue } = useFormContext();
  const greeting = useWatch({ control, name: "greeting.style" }) as string | undefined;
  const prevStyle = useRef(greeting);
  useEffect(() => {
    const prev = prevStyle.current;
    prevStyle.current = greeting;
    // pernikahan, lamaran, syukuran, reuni & komunitas punya pilihan gaya salam
    if (!(isCoupleEvent(eventType) || isHostEvent(eventType)) || !prev || prev === greeting) return;
    const style = (v?: string) => (v === "islami" ? "islami" : "umum");
    const occasion = (getValues("occasion") as OccasionKind | "" | undefined) || undefined;
    const preset = matchPreset(getValues("quote"));
    if (preset?.id !== defaultQuoteId(eventType, style(prev), occasion)) return;
    const next = getQuotePreset(defaultQuoteId(eventType, style(greeting), occasion));
    const opts = { shouldDirty: true, shouldValidate: true } as const;
    setValue("quote.arabic", next?.arabic ?? "", opts);
    setValue("quote.translation", next?.translation ?? "", opts);
    setValue("quote.source", next?.source ?? "", opts);
  }, [eventType, greeting, getValues, setValue]);
}
