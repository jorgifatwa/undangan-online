import { EVENT_INFO, EVENT_TYPES, type SupportedEvent } from "@/lib/event-types";
import { THEME_MANIFESTS, themeThumb } from "@/themes/registry";
import { TIER_INFO, type ThemeTier } from "@/themes/tiers";
import type { ThemeManifest } from "@/themes/types";

/**
 * Data katalog tema untuk Home & /tema (server). Kartu menerima data polos
 * (CardData) agar bisa dirender juga oleh komponen klien tanpa ikut membawa
 * seluruh manifest tema ke bundel browser.
 */

export interface CardData {
  id: string;
  name: string;
  tier: ThemeTier;
  tierLabel: string;
  price: number;
  eventTypes: readonly SupportedEvent[];
  swatches: { id: string; name: string; color: string }[];
  thumb: string | null;
  background: string;
}

export const toCardData = (m: ThemeManifest): CardData => ({
  id: m.id,
  name: m.name,
  tier: m.tier,
  tierLabel: TIER_INFO[m.tier].label,
  price: m.price,
  eventTypes: m.eventTypes,
  swatches: m.variants.map((v) => ({ id: v.id, name: v.name, color: v.swatch[0] })),
  thumb: themeThumb(m.id) ?? null,
  background: m.thumbnail.background,
});

// ------------------------------- Urutan -------------------------------

/**
 * "Terpopuler" = urutan unggulan kurasi (tema andalan dulu). Tema yang belum
 * tercantum ditaruh di belakang.
 */
const POPULAR = [
  "tirai-beludru",
  "kayon-jawi",
  "nampan-sangjit",
  "suntiang-gadang",
  "gapura-senja",
  "kisah-piksel",
  "lili",
  "renda-rimba",
  "surat-marun",
  "klise-hitam",
  "kliping-merah",
  "untai-kelopak",
  "rona-cat-air",
  "pita-krayon",
  "lentera-kecil",
  "ranting-teduh",
  "temu-riang",
];

/**
 * "Terbaru" = urutan rilis (terbaru dulu, dari riwayat git). Tema yang belum
 * tercantum dianggap PALING baru → otomatis tampil paling depan.
 */
const NEWEST = [
  "kisah-piksel",
  "gapura-senja",
  "temu-riang",
  "ranting-teduh",
  "lentera-kecil",
  "rona-cat-air",
  "untai-kelopak",
  "suntiang-gadang",
  "nampan-sangjit",
  "kayon-jawi",
  "klise-hitam",
  "kliping-merah",
  "surat-marun",
  "lili",
  "pita-krayon",
  "renda-rimba",
  "tirai-beludru",
];

export const SORTS = [
  { key: "populer", label: "Terpopuler" },
  { key: "termurah", label: "Termurah" },
  { key: "terbaru", label: "Terbaru" },
] as const;
export type SortKey = (typeof SORTS)[number]["key"];

const rank = (list: string[], id: string, missing: number) => {
  const i = list.indexOf(id);
  return i === -1 ? missing : i;
};

export function sortThemes<T extends { id: string; price: number }>(themes: T[], sort: SortKey) {
  const popular = (t: T) => rank(POPULAR, t.id, POPULAR.length);
  return [...themes].sort((a, b) => {
    if (sort === "termurah") return a.price - b.price || popular(a) - popular(b);
    if (sort === "terbaru") return rank(NEWEST, a.id, -1) - rank(NEWEST, b.id, -1);
    return popular(a) - popular(b);
  });
}

// ---------------------------- Jenis acara ----------------------------

/** Jenis acara yang punya tema, urut EVENT_TYPES, dengan jumlah temanya. */
export function catalogEvents() {
  return EVENT_TYPES.map((t) => ({
    type: t,
    slug: EVENT_INFO[t].slug,
    label: EVENT_INFO[t].label,
    count: THEME_MANIFESTS.filter((m) => m.eventTypes.includes(t)).length,
  })).filter((e) => e.count > 0);
}

// ------------------------------- Harga -------------------------------

/**
 * Pita harga untuk chip filter: kelas yang rentang harganya berdekatan
 * digabung (Unique/3D/Game = kelas atas). Label dihitung dari harga tema
 * yang benar-benar ada, mis. "Rp25rb", "Rp50rb", "Rp100rb+".
 */
const BAND_TIERS: { key: string; tiers: ThemeTier[] }[] = [
  { key: "basic", tiers: ["basic"] },
  { key: "premium", tiers: ["premium"] },
  { key: "atas", tiers: ["unique", "3d", "game"] },
];

const rb = (n: number) => `Rp${Math.round(n / 1000)}rb`;

export function priceBands() {
  return BAND_TIERS.map((b, i, all) => {
    const prices = THEME_MANIFESTS.filter((m) => b.tiers.includes(m.tier)).map((m) => m.price);
    if (prices.length === 0) return null;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const last = all
      .slice(i + 1)
      .every((n) => !THEME_MANIFESTS.some((m) => n.tiers.includes(m.tier)));
    const label = min === max ? rb(min) : last ? `${rb(min)}+` : `${rb(min)}–${rb(max).slice(2)}`;
    return { key: b.key, tiers: b.tiers, label, min };
  }).filter((b): b is NonNullable<typeof b> => b !== null);
}

/** Ringkasan per kelas (Home → kartu harga): harga mulai, jumlah tema, foto galeri. */
export function tierSummaries() {
  const used = [...new Set(THEME_MANIFESTS.map((m) => m.tier))];
  return (Object.keys(TIER_INFO) as ThemeTier[])
    .filter((t) => used.includes(t))
    .map((t) => {
      const themes = THEME_MANIFESTS.filter((m) => m.tier === t);
      const prices = themes.map((m) => m.price);
      return {
        tier: t,
        ...TIER_INFO[t],
        count: themes.length,
        min: Math.min(...prices),
        max: Math.max(...prices),
      };
    });
}
