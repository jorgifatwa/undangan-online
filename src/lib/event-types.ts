import type { OccasionKind } from "@/schemas/birthday";
import type {
  AnyInvitationData,
  CelebrantEventType,
  ChildEventType,
  CoupleEventType,
  GroupEventType,
  HostEventType,
} from "@/schemas/sections";

/**
 * JENIS ACARA yang didukung + teks dasarnya — satu sumber untuk wizard,
 * editor, /pesan, katalog, tema (judul & kicker), dan email.
 * Aqiqah & Khitanan memakai bentuk data "acara anak" yang sama dengan ulang
 * tahun (celebrant = anak + ayah/ibu); bedanya hanya teks & field tambahan
 * (jenis kelamin & tanggal lahir untuk aqiqah). Syukuran juga memakai bentuk
 * data itu (celebrant = tuan rumah) + jenis syukuran (data.occasion); reuni &
 * komunitas juga (celebrant = penyelenggara, + kontak panitia data.organizers);
 * lamaran memakai bentuk data pernikahan (kedua calon + orang tua).
 */
export type SupportedEvent = AnyInvitationData["eventType"];

export const EVENT_TYPES = [
  "WEDDING",
  "LAMARAN",
  "BIRTHDAY",
  "AQIQAH",
  "KHITANAN",
  "SYUKURAN",
  "REUNI",
  "KOMUNITAS",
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
  REUNI: {
    label: "Reuni",
    slug: "reuni",
    personLabel: "Nama kelompok / angkatan",
    titlePrefix: "Reuni",
    defaultEventName: "Reuni",
    slugSuffix: "reuni",
  },
  KOMUNITAS: {
    label: "Event Komunitas",
    slug: "komunitas",
    personLabel: "Nama komunitas",
    titlePrefix: "Acara",
    defaultEventName: "Acara Komunitas",
    slugSuffix: "",
  },
};

interface OccasionInfo {
  /** Jenis acara pemilik jenis ini. */
  event: HostEventType;
  /** Pilihan di form, mis. "Rumah Baru". */
  label: string;
  /** Kicker sampul & judul acara, mis. "Syukuran Rumah Baru". */
  title: string;
  /** Contoh isian nama tuan rumah / penyelenggara. */
  hostHint: string;
}

/**
 * Jenis acara tuan rumah (data.occasion): syukuran, reuni, komunitas. Tanpa
 * jenis (atau jenis milik acara lain) = jenis "umum" acara itu.
 */
export const OCCASION_KINDS: Record<OccasionKind, OccasionInfo> = {
  rumahBaru: {
    event: "SYUKURAN",
    label: "Rumah Baru",
    title: "Syukuran Rumah Baru",
    hostHint: "mis. Keluarga Bapak Ahmad Fauzi",
  },
  wisuda: {
    event: "SYUKURAN",
    label: "Wisuda",
    title: "Syukuran Wisuda",
    hostHint: "mis. Rizky Ananda, S.Kom.",
  },
  purnabakti: {
    event: "SYUKURAN",
    label: "Purnabakti / Pensiun",
    title: "Tasyakuran Purnabakti",
    hostHint: "mis. Bapak H. Sutrisno",
  },
  walimatussafar: {
    event: "SYUKURAN",
    label: "Walimatussafar (Haji / Umrah)",
    title: "Walimatussafar",
    hostHint: "mis. Bapak H. Ahmad & Ibu Hj. Siti",
  },
  umum: {
    event: "SYUKURAN",
    label: "Tasyakuran Umum",
    title: "Tasyakuran",
    hostHint: "mis. Keluarga Bapak Ahmad",
  },
  sekolah: {
    event: "REUNI",
    label: "Sekolah (SD / SMP / SMA)",
    title: "Reuni Akbar",
    hostHint: "mis. Alumni SMAN 3 Bandung Angkatan 2010",
  },
  kampus: {
    event: "REUNI",
    label: "Kampus",
    title: "Reuni Alumni",
    hostHint: "mis. Alumni Teknik Sipil ITB 2008",
  },
  keluarga: {
    event: "REUNI",
    label: "Keluarga Besar (Temu Kangen)",
    title: "Temu Kangen Keluarga",
    hostHint: "mis. Keluarga Besar Bani Abdullah",
  },
  kantor: {
    event: "REUNI",
    label: "Kantor / Rekan Kerja",
    title: "Reuni Rekan Kerja",
    hostHint: "mis. Keluarga Besar PT Sinar Jaya",
  },
  reuniUmum: {
    event: "REUNI",
    label: "Reuni Umum",
    title: "Reuni",
    hostHint: "mis. Sahabat Pramuka 2005",
  },
  gathering: {
    event: "KOMUNITAS",
    label: "Kopdar / Gathering",
    title: "Gathering Komunitas",
    hostHint: "mis. Komunitas Sepeda Bandung",
  },
  halalBihalal: {
    event: "KOMUNITAS",
    label: "Halal Bihalal",
    title: "Halal Bihalal",
    hostHint: "mis. Paguyuban Warga RW 05",
  },
  bukber: {
    event: "KOMUNITAS",
    label: "Buka Puasa Bersama",
    title: "Buka Puasa Bersama",
    hostHint: "mis. Komunitas Hijrah Cimahi",
  },
  seminar: {
    event: "KOMUNITAS",
    label: "Seminar / Workshop",
    title: "Seminar & Workshop",
    hostHint: "mis. Komunitas Fotografi Nusantara",
  },
  komunitasUmum: {
    event: "KOMUNITAS",
    label: "Acara Komunitas Umum",
    title: "Acara Komunitas",
    hostHint: "mis. Komunitas Lari Pagi",
  },
};

/** Jenis "umum" per jenis acara tuan rumah (bawaan bila belum memilih). */
export const DEFAULT_OCCASION: Record<HostEventType, OccasionKind> = {
  SYUKURAN: "umum",
  REUNI: "reuniUmum",
  KOMUNITAS: "komunitasUmum",
};

export const isHostEvent = (t: string): t is HostEventType =>
  t === "SYUKURAN" || t === "REUNI" || t === "KOMUNITAS";

export const isGroupEvent = (t: string): t is GroupEventType => t === "REUNI" || t === "KOMUNITAS";

/** Pilihan jenis untuk satu jenis acara tuan rumah (urutan tampil). */
export const occasionsFor = (t: HostEventType) =>
  (Object.entries(OCCASION_KINDS) as [OccasionKind, OccasionInfo][]).filter(
    ([, k]) => k.event === t,
  );

/** Jenis acara yang berlaku: `k` bila milik `t`, selain itu jenis "umum" `t`. */
export function occasionKind(t: HostEventType, k: OccasionKind | "" | undefined): OccasionInfo {
  return k && OCCASION_KINDS[k].event === t
    ? OCCASION_KINDS[k]
    : OCCASION_KINDS[DEFAULT_OCCASION[t]];
}

/** Id jenis yang berlaku (lihat occasionKind). */
export const occasionId = (t: HostEventType, k: OccasionKind | "" | undefined): OccasionKind =>
  k && OCCASION_KINDS[k].event === t ? k : DEFAULT_OCCASION[t];

/** Syukuran: jenis syukuran yang berlaku (nama lama, dipakai beberapa form). */
export const syukuranKind = (k: OccasionKind | "" | undefined) => occasionKind("SYUKURAN", k);

export const isCoupleEvent = (t: string): t is CoupleEventType =>
  t === "WEDDING" || t === "LAMARAN";

/** Kicker sampul undangan pasangan. */
export const coupleKicker = (t: CoupleEventType) =>
  t === "LAMARAN" ? "The Engagement of" : "The Wedding of";

/**
 * Kosakata dekoratif undangan pasangan untuk tema (pernikahan vs lamaran),
 * agar istilah di semua tema seragam:
 *  en       "Wedding" / "Engagement"       → "THE WEDDING OF", "Wedding Gift"
 *  state    "Married" / "Engaged"          → "We are getting married"
 *  id       "pernikahan" / "lamaran"       → "hadir di pernikahan kami"
 *  couple   "mempelai" / "calon mempelai"  → "ucapan untuk kedua mempelai"
 *  pair     "Kedua Mempelai" / "Kedua Calon Mempelai" (judul section profil)
 */
export const coupleWords = (t: CoupleEventType) =>
  t === "LAMARAN"
    ? {
        en: "Engagement",
        state: "Engaged",
        id: "lamaran",
        couple: "calon mempelai",
        pair: "Kedua Calon Mempelai",
      }
    : {
        en: "Wedding",
        state: "Married",
        id: "pernikahan",
        couple: "mempelai",
        pair: "Kedua Mempelai",
      };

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
export function childKicker(t: CelebrantEventType, age?: number, occasion?: OccasionKind): string {
  if (isHostEvent(t)) return occasionKind(t, occasion).title;
  if (t === "AQIQAH") return "Tasyakuran Aqiqah";
  if (t === "KHITANAN") return "Walimatul Khitan";
  return age !== undefined ? `Ulang Tahun ke-${age}` : "Undangan Ulang Tahun";
}

/** Judul cerita bawaan (section "cerita"). */
export const storyTitle = (t: CelebrantEventType) =>
  t === "AQIQAH"
    ? "Kisah Kelahiran"
    : t === "REUNI"
      ? "Kenangan Kita"
      : t === "KOMUNITAS"
        ? "Tentang Kami"
        : t === "KHITANAN" || t === "SYUKURAN"
          ? "Cerita Kami"
          : "Cerita Ulang Tahun";

/** Judul undangan satu tokoh untuk kalender/tiket, mis. "Syukuran Wisuda Rizky". */
export function celebrantTitle(t: CelebrantEventType, name: string, occasion?: OccasionKind) {
  return isHostEvent(t)
    ? `${occasionKind(t, occasion).title} ${name}`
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
