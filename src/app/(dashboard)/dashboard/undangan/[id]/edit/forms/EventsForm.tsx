"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { MAX_EVENTS } from "@/schemas/common";

import {
  AddButton,
  FieldShell,
  ItemCard,
  SelectField,
  TextField,
  grid2,
  inputClass,
} from "./fields";

const newId = () => `acara-${Math.random().toString(36).slice(2, 8)}`;

/** Kolom tempat yang ikut disamakan dengan acara pertama. */
const VENUE_KEYS = ["venueName", "address", "city", "mapsUrl"] as const;

/**
 * Sakelar "Tempat sama dengan Acara 1" (hanya acara ke-2). ON → kolom tempat
 * disembunyikan & terus disalin dari acara pertama (ikut berubah bila acara 1
 * diubah). OFF → kolom muncul lagi, berisi salinan terakhir untuk disunting.
 */
function SameVenueToggle({ index }: { index: number }) {
  const { control, setValue } = useFormContext();
  const on = useWatch({ control, name: `events.${index}.sameVenueAsFirst` }) === true;
  const rawName = useWatch({ control, name: "events.0.name" }) as string | undefined;
  const firstName = rawName?.trim() ? rawName : "Acara 1";
  // Nilai primitif (bukan objek) agar efek hanya jalan saat isinya benar-benar berubah.
  const src = useWatch({
    control,
    name: VENUE_KEYS.map((k) => `events.0.${k}`),
  }) as (string | undefined)[];
  const [venueName, address, city, mapsUrl] = src;

  useEffect(() => {
    if (!on) return;
    const values = { venueName, address, city, mapsUrl };
    for (const k of VENUE_KEYS)
      setValue(`events.${index}.${k}`, values[k] || undefined, {
        shouldDirty: true,
        shouldValidate: false,
      });
  }, [on, venueName, address, city, mapsUrl, index, setValue]);

  const summary = [venueName, address, city]
    .filter((v): v is string => typeof v === "string" && v.trim() !== "")
    .join(" · ");

  return (
    <div className="bg-muted/40 space-y-2 rounded-lg border p-3">
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        <span>Tempat sama dengan {firstName}</span>
        <Switch
          size="sm"
          checked={on}
          onChange={(e) =>
            setValue(`events.${index}.sameVenueAsFirst`, e.target.checked || undefined, {
              shouldDirty: true,
            })
          }
          data-testid="same-venue-toggle"
        />
      </label>
      {on && (
        <p className="text-muted-foreground flex items-start gap-1.5 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          {summary || `Tempat ${firstName} belum diisi.`}
        </p>
      )}
    </div>
  );
}

/**
 * Jam selesai: isian jam, atau "Sampai selesai" (untilFinished) lewat tombol
 * kecil di bawahnya — menggantikan kotak centang terpisah.
 */
function EndTimeField({ index }: { index: number }) {
  const { control, setValue } = useFormContext();
  const name = `events.${index}.untilFinished`;
  const untilFinished = useWatch({ control, name }) === true;
  const set = (v: boolean) => setValue(name, v || undefined, { shouldDirty: true });
  if (untilFinished)
    return (
      <FieldShell name={`events.${index}.endTime`} label="Jam selesai">
        <div
          className={cn(inputClass, "flex h-9 items-center justify-between")}
          data-testid="until-finished"
        >
          <span>Sampai selesai</span>
          <button
            type="button"
            onClick={() => set(false)}
            className="text-muted-foreground hover:text-foreground px-1"
            aria-label="Isi jam selesai"
          >
            ✕
          </button>
        </div>
      </FieldShell>
    );
  return (
    <div className="space-y-1">
      <TextField name={`events.${index}.endTime`} label="Jam selesai" type="time" />
      <button
        type="button"
        onClick={() => set(true)}
        className="text-primary text-xs font-medium"
        data-testid="until-finished-btn"
      >
        Sampai selesai
      </button>
    </div>
  );
}

function EventItem({ index, perEventZone }: { index: number; perEventZone: boolean }) {
  const { control } = useFormContext();
  const sameVenue = useWatch({ control, name: `events.${index}.sameVenueAsFirst` }) === true;
  const p = (k: string) => `events.${index}.${k}`;
  return (
    <>
      <TextField
        name={p("name")}
        label="Nama acara"
        placeholder="Akad Nikah"
        maxLength={60}
        required
      />
      <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
        <TextField
          name={p("date")}
          label="Tanggal"
          type="date"
          required
          className="col-span-2 sm:col-span-1"
        />
        <TextField name={p("startTime")} label="Jam mulai" type="time" />
        <EndTimeField index={index} />
        {perEventZone && <SelectField name={p("timezone")} label="Zona waktu" options={ZONES} />}
      </div>
      {index > 0 && <SameVenueToggle index={index} />}
      {!sameVenue && (
        <>
          <TextField
            name={p("venueName")}
            label="Nama tempat"
            placeholder="Gedung Serbaguna"
            maxLength={120}
          />
          <TextField name={p("address")} label="Alamat lengkap" rows={2} maxLength={400} />
          <div className={grid2}>
            <TextField name={p("city")} label="Kota" maxLength={80} />
            <TextField
              name={p("mapsUrl")}
              label="Link Google Maps (opsional)"
              type="url"
              placeholder="https://maps.app.goo.gl/…"
              hint="Hanya link Google Maps."
            />
          </div>
        </>
      )}
    </>
  );
}

const ZONES = [
  ["WIB", "WIB"],
  ["WITA", "WITA"],
  ["WIT", "WIT"],
] as const;

/** Satu pilihan zona waktu untuk semua acara (disalin ke tiap acara). */
function SharedZoneField({ value, count }: { value: string; count: number }) {
  const { setValue } = useFormContext();
  return (
    <FieldShell name="events-timezone" label="Zona waktu" hint="Berlaku untuk semua acara.">
      <select
        id="f-events-timezone"
        value={value}
        onChange={(e) => {
          for (let i = 0; i < count; i++)
            setValue(`events.${i}.timezone`, e.target.value, {
              shouldDirty: true,
              shouldValidate: true,
            });
        }}
        className={cn(inputClass, "h-9 sm:w-40")}
      >
        {ZONES.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/**
 * Daftar acara. compact (form bertahap pelanggan): satu zona waktu untuk semua
 * acara selama semuanya sama. Di semua mode: tanggal acara berikutnya ikut
 * tanggal acara pertama selama belum diubah sendiri (masih sama dengan
 * tanggal lama acara pertama), dan acara baru langsung "tempat sama".
 */
export function EventsForm({
  defaultName,
  compact = false,
}: {
  defaultName: string;
  compact?: boolean;
}) {
  const { control, setValue, getValues } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name: "events" });
  const zones = (useWatch({ control, name: "events" }) as { timezone?: string }[] | undefined)?.map(
    (e) => e?.timezone ?? "WIB",
  ) ?? ["WIB"];
  const sharedZone = compact && zones.every((z) => z === zones[0]);

  const firstDate = useWatch({ control, name: "events.0.date" }) as string | undefined;
  const prevFirstDate = useRef(firstDate);
  useEffect(() => {
    const prev = prevFirstDate.current;
    prevFirstDate.current = firstDate;
    if (!prev || !firstDate || prev === firstDate) return;
    const events = (getValues("events") as { date?: string }[] | undefined) ?? [];
    events.forEach((e, i) => {
      if (i > 0 && (e?.date === prev || !e?.date))
        setValue(`events.${i}.date`, firstDate, { shouldDirty: true, shouldValidate: true });
    });
  }, [firstDate, getValues, setValue]);
  // Acara yang pindah ke urutan pertama tidak bisa "sama dengan acara 1".
  const firstSame = useWatch({ control, name: "events.0.sameVenueAsFirst" });
  useEffect(() => {
    if (firstSame) setValue("events.0.sameVenueAsFirst", undefined, { shouldDirty: true });
  }, [firstSame, setValue]);
  return (
    <div className="space-y-3">
      {sharedZone && <SharedZoneField value={zones[0]} count={fields.length} />}
      {fields.map((f, i) => (
        <ItemCard
          key={f.id}
          title={`Acara ${i + 1}`}
          onRemove={fields.length > 1 ? () => remove(i) : undefined}
          onUp={i > 0 ? () => move(i, i - 1) : undefined}
          onDown={i < fields.length - 1 ? () => move(i, i + 1) : undefined}
        >
          <EventItem index={i} perEventZone={!sharedZone} />
        </ItemCard>
      ))}
      {fields.length > MAX_EVENTS && (
        <p
          role="alert"
          className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-950"
          data-testid="events-over-limit"
        >
          Maksimal {MAX_EVENTS} acara. Hapus {fields.length - MAX_EVENTS} acara agar perubahan bisa
          tersimpan.
        </p>
      )}
      {fields.length < MAX_EVENTS ? (
        <AddButton
          onClick={() =>
            append(
              {
                id: newId(),
                name: defaultName,
                date: (getValues("events.0.date") as string | undefined) ?? "",
                timezone: (getValues("events.0.timezone") as string | undefined) ?? "WIB",
                ...(fields.length > 0 ? { sameVenueAsFirst: true } : {}),
              },
              { shouldFocus: false },
            )
          }
        >
          Tambah acara
        </AddButton>
      ) : (
        <p className="text-muted-foreground text-xs">
          Maksimal {MAX_EVENTS} acara per undangan (mis. akad & resepsi).
        </p>
      )}
    </div>
  );
}
