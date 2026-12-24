import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Kertas Kopi — tema Basic: bagian gelap (foto hitam-putih) dan kertas krem
 * bergantian dengan tepi sobek, sampul foto penuh, kalender bulan acara
 * (tanggal dilingkari hati), dan susunan acara bergaya garis waktu berikon.
 * Tata letak terinspirasi mockup undangan (Pinterest); tepi sobek, ikon,
 * hati, dan teks dibuat sendiri. Semua jenis acara (section khusus membaca
 * data umum: tanggal, daftar acara, nama pasangan / tokoh).
 */
export const manifest = {
  id: "kertas-kopi",
  name: "Kertas Kopi",
  description:
    "Foto hitam-putih dan kertas krem bertepi sobek, kalender bulan acara, dan susunan acara berikon. Hangat dan bersahaja.",
  category: "modern",
  tier: "basic",
  eventTypes: [
    "WEDDING",
    "LAMARAN",
    "BIRTHDAY",
    "AQIQAH",
    "KHITANAN",
    "SYUKURAN",
    "REUNI",
    "KOMUNITAS",
  ],
  price: 25_000,
  variants: VARIANTS,
  weddingPhotos: ["cover", "couple", "loveStory", "closing"],
  photoSlots: {
    cover: { aspect: 3 / 4, hint: "Foto penuh di sampul & pembuka (ditampilkan hitam-putih)." },
    closing: { aspect: 3 / 4, hint: "Foto penuh di penutup (ditampilkan hitam-putih)." },
  },
  // Tanpa "maps": tombol Lihat Peta sudah ada di bagian tempat acara.
  sections: [
    "cover",
    "salam",
    "profil",
    "hitungMundur",
    "acara",
    "ayat",
    "dressCode",
    "loveStory",
    "cerita",
    "galeri",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "salam",
    "profil",
    "hitungMundur",
    "acara",
    "ayat",
    "dressCode",
    "loveStory",
    "cerita",
    "galeri",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(160deg, #3a2d26 0%, #1d1612 100%)",
    foreground: "#f1e8dc",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
