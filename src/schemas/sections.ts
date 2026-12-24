import type { Entitlements } from "@/lib/pricing";

import type { BirthdayData } from "./birthday";
import type { WeddingData } from "./wedding";

/**
 * Daftar section undangan. Urutan & visibilitas per undangan disimpan di
 * data.sections; tema menyatakan section mana yang didukungnya di manifest.
 */
export const SECTION_IDS = [
  "cover",
  "salam",
  "ayat",
  "profil",
  "loveStory",
  "acara",
  "hitungMundur",
  "maps",
  "dressCode",
  "galeri",
  "rsvp",
  "ucapan",
  "amplop",
  /** Cerita ulang tahun (birthday.story) — hanya tema yang mendukung. */
  "cerita",
  "penutup",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  cover: "Cover",
  salam: "Pembuka / Salam",
  ayat: "Ayat / Kutipan",
  profil: "Profil",
  loveStory: "Love Story",
  acara: "Detail Acara",
  hitungMundur: "Hitung Mundur",
  maps: "Peta Lokasi",
  dressCode: "Dress Code",
  galeri: "Galeri",
  rsvp: "RSVP",
  ucapan: "Ucapan & Doa",
  amplop: "Amplop Digital & Hadiah",
  cerita: "Cerita Ulang Tahun",
  penutup: "Penutup",
};

/** Jenis acara anak: ulang tahun, aqiqah, khitanan. */
export type ChildEventType = "BIRTHDAY" | "AQIQAH" | "KHITANAN";
/** Jenis acara kelompok (celebrant = penyelenggara + kontak panitia). */
export type GroupEventType = "REUNI" | "KOMUNITAS";
/** Jenis acara tuan rumah (punya pilihan jenis acara, data.occasion). */
export type HostEventType = "SYUKURAN" | GroupEventType;
/** Jenis acara berdata satu tokoh (celebrant): acara anak + tuan rumah. */
export type CelebrantEventType = ChildEventType | HostEventType;
/** Jenis acara berdata pasangan (bride/groom): pernikahan & lamaran. */
export type CoupleEventType = "WEDDING" | "LAMARAN";
export type InvitationEventType = CoupleEventType | CelebrantEventType;

const CHILD_ISLAMIC_ORDER: SectionId[] = [
  "cover",
  "salam",
  "ayat",
  "profil",
  "acara",
  "hitungMundur",
  "maps",
  "galeri",
  "cerita",
  "rsvp",
  "ucapan",
  "amplop",
  "dressCode",
  "penutup",
];

const WEDDING_ORDER: SectionId[] = [
  "cover",
  "ayat",
  "salam",
  "profil",
  "loveStory",
  "acara",
  "hitungMundur",
  "maps",
  "dressCode",
  "amplop",
  "rsvp",
  "ucapan",
  "galeri",
  "penutup",
];

export const DEFAULT_SECTION_ORDER: Record<InvitationEventType, SectionId[]> = {
  WEDDING: WEDDING_ORDER,
  LAMARAN: WEDDING_ORDER,
  BIRTHDAY: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "acara",
    "hitungMundur",
    "maps",
    "dressCode",
    "galeri",
    "rsvp",
    "ucapan",
    "cerita",
    "amplop",
    "penutup",
  ],
  AQIQAH: CHILD_ISLAMIC_ORDER,
  KHITANAN: CHILD_ISLAMIC_ORDER,
  SYUKURAN: CHILD_ISLAMIC_ORDER,
  REUNI: CHILD_ISLAMIC_ORDER,
  KOMUNITAS: CHILD_ISLAMIC_ORDER,
};

/**
 * Urutan bawaan untuk jenis acara; bila tema punya `sectionOrder`, urutan tema
 * dipakai lalu section lain dari urutan umum ditambahkan di belakangnya.
 */
export function defaultOrderFor(
  eventType: InvitationEventType,
  themeOrder?: readonly SectionId[],
): SectionId[] {
  const base = DEFAULT_SECTION_ORDER[eventType];
  if (!themeOrder?.length) return [...base];
  return [...themeOrder, ...base.filter((id) => !themeOrder.includes(id))];
}

export type CoupleInvitation = { eventType: CoupleEventType; data: WeddingData };
export type CelebrantInvitation = { eventType: CelebrantEventType; data: BirthdayData };
export type AnyInvitationData = CoupleInvitation | CelebrantInvitation;

/** true untuk undangan berdata pasangan (pernikahan & lamaran). */
export const isCouple = (inv: AnyInvitationData): inv is CoupleInvitation =>
  inv.eventType === "WEDDING" || inv.eventType === "LAMARAN";

/**
 * true jika section tidak punya data untuk ditampilkan → disembunyikan otomatis.
 * Section interaktif (rsvp, ucapan) dan struktural (cover, salam, penutup,
 * profil, acara, hitungMundur) selalu punya isi minimal dari field wajib.
 */
export function isSectionEmpty(id: SectionId, inv: AnyInvitationData): boolean {
  const d = inv.data;
  switch (id) {
    case "ayat":
      return !d.quote?.arabic && !d.quote?.translation;
    case "loveStory":
      return !isCouple(inv) || inv.data.loveStory.length === 0;
    case "cerita":
      return isCouple(inv) || !inv.data.story?.text.trim();
    case "maps":
      return !d.events.some((e) => e.mapsUrl || e.address);
    case "dressCode":
      return !d.dressCode?.text && !(d.dressCode?.colors.length ?? 0);
    case "galeri":
      return d.gallery.length === 0;
    case "amplop": {
      const g = d.gift;
      const hasGift = Boolean(g && (g.accounts.length || g.qris || g.physical));
      const hasWishlist = !isCouple(inv) && inv.data.wishlist.length > 0;
      return !hasGift && !hasWishlist;
    }
    default:
      return false;
  }
}

/**
 * Section yang bergantung pada hak pakai undangan (lib/pricing getEntitlements),
 * mis. amplop digital baru tampil di halaman tamu setelah tema dibeli. Dicek di
 * server saat merender undangan asli (preview tema mengabaikannya).
 */
export const SECTION_FEATURE: Partial<Record<SectionId, keyof Entitlements>> = {
  maps: "maps",
  rsvp: "rsvp",
  ucapan: "wishes",
  amplop: "digitalEnvelope",
};

/**
 * Hitung urutan akhir section: urutan dari data (jika ada) → filter dukungan
 * tema → filter visibilitas user → filter hak pakai → filter data kosong.
 * Section yang didukung tema tapi belum tercantum di data.sections ditambahkan
 * di posisi default-nya (agar section baru di tema tidak hilang).
 *
 * `locked` (manifest.lockedSections): section yang dikunci tema selalu tepat
 * setelah cover dengan urutan manifest, TIDAK bisa disembunyikan user dan
 * tidak disembunyikan walau datanya kosong (tema yang menangani data kosong),
 * mis. kartu ayat Tirai Beludru yang menjadi tujuan transisi amplop.
 *
 * `themeOrder` (manifest.sectionOrder, opsional): urutan bawaan khusus tema,
 * dipakai menggantikan DEFAULT_SECTION_ORDER saat undangan belum punya urutan
 * sendiri. Tema tanpa sectionOrder berperilaku persis seperti sebelumnya.
 */
export function resolveSections(
  inv: AnyInvitationData,
  supported: readonly SectionId[],
  features: Entitlements | null,
  locked: readonly SectionId[] = [],
  themeOrder?: readonly SectionId[],
): SectionId[] {
  const defaults = defaultOrderFor(inv.eventType, themeOrder);
  const configured = inv.data.sections.filter((s): s is { id: SectionId; visible: boolean } =>
    (SECTION_IDS as readonly string[]).includes(s.id),
  );

  let order: SectionId[];
  if (configured.length === 0) {
    order = [...defaults];
  } else {
    order = configured.map((s) => s.id);
    for (const id of defaults) if (!order.includes(id)) order.push(id);
  }

  // Section terkunci: dipindah tepat setelah cover sesuai urutan manifest.
  const lockedSet = new Set(locked);
  const rest = order.filter((id) => id !== "cover" && !lockedSet.has(id));
  order = [
    ...(order.includes("cover") ? (["cover"] as SectionId[]) : []),
    ...locked.filter((id) => id !== "cover"),
    ...rest,
  ];

  const hidden = new Set(configured.filter((s) => !s.visible).map((s) => s.id));

  return order.filter((id) => {
    if (!supported.includes(id)) return false;
    const feature = SECTION_FEATURE[id];
    if (features && feature && !features[feature]) return false;
    if (lockedSet.has(id)) return true;
    if (hidden.has(id) && id !== "cover") return false;
    return !isSectionEmpty(id, inv);
  });
}

/** true jika section dikunci tema (editor tidak boleh memindah/menyembunyikannya). */
export function isSectionLocked(id: SectionId, locked: readonly SectionId[] = []): boolean {
  return id === "cover" || locked.includes(id);
}
