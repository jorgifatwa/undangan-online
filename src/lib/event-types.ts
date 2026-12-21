import type { SyukuranKind } from "@/schemas/birthday";
import type {
  AnyInvitationData,
  CelebrantEventType,
  ChildEventType,
  CoupleEventType,
} from "@/schemas/sections";

/**
 * JENIS ACARA yang didukung + teks dasarnya — satu sumber untuk wizard,
 * editor, /pesan, katalog, tema (judul & kicker), dan email.
 * Aqiqah & Khitanan memakai bentuk data "acara anak" yang sama dengan ulang
 * tahun (celebrant = anak + ayah/ibu); bedanya hanya teks & field tambahan
 * (jenis kelamin & tanggal lahir untuk aqiqah). Syukuran juga memakai bentuk
 * data itu (celebrant = tuan rumah) + jenis syukuran (data.occasion); lamaran
 * memakai bentuk data pernikahan (kedua calon + orang tua).
 */
export type SupportedEvent = AnyInvitationData["eventType"];

export const EVENT_TYPES = [
  "WEDDING",
  "LAMARAN",
  "BIRTHDAY",
  "AQIQAH",
  "KHITANAN",
  "SYUKURAN",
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
  LAMARAN: {
    label: "Lamaran",
    slug: "lamaran",
    personLabel: "Nama kedua calon",
    titlePrefix: "Lamaran",
    defaultEventName: "Acara Lamaran",
    slugSuffix: "lamaran",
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
  SYUKURAN: {
    label: "Syukuran",
    slug: "syukuran",
    personLabel: "Nama tuan rumah",
    titlePrefix: "Syukuran",
    defaultEventName: "Tasyakuran",
    slugSuffix: "syukuran",
  },
};

interface SyukuranKindInfo {
  /** Pilihan di form, mis. "Rumah Baru". */
  label: string;
  /** Kicker sampul & judul acara, mis. "Syukuran Rumah Baru". */
  title: string;
  /** Contoh isian nama tuan rumah. */
  hostHint: string;
}

/** Jenis syukuran (data.occasion). Tanpa jenis = tasyakuran umum. */
export const SYUKURAN_KINDS: Record<SyukuranKind, SyukuranKindInfo> = {
  rumahBaru: {
    label: "Rumah Baru",
    title: "Syukuran Rumah Baru",
    hostHint: "mis. Keluarga Bapak Ahmad Fauzi",
  },
  wisuda: {
    label: "Wisuda",
    title: "Syukuran Wisuda",
    hostHint: "mis. Rizky Ananda, S.Kom.",
  },
  purnabakti: {
    label: "Purnabakti / Pensiun",
    title: "Tasyakuran Purnabakti",
    hostHint: "mis. Bapak H. Sutrisno",
  },
  walimatussafar: {
    label: "Walimatussafar (Haji / Umrah)",
    title: "Walimatussafar",
    hostHint: "mis. Bapak H. Ahmad & Ibu Hj. Siti",
  },
  umum: { label: "Tasyakuran Umum", title: "Tasyakuran", hostHint: "mis. Keluarga Bapak Ahmad" },
};

export const syukuranKind = (k: SyukuranKind | undefined) => SYUKURAN_KINDS[k ?? "umum"];

export const isCoupleEvent = (t: string): t is CoupleEventType =>
  t === "WEDDING" || t === "LAMARAN";

/** Kicker sampul undangan pasangan. */
export const coupleKicker = (t: CoupleEventType) =>
  t === "LAMARAN" ? "The Engagement of" : "The Wedding of";

/** "Pernikahan Nadia & Jorgi" / "Lamaran Nadia & Jorgi" (kalender, tiket, email). */
export const coupleTitle = (t: CoupleEventType, names: string) =>
  `${EVENT_INFO[t].titlePrefix} ${names}`;

export const isChildEvent = (t: string): t is ChildEventType =>
  t === "BIRTHDAY" || t === "AQIQAH" || t === "KHITANAN";

/** ?acara=ultah|aqiqah|khitanan|wedding → jenis acara (null bila tidak dikenal). */
export function eventFromSlug(slug: string | null | undefined): SupportedEvent | null {
  return EVENT_TYPES.find((t) => EVENT_INFO[t].slug === slug) ?? null;
}

/** Query ?acara= untuk jenis acara selain jenis pertama tema (kosong untuk pernikahan). */
export const acaraQuery = (t: SupportedEvent) =>
  t === "WEDDING" ? "" : `acara=${EVENT_INFO[t].slug}`;

/** Kicker sampul acara satu tokoh, mis. "Ulang Tahun ke-7" / "Syukuran Rumah Baru". */
export function childKicker(t: CelebrantEventType, age?: number, occasion?: SyukuranKind): string {
  if (t === "SYUKURAN") return syukuranKind(occasion).title;
  if (t === "AQIQAH") return "Tasyakuran Aqiqah";
  if (t === "KHITANAN") return "Walimatul Khitan";
  return age !== undefined ? `Ulang Tahun ke-${age}` : "Undangan Ulang Tahun";
}

/** Judul cerita bawaan (section "cerita"). */
export const storyTitle = (t: CelebrantEventType) =>
  t === "AQIQAH"
    ? "Kisah Kelahiran"
    : t === "KHITANAN" || t === "SYUKURAN"
      ? "Cerita Kami"
      : "Cerita Ulang Tahun";

/** Judul undangan satu tokoh untuk kalender/tiket, mis. "Syukuran Wisuda Rizky". */
export function celebrantTitle(t: CelebrantEventType, name: string, occasion?: SyukuranKind) {
  return t === "SYUKURAN"
    ? `${syukuranKind(occasion).title} ${name}`
    : `${EVENT_INFO[t].titlePrefix} ${name}`;
}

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
