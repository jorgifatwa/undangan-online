import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Untai Kelopak — tema Basic pertama (kerangka _shared/basic): untaian bunga
 * garis halus di sudut cover & di antara section, satu kolom, animasi ringan.
 * Struktur terinspirasi referensi punakawan "spesial-01"; ornamen digambar
 * sendiri (ornaments/*.svg), palet dari palet warna pengguna.
 */
export const manifest = {
  id: "untai-kelopak",
  name: "Untai Kelopak",
  description:
    "Untaian bunga garis halus dengan empat pilihan warna lembut. Ringkas, ringan, dan tetap manis.",
  category: "elegan",
  tier: "basic",
  eventTypes: ["WEDDING", "LAMARAN", "AQIQAH", "KHITANAN", "SYUKURAN", "REUNI", "KOMUNITAS"],
  price: 25_000,
  variants: VARIANTS,
  // Tanpa "maps": tombol Petunjuk Lokasi sudah ada di kartu acara (tanpa peta tersemat).
  sections: [
    "cover",
    "hitungMundur",
    "salam",
    "profil",
    "ayat",
    "acara",
    "dressCode",
    "galeri",
    "loveStory",
    "cerita",
    "amplop",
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
    "galeri",
    "loveStory",
    "cerita",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(160deg, #f9f5ee 0%, #f4e6e5 100%)",
    foreground: "#581b26",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
