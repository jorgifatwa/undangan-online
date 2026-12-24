import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Rona Cat Air — tema Basic (kerangka _shared/basic, mode gambar): bunga cat
 * air di sudut cover & di antara section. Aset dari referensi punakawan
 * "spesial-01" (hak milik pengguna, lihat ASSET-AUDIT.md); varian selain biru
 * = aset yang diwarnai ulang saat diolah (art/*-{varian}.webp), bukan filter.
 */
export const manifest = {
  id: "rona-cat-air",
  name: "Rona Cat Air",
  description:
    "Bunga cat air yang lembut di setiap sudut, dengan pilihan biru, blush, sage, dan burgundy.",
  category: "elegan",
  tier: "basic",
  eventTypes: ["WEDDING", "LAMARAN", "AQIQAH", "KHITANAN", "SYUKURAN", "REUNI", "KOMUNITAS"],
  price: 25_000,
  variants: VARIANTS,
  // Tanpa "maps": tombol Petunjuk Lokasi sudah ada di kartu acara.
  sections: [
    "cover",
    "hitungMundur",
    "salam",
    "profil",
    "ayat",
    "acara",
    "dressCode",
    "amplop",
    "galeri",
    "loveStory",
    "cerita",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "hitungMundur",
    "salam",
    "profil",
    "ayat",
    "acara",
    "dressCode",
    "amplop",
    "galeri",
    "loveStory",
    "cerita",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(160deg, #f7f6f2 0%, #e4ebf1 100%)",
    foreground: "#1f3b5c",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
