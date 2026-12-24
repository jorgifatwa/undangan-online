"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { isCoupleEvent, isHostEvent, occasionKind, type SupportedEvent } from "@/lib/event-types";
import type { OccasionKind } from "@/schemas";
import { themeCopy, type CopyContext, type CopyKind } from "@/themes/copy";
import type { ThemeManifest } from "@/themes/types";

import { TextField } from "./fields";

/** Konteks teks bawaan dari isian form yang sedang diedit (selaras copyContextOf). */
export function useFormCopyContext(eventType: SupportedEvent): CopyContext {
  const { control } = useFormContext();
  const [style, decorLang, order, bride, groom, gender, occasion, giftMode] = useWatch({
    control,
    name: [
      "greeting.style",
      "decorLang",
      "order",
      "bride",
      "groom",
      "celebrant.gender",
      "occasion",
      "gift.mode",
    ],
  }) as [
    string | undefined,
    string | undefined,
    string | undefined,
    { fullName?: string; nickname?: string } | undefined,
    { fullName?: string; nickname?: string } | undefined,
    string | undefined,
    OccasionKind | "" | undefined,
    string | undefined,
  ];
  if (eventType === "BIRTHDAY") return { eventType, lang: decorLang === "id" ? "id" : "en" };
  if (isHostEvent(eventType))
    return {
      eventType,
      style: style === "umum" ? "umum" : "islami",
      occasion: occasionKind(eventType, occasion).title.toLowerCase(),
      fee: eventType !== "SYUKURAN" && giftMode === "fee" ? true : undefined,
    };
  if (!isCoupleEvent(eventType))
    return {
      eventType,
      style: "islami",
      child: gender === "L" ? "putra" : gender === "P" ? "putri" : undefined,
    };
  const short = (p?: { fullName?: string; nickname?: string }) =>
    p?.nickname?.trim() || p?.fullName?.trim().split(" ")[0] || "";
  const pair = [short(bride), short(groom)] as const;
  return {
    eventType,
    style: style === "islami" ? "islami" : "umum",
    names: order === "groom-first" ? [pair[1], pair[0]] : pair,
  };
}

/** Teks bawaan tema aktif untuk isian ini. */
export function useDefaultCopy(
  manifest: Pick<ThemeManifest, "copy">,
  kind: CopyKind,
  eventType: SupportedEvent,
): string {
  return themeCopy(manifest, kind, useFormCopyContext(eventType));
}

/**
 * Teks yang sudah terisi bawaan tema: tampil sebagai kartu, pengguna tidak
 * perlu mengetik apa pun. "Ubah teks" membuka kotak berisi teks bawaan untuk
 * disunting; "Pakai teks bawaan" mengosongkan isian lagi (tema yang mengisi,
 * jadi ikut berubah bila tema atau gaya salam diganti). Teks yang disunting
 * kembali persis sama dengan bawaan juga dianggap bawaan.
 */
export function DefaultTextField({
  name,
  label,
  defaultText,
  emptyNote,
  rows = 4,
  maxLength = 800,
}: {
  name: string;
  label: string;
  defaultText: string;
  /** Keterangan bila tema tidak punya teks bawaan (string kosong). */
  emptyNote?: string;
  rows?: number;
  maxLength?: number;
}) {
  const { control, setValue, getValues } = useFormContext();
  const value = useWatch({ control, name }) as string | undefined;
  const [editing, setEditing] = useState(false);
  const custom = editing || !!value?.trim();
  const opts = { shouldDirty: true, shouldValidate: true } as const;
  const id = `f-${name.replace(/\./g, "-")}`;

  const resetToDefault = () => {
    setValue(name, "", opts);
    setEditing(false);
  };

  if (custom)
    return (
      <div
        className="space-y-1.5"
        onBlur={() => {
          const v = (getValues(name) as string | undefined)?.trim() ?? "";
          if (defaultText && v === defaultText.trim()) resetToDefault();
        }}
      >
        <TextField name={name} label={label} rows={rows} maxLength={maxLength} />
        <button
          type="button"
          onClick={resetToDefault}
          className="text-primary text-xs font-medium"
          data-testid={`${id}-reset`}
        >
          ↺ Pakai teks bawaan tema
        </button>
      </div>
    );

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div className="bg-muted/50 rounded-lg border px-3 py-2.5" data-testid={`${id}-default`}>
        {defaultText ? (
          <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
            {defaultText}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm italic">{emptyNote}</p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px]">
            {defaultText ? "Teks bawaan tema" : ""}
          </span>
          <button
            type="button"
            onClick={() => {
              setValue(name, defaultText, opts);
              setEditing(true);
              setTimeout(() => document.getElementById(id)?.focus(), 0);
            }}
            className="text-primary text-xs font-medium"
            data-testid={`${id}-edit`}
          >
            ✎ {defaultText ? "Ubah teks" : "Tulis teks"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Teks pengantar amplop: kartu teks bawaan tema + "Ubah teks". */
export function GiftIntroField({
  manifest,
  eventType,
}: {
  manifest: Pick<ThemeManifest, "copy">;
  eventType: SupportedEvent;
}) {
  const text = useDefaultCopy(manifest, "gift", eventType);
  return (
    <DefaultTextField
      name="gift.intro"
      label="Teks pengantar"
      defaultText={text}
      rows={3}
      maxLength={600}
    />
  );
}
