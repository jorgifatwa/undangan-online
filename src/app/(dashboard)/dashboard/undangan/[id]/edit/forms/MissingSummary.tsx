"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { EVENT_INFO, isCoupleEvent, type SupportedEvent } from "@/lib/event-types";

export interface MissingItem {
  /** Teks pengingat, mis. "Jam mulai Resepsi belum diisi". */
  text: string;
  /** Kunci langkah form bertahap (profil / acara). */
  step: "profil" | "acara";
  /** Nama isian yang difokuskan setelah pindah langkah. */
  field: string;
}

type Parent = { name?: string } | undefined;
type Person = { fullName?: string; father?: Parent; mother?: Parent } | undefined;
type Ev = {
  name?: string;
  date?: string;
  startTime?: string;
  venueName?: string;
  address?: string;
  sameVenueAsFirst?: boolean;
};

const filled = (v?: string) => !!v?.trim();
/** Nama contoh dari data awal (placeholderData di lib/claims/service.ts). */
const SAMPLE_NAMES = new Set(["Mempelai Wanita", "Mempelai Pria", "Nama Anak"]);
const sample = (v?: string) => SAMPLE_NAMES.has(v?.trim() ?? "");

/**
 * Isian penting yang masih kosong. Hanya pengingat: pelanggan tetap boleh
 * memesan (jam/tempat kadang belum pasti), tetapi tidak kaget saat undangan
 * jadi tanpa jam atau alamat.
 */
export function missingItems(eventType: SupportedEvent, d: Record<string, unknown>): MissingItem[] {
  const out: MissingItem[] = [];
  if (isCoupleEvent(eventType)) {
    const pre = eventType === "LAMARAN" ? "calon mempelai" : "mempelai";
    for (const [key, who] of [
      ["bride", `${pre} wanita`],
      ["groom", `${pre} pria`],
    ] as const) {
      const p = d[key] as Person;
      if (!filled(p?.fullName) || sample(p?.fullName))
        out.push({
          text: sample(p?.fullName) ? `Nama ${who} masih contoh` : `Nama ${who} belum diisi`,
          step: "profil",
          field: `${key}.fullName`,
        });
      else if (!filled(p?.father?.name) && !filled(p?.mother?.name))
        out.push({
          text: `Nama orang tua ${who} belum diisi`,
          step: "profil",
          field: `${key}.father.name`,
        });
    }
  } else {
    const c = d.celebrant as (Person & { name?: string }) | undefined;
    if (!filled(c?.name) || sample(c?.name))
      out.push({
        text: sample(c?.name)
          ? `${EVENT_INFO[eventType].personLabel} masih contoh`
          : `${EVENT_INFO[eventType].personLabel} belum diisi`,
        step: "profil",
        field: "celebrant.name",
      });
  }
  const events = (d.events as Ev[] | undefined) ?? [];
  events.forEach((e, i) => {
    const name = e?.name?.trim() || `Acara ${i + 1}`;
    if (!filled(e?.date))
      out.push({ text: `Tanggal ${name} belum diisi`, step: "acara", field: `events.${i}.date` });
    if (!filled(e?.startTime))
      out.push({
        text: `Jam mulai ${name} belum diisi`,
        step: "acara",
        field: `events.${i}.startTime`,
      });
    const ownVenue = i === 0 || !e?.sameVenueAsFirst;
    if (ownVenue && !filled(e?.venueName) && !filled(e?.address))
      out.push({
        text: `Tempat ${name} belum diisi`,
        step: "acara",
        field: `events.${i}.venueName`,
      });
  });
  return out;
}

/** Kartu "Hampir selesai" di langkah terakhir form bertahap. */
export function MissingSummary({
  eventType,
  goTo,
}: {
  eventType: SupportedEvent;
  goTo: (item: MissingItem) => void;
}) {
  const { control } = useFormContext();
  const data = (useWatch({ control }) ?? {}) as Record<string, unknown>;
  const items = missingItems(eventType, data);
  if (!items.length)
    return (
      <p
        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        data-testid="missing-none"
      >
        <CircleCheck className="size-4 shrink-0" aria-hidden />
        Semua isian penting sudah lengkap.
      </p>
    );
  return (
    <section
      className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
      data-testid="missing-summary"
      aria-labelledby="missing-title"
    >
      <h3 id="missing-title" className="flex items-center gap-2 text-sm font-medium text-amber-950">
        <CircleAlert className="size-4 shrink-0" aria-hidden />
        Hampir selesai — masih ada yang kosong
      </h3>
      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it.field} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-amber-950">{it.text}</span>
            <button
              type="button"
              onClick={() => goTo(it)}
              className="text-primary shrink-0 text-xs font-medium underline-offset-2 hover:underline"
            >
              Isi
            </button>
          </li>
        ))}
      </ul>
      <p className="text-xs text-amber-900/80">
        Boleh dilewati dan dilengkapi nanti, tetapi bagian ini akan kosong di undangan.
      </p>
    </section>
  );
}
