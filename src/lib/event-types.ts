import type { AnyInvitationData, ChildEventType } from "@/schemas/sections";

/**
 * JENIS ACARA yang didukung + teks dasarnya — satu sumber untuk wizard,
 * editor, /pesan, katalog, tema (judul & kicker), dan email.
 * Aqiqah & Khitanan memakai bentuk data "acara anak" yang sama dengan ulang
 * tahun (celebrant = anak + ayah/ibu); bedanya hanya teks & field tambahan
 * (jenis kelamin & tanggal lahir untuk aqiqah).
 */
export type SupportedEvent = AnyInvitationData["eventType"];

export const EVENT_TYPES = [
  "WEDDING",
  "BIRTHDAY",
  "AQIQAH",
  "KHITANAN",
] as const satisfies readonly SupportedEvent[];

interface EventInfo {
  /** Nama jenis acara di UI, mis. "Ulang Tahun". */
  label: string;
  /** Nilai ?acara= di URL. */
  slug: string;
  /** Label nama tokoh utama di form. */
  personLabel: string;
  /** Awalan judul, mis. "Aqiqah" → "Aqiqah Hana". */
  titlePrefix: string;
  /** Nama acara bawaan dari wizard / pesanan baru. */
  defaultEventName: string;
  /** Akhiran slug alamat undangan (wizard). */
  slugSuffix: string;
}

export const EVENT_INFO: Record<SupportedEvent, EventInfo> = {
  WEDDING: {
    label: "Pernikahan",
    slug: "wedding",
    personLabel: "Nama kedua mempelai",
    titlePrefix: "Pernikahan",
    defaultEventName: "Resepsi",
    slugSuffix: "",
  },
  BIRTHDAY: {
    label: "Ulang Tahun",
    slug: "ultah",
    personLabel: "Nama yang berulang tahun",
    titlePrefix: "Ulang Tahun",
    defaultEventName: "Pesta Ulang Tahun",
    slugSuffix: "ulang tahun",
  },
  AQIQAH: {
    label: "Aqiqah",
    slug: "aqiqah",
    personLabel: "Nama anak",
    titlePrefix: "Aqiqah",
    defaultEventName: "Tasyakuran Aqiqah",
    slugSuffix: "aqiqah",
  },
  KHITANAN: {
    label: "Khitanan",
    slug: "khitanan",
    personLabel: "Nama anak",
    titlePrefix: "Khitanan",
    defaultEventName: "Walimatul Khitan",
    slugSuffix: "khitanan",
  },
};

export const isChildEvent = (t: string): t is ChildEventType =>
  t === "BIRTHDAY" || t === "AQIQAH" || t === "KHITANAN";

/** ?acara=ultah|aqiqah|khitanan|wedding → jenis acara (null bila tidak dikenal). */
export function eventFromSlug(slug: string | null | undefined): SupportedEvent | null {
  return EVENT_TYPES.find((t) => EVENT_INFO[t].slug === slug) ?? null;
}

/** Query ?acara= untuk jenis acara selain jenis pertama tema (kosong untuk pernikahan). */
export const acaraQuery = (t: SupportedEvent) =>
  t === "WEDDING" ? "" : `acara=${EVENT_INFO[t].slug}`;

/** Kicker sampul acara anak, mis. "Ulang Tahun ke-7" / "Tasyakuran Aqiqah". */
export function childKicker(t: ChildEventType, age?: number): string {
  if (t === "AQIQAH") return "Tasyakuran Aqiqah";
  if (t === "KHITANAN") return "Walimatul Khitan";
  return age !== undefined ? `Ulang Tahun ke-${age}` : "Undangan Ulang Tahun";
}

/** Judul cerita bawaan (section "cerita"). */
export const storyTitle = (t: ChildEventType) =>
  t === "AQIQAH" ? "Kisah Kelahiran" : t === "KHITANAN" ? "Cerita Kami" : "Cerita Ulang Tahun";

/** "Putra pertama dari" / "Putri pertama dari" (aqiqah) — kosong bila jenis kelamin belum diisi. */
export const childOf = (gender: "L" | "P" | undefined) =>
  gender === "L" ? "Putra dari" : gender === "P" ? "Putri dari" : "";

/** Jenis acara dari ?acara= bila didukung tema; selain itu jenis pertama tema. */
export function pickEvent(
  slug: string | null | undefined,
  supported: readonly SupportedEvent[],
): SupportedEvent {
  const wanted = eventFromSlug(slug);
  return wanted && supported.includes(wanted) ? wanted : (supported[0] ?? "WEDDING");
}

/** "?acara=…" untuk link /pesan & /preview tema (kosong bila pernikahan = bawaan tema). */
export function eventQueryFor(
  supported: readonly SupportedEvent[],
  want?: SupportedEvent | null,
): string {
  const t = want && supported.includes(want) ? want : (supported[0] ?? "WEDDING");
  return t === "WEDDING" && supported[0] === "WEDDING" ? "" : `?acara=${EVENT_INFO[t].slug}`;
}
