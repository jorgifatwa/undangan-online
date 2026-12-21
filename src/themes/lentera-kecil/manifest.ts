import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Lentera Kecil — tema Basic untuk acara anak islami (aqiqah & khitanan):
 * lentera & bintang tergantung di sudut atas, siluet kubah masjid kecil di
 * sudut bawah, pembatas bulan sabit. Ornamen digambar sendiri
 * (scripts/lentera-kecil-ornaments.mjs), kerangka _shared/basic.
 */
export const manifest = {
  id: "lentera-kecil",
  name: "Lentera Kecil",
  description:
    "Lentera, bintang, dan bulan sabit yang lembut untuk aqiqah & khitanan. Empat pilihan warna pastel.",
  category: "islami",
  tier: "basic",
  eventTypes: ["AQIQAH", "KHITANAN"],
  price: 25_000,
  variants: VARIANTS,
  // Tanpa "maps": tombol Petunjuk Lokasi sudah ada di kartu acara (tanpa peta tersemat).
  sections: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "acara",
    "hitungMundur",
    "galeri",
    "cerita",
    "amplop",
    "rsvp",
    "ucapan",
    "dressCode",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "acara",
    "hitungMundur",
    "galeri",
    "cerita",
    "amplop",
    "rsvp",
    "ucapan",
    "dressCode",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(160deg, #f4f3ea 0%, #e4e9dc 100%)",
    foreground: "#2f5d50",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
