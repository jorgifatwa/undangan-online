"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { isCoupleEvent, type SupportedEvent } from "@/lib/event-types";
import { cn } from "@/lib/utils";
import type { ThemeManifest } from "@/themes/types";

import { DefaultTextField, useDefaultCopy } from "./DefaultText";
import { SelectField, StringList, TextField } from "./fields";
import { useQuoteFollowsStyle } from "./QuoteForm";

export function SalamForm({
  eventType,
  manifest,
}: {
  eventType: SupportedEvent;
  manifest: Pick<ThemeManifest, "copy">;
}) {
  const opening = useDefaultCopy(manifest, "opening", eventType);
  useQuoteFollowsStyle(eventType);
  return (
    <div className="space-y-3">
      {eventType !== "BIRTHDAY" && (
        <SelectField
          name="greeting.style"
          label="Gaya salam"
          options={[
            ["islami", "Islami — basmalah & salam"],
            ["umum", "Umum"],
          ]}
        />
      )}
      <DefaultTextField
        name="greeting.openingText"
        label="Teks pembuka"
        defaultText={opening}
        emptyNote="Tema ini tidak memakai teks pembuka. Boleh ditambahkan bila ingin."
      />
    </div>
  );
}

export function DressCodeForm() {
  return (
    <div className="space-y-3">
      <TextField name="dressCode.text" label="Keterangan" rows={2} maxLength={300} />
      <StringList name="dressCode.colors" label="Warna" max={8} addLabel="Tambah warna" color />
    </div>
  );
}

export function ClosingForm({
  eventType,
  manifest,
}: {
  eventType: SupportedEvent;
  manifest: Pick<ThemeManifest, "copy">;
}) {
  const closing = useDefaultCopy(manifest, "closing", eventType);
  return (
    <div className="space-y-3">
      <DefaultTextField name="greeting.closingText" label="Teks penutup" defaultText={closing} />
      {isCoupleEvent(eventType) && (
        <>
          <TextField
            name="signature.text"
            label="Salam penutup"
            placeholder="Kami yang berbahagia"
            maxLength={80}
          />
          <FamiliesField />
        </>
      )}
    </div>
  );
}

/** "Keluarga Bapak X & Ibu Y" dari orang tua yang sudah diisi di langkah Mempelai. */
function familyLine(p?: { father?: { name?: string }; mother?: { name?: string } }) {
  const f = p?.father?.name?.trim();
  const m = p?.mother?.name?.trim();
  if (f && m) return `Keluarga Bapak ${f} & Ibu ${m}`;
  if (f) return `Keluarga Bapak ${f}`;
  if (m) return `Keluarga Ibu ${m}`;
  return "";
}

/**
 * Nama keluarga di bawah salam penutup (opsional). Selagi kosong cukup satu
 * baris tombol: isi otomatis dari nama orang tua, atau tambah manual.
 */
function FamiliesField() {
  const { control, setValue } = useFormContext();
  const [families, order, bride, groom] = useWatch({
    control,
    name: ["signature.families", "order", "bride", "groom"],
  }) as [
    string[] | undefined,
    string | undefined,
    Parameters<typeof familyLine>[0],
    Parameters<typeof familyLine>[0],
  ];
  const [open, setOpen] = useState(false);
  const fromParents = (order === "groom-first" ? [groom, bride] : [bride, groom])
    .map(familyLine)
    .filter(Boolean);
  if (open || (families?.length ?? 0) > 0)
    return (
      <StringList
        name="signature.families"
        label="Nama keluarga"
        max={4}
        addLabel="Tambah keluarga"
        placeholder="Keluarga Bapak … & Ibu …"
      />
    );
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">
        Nama keluarga <span className="text-muted-foreground font-normal">(opsional)</span>
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {fromParents.length > 0 && (
          <button
            type="button"
            className="text-primary text-sm font-medium"
            data-testid="families-from-parents"
            onClick={() =>
              setValue("signature.families", fromParents, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          >
            Isi dari nama orang tua
          </button>
        )}
        <button
          type="button"
          className="text-primary text-sm font-medium"
          onClick={() => {
            setValue("signature.families", [""], { shouldDirty: true });
            setOpen(true);
          }}
        >
          + Tambah keluarga
        </button>
      </div>
    </div>
  );
}

export function CeritaForm() {
  return (
    <div className="space-y-3">
      <TextField
        name="story.title"
        label="Judul"
        placeholder="Birthday Story"
        maxLength={60}
        hint="Kosongkan untuk memakai judul bawaan tema."
      />
      <TextField
        name="story.text"
        label="Cerita"
        rows={8}
        maxLength={3000}
        hint="Pisahkan paragraf dengan baris kosong. Tautan tidak akan dijadikan link."
      />
    </div>
  );
}

/** Bahasa teks dekoratif tema (hanya tema dengan editorFields "decorLanguage"). */
export function DecorLangField() {
  return (
    <SelectField
      name="decorLang"
      label="Bahasa teks dekoratif tema"
      options={[
        ["en", "Inggris — mis. “AYA IS TURNING 19”, “SAVE THE DATE!”"],
        ["id", "Indonesia — mis. “AYA GENAP 19”, “CATAT TANGGALNYA!”"],
      ]}
      hint="Hanya judul hiasan. Form ucapan, tombol, dan pesan untuk tamu tetap berbahasa Indonesia."
    />
  );
}

/** Ikon sederhana untuk kartu pilihan (bukan aset tema). */
const VENUE_ICONS = {
  kota: (
    <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
      <path d="M4 36h56" stroke="currentColor" strokeWidth="2" />
      <path
        d="M8 36V22h8v14M26 36V6h12v30M42 36V16h8v20M50 36V24h6v12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  ),
  rumah: (
    <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
      <path d="M4 36h56" stroke="currentColor" strokeWidth="2" />
      <path
        d="M4 36V18L13 10l9 8v18M42 36V18l9-8 9 8v18M22 36V16l5-6 5 4 5-4 5 6v20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M28 36v-7a4 4 0 0 1 8 0v7" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
} as const;

/** Pilihan ilustrasi bangunan di section acara (tema dengan editorFields "venueArt"). */
export function VenueArtField() {
  const { control, setValue } = useFormContext();
  const value = (useWatch({ control, name: "venueArt" }) as "kota" | "rumah" | undefined) ?? "kota";
  const options = [
    ["kota", "Gedung kota", "Menara & gedung bertingkat"],
    ["rumah", "Rumah", "Rumah besar dengan taman & air mancur"],
  ] as const;
  return (
    <fieldset className="space-y-2" data-testid="venue-art">
      <legend className="text-sm font-medium">Ilustrasi bangunan</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([id, label, sub]) => (
          <label
            key={id}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-3 text-center text-sm transition-colors",
              value === id ? "border-primary bg-primary/5 ring-primary ring-1" : "hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name="venueArt"
              value={id}
              className="sr-only"
              checked={value === id}
              onChange={() => setValue("venueArt", id, { shouldDirty: true })}
            />
            <span className="text-muted-foreground">{VENUE_ICONS[id]}</span>
            <span className="font-medium">{label}</span>
            <span className="text-muted-foreground text-xs">{sub}</span>
          </label>
        ))}
      </div>
      <p className="text-muted-foreground text-xs">
        Tampil di bawah tanggal pada bagian acara, dengan animasi muncul yang sama.
      </p>
    </fieldset>
  );
}

/** Tokoh piksel pengantin wanita (tema dengan editorFields "pixelAvatar"). */
export function PixelAvatarField() {
  const { control, setValue } = useFormContext();
  const value =
    (useWatch({ control, name: "pixelBride" }) as "hijab" | "rambut" | undefined) ?? "hijab";
  const options = [
    ["hijab", "Berhijab", "Tokoh wanita memakai hijab"],
    ["rambut", "Rambut", "Rambut disanggul dengan bunga"],
  ] as const;
  return (
    <fieldset className="space-y-2" data-testid="pixel-avatar">
      <legend className="text-sm font-medium">Tokoh piksel pengantin wanita</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([id, label, sub]) => (
          <label
            key={id}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-3 text-center text-sm transition-colors",
              value === id ? "border-primary bg-primary/5 ring-primary ring-1" : "hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name="pixelBride"
              value={id}
              className="sr-only"
              checked={value === id}
              onChange={() => setValue("pixelBride", id, { shouldDirty: true })}
            />
            <span className="font-medium">{label}</span>
            <span className="text-muted-foreground text-xs">{sub}</span>
          </label>
        ))}
      </div>
      <p className="text-muted-foreground text-xs">
        Tokoh berjalan di dunia game bagian bawah undangan.
      </p>
    </fieldset>
  );
}
