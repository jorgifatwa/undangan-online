"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { SYUKURAN_KINDS, syukuranKind } from "@/lib/event-types";
import type { CelebrantEventType, SyukuranKind } from "@/schemas";

import { PhotoField } from "../media/PhotoField";
import { CheckField, Expandable, SelectField, TextField, grid2 } from "./fields";

/** Mempelai (bride / groom). Foto diunggah di tahap 3c. */
function PersonFields({
  prefix,
  who,
  photo = "show",
  compact = false,
}: {
  prefix: "bride" | "groom";
  who: string;
  /** Form bertahap pelanggan: gelar, anak ke-, Instagram dilipat. */
  compact?: boolean;
  /** show = dipakai tema; unused = terlanjur diunggah tapi tema tidak memakainya; hide */
  photo?: "show" | "unused" | "hide";
}) {
  const lead = prefix === "bride" ? "Putri" : "Putra";
  return (
    <fieldset className="space-y-3">
      <legend className="font-heading text-lg">{who}</legend>
      {photo !== "hide" && (
        <PhotoField name={`${prefix}.photo`} slot={prefix} label="Foto" aspect={4 / 5} />
      )}
      {photo === "unused" && (
        <p className="text-muted-foreground rounded-md bg-neutral-100 px-2 py-1 text-xs">
          Tidak tampil di tema ini. Foto tetap tersimpan bila pindah tema — atau hapus bila tidak
          dipakai.
        </p>
      )}
      <div className={grid2}>
        <TextField name={`${prefix}.fullName`} label="Nama lengkap" maxLength={120} required />
        <TextField
          name={`${prefix}.nickname`}
          label="Nama panggilan"
          hint="Dipakai di cover"
          maxLength={40}
        />
      </div>
      <div className={grid2}>
        <div className="space-y-1.5">
          <TextField name={`${prefix}.father.name`} label="Nama ayah" maxLength={120} />
          <CheckField name={`${prefix}.father.deceased`} label="Almarhum" />
        </div>
        <div className="space-y-1.5">
          <TextField name={`${prefix}.mother.name`} label="Nama ibu" maxLength={120} />
          <CheckField name={`${prefix}.mother.deceased`} label="Almarhumah" />
        </div>
      </div>
      <Expandable
        enabled={compact}
        label="Tambah detail (gelar, anak ke-, Instagram)"
        watch={[
          `${prefix}.titlePrefix`,
          `${prefix}.title`,
          `${prefix}.childOrder`,
          `${prefix}.instagram`,
        ]}
        testId={`${prefix}-details`}
      >
        <div className={grid2}>
          <TextField
            name={`${prefix}.titlePrefix`}
            label="Gelar depan"
            placeholder="dr."
            maxLength={20}
          />
          <TextField
            name={`${prefix}.title`}
            label="Gelar belakang"
            placeholder="S.T."
            maxLength={40}
          />
          <TextField
            name={`${prefix}.childOrder`}
            label="Anak ke-"
            placeholder={`${lead} pertama`}
            maxLength={60}
          />
          <TextField
            name={`${prefix}.instagram`}
            label="Instagram"
            hint="Nama akun saja, mis. sekar.ayu"
            maxLength={40}
          />
        </div>
      </Expandable>
    </fieldset>
  );
}

export function CoupleForm({
  photo,
  compact = false,
  lamaran = false,
}: {
  photo?: Record<"bride" | "groom", "show" | "unused" | "hide">;
  compact?: boolean;
  /** Lamaran: "Calon mempelai wanita/pria". */
  lamaran?: boolean;
} = {}) {
  const pre = lamaran ? "Calon mempelai" : "Mempelai";
  return (
    <div className="space-y-6">
      <SelectField
        name="order"
        label="Urutan penulisan"
        options={[
          ["bride-first", "Mempelai wanita dulu"],
          ["groom-first", "Mempelai pria dulu"],
        ]}
      />
      <PersonFields prefix="bride" who={`${pre} wanita`} photo={photo?.bride} compact={compact} />
      <PersonFields prefix="groom" who={`${pre} pria`} photo={photo?.groom} compact={compact} />
    </div>
  );
}

export function CelebrantForm({
  compact = false,
  eventType = "BIRTHDAY",
}: { compact?: boolean; eventType?: CelebrantEventType } = {}) {
  const birthday = eventType === "BIRTHDAY";
  if (eventType === "SYUKURAN") return <HostForm compact={compact} />;
  return (
    <div className="space-y-3">
      <TextField
        name="celebrant.name"
        label={birthday ? "Nama lengkap" : "Nama lengkap anak"}
        maxLength={120}
        required
      />
      <div className={grid2}>
        <TextField name="celebrant.nickname" label="Nama panggilan" maxLength={40} />
        {eventType === "AQIQAH" ? (
          <TextField name="celebrant.birthDate" label="Tanggal lahir" type="date" />
        ) : (
          <TextField
            name="celebrant.age"
            label={birthday ? "Ulang tahun ke-" : "Usia (tahun)"}
            type="number"
            inputMode="numeric"
            number
          />
        )}
      </div>
      {!birthday && (
        <SelectField
          name="celebrant.gender"
          label="Jenis kelamin"
          options={[
            ["", "—"],
            ["L", "Laki-laki (putra)"],
            ["P", "Perempuan (putri)"],
          ]}
        />
      )}
      <div className={grid2}>
        <div className="space-y-1.5">
          <TextField name="celebrant.father.name" label="Nama ayah" maxLength={120} />
          <CheckField name="celebrant.father.deceased" label="Almarhum" />
        </div>
        <div className="space-y-1.5">
          <TextField name="celebrant.mother.name" label="Nama ibu" maxLength={120} />
          <CheckField name="celebrant.mother.deceased" label="Almarhumah" />
        </div>
      </div>
      {birthday && (
        <Expandable
          enabled={compact}
          label="Tambah tema pesta"
          watch={["partyTheme"]}
          testId="party-theme"
        >
          <TextField
            name="partyTheme"
            label="Tema pesta"
            placeholder="Unicorn & Pelangi"
            maxLength={80}
          />
        </Expandable>
      )}
    </div>
  );
}

/** Syukuran: jenis syukuran + tuan rumah (orang / keluarga); orang tua opsional. */
function HostForm({ compact }: { compact: boolean }) {
  const { control } = useFormContext();
  const occasion = useWatch({ control, name: "occasion" }) as SyukuranKind | "" | undefined;
  const kind = syukuranKind(occasion || undefined);
  return (
    <div className="space-y-3">
      <SelectField
        name="occasion"
        label="Jenis syukuran"
        options={Object.entries(SYUKURAN_KINDS).map(([id, k]) => [id, k.label] as const)}
        hint={`Judul undangan: “${kind.title}”.`}
      />
      <TextField
        name="celebrant.name"
        label="Nama tuan rumah"
        hint={`Orang atau keluarga yang mengundang, ${kind.hostHint}.`}
        maxLength={120}
        required
      />
      <TextField
        name="celebrant.nickname"
        label="Nama singkat di sampul"
        hint="Kosongkan untuk memakai nama tuan rumah."
        maxLength={40}
      />
      <Expandable
        enabled={compact}
        label="Tambah nama orang tua (mis. syukuran wisuda)"
        watch={["celebrant.father.name", "celebrant.mother.name"]}
        testId="host-parents"
      >
        <div className={grid2}>
          <div className="space-y-1.5">
            <TextField name="celebrant.father.name" label="Nama ayah" maxLength={120} />
            <CheckField name="celebrant.father.deceased" label="Almarhum" />
          </div>
          <div className="space-y-1.5">
            <TextField name="celebrant.mother.name" label="Nama ibu" maxLength={120} />
            <CheckField name="celebrant.mother.deceased" label="Almarhumah" />
          </div>
        </div>
      </Expandable>
    </div>
  );
}
