"use client";

import { MapPin } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { Switch } from "@/components/ui/switch";
import { MAX_EVENTS } from "@/schemas/common";

import { AddButton, CheckField, ItemCard, SelectField, TextField, grid2 } from "./fields";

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

function EventItem({ index }: { index: number }) {
  const { control } = useFormContext();
  const untilFinished = useWatch({ control, name: `events.${index}.untilFinished` });
  const sameVenue = useWatch({ control, name: `events.${index}.sameVenueAsFirst` }) === true;
  const p = (k: string) => `events.${index}.${k}`;
  return (
    <>
      <TextField name={p("name")} label="Nama acara" placeholder="Akad Nikah" maxLength={60} />
      <div className={grid2}>
        <TextField name={p("date")} label="Tanggal" type="date" />
        <SelectField
          name={p("timezone")}
          label="Zona waktu"
          options={[
            ["WIB", "WIB"],
            ["WITA", "WITA"],
            ["WIT", "WIT"],
          ]}
        />
        <TextField name={p("startTime")} label="Jam mulai" type="time" />
        {!untilFinished && <TextField name={p("endTime")} label="Jam selesai" type="time" />}
      </div>
      <CheckField name={p("untilFinished")} label='Jam selesai ditulis "selesai"' />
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
              label="Link Google Maps"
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

export function EventsForm({ defaultName }: { defaultName: string }) {
  const { control, setValue } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name: "events" });
  // Acara yang pindah ke urutan pertama tidak bisa "sama dengan acara 1".
  const firstSame = useWatch({ control, name: "events.0.sameVenueAsFirst" });
  useEffect(() => {
    if (firstSame) setValue("events.0.sameVenueAsFirst", undefined, { shouldDirty: true });
  }, [firstSame, setValue]);
  return (
    <div className="space-y-3">
      {fields.map((f, i) => (
        <ItemCard
          key={f.id}
          title={`Acara ${i + 1}`}
          onRemove={fields.length > 1 ? () => remove(i) : undefined}
          onUp={i > 0 ? () => move(i, i - 1) : undefined}
          onDown={i < fields.length - 1 ? () => move(i, i + 1) : undefined}
        >
          <EventItem index={i} />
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
              { id: newId(), name: defaultName, date: "", timezone: "WIB" },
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
