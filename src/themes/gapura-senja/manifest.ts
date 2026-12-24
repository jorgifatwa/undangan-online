import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Gapura Senja — tema kelas 3D. Adegan CSS 3D (Scene.tsx) di belakang undangan:
 * lorong gapura berukir, semak bunga, lentera, dan kelopak dalam ruang
 * berperspektif. Kamera terbang masuk saat sampul tampil, menembus gapura
 * pertama saat undangan dibuka, lalu maju pelan mengikuti gulir, sehingga
 * kartu section tampak melayang di depan lorong seperti video. Galeri berupa
 * cincin foto 3D yang bisa diputar, hitung mundur dengan angka membalik.
 * Gambar digambar sendiri (scripts/gapura-senja-art.mjs).
 */
export const manifest = {
  id: "gapura-senja",
  name: "Gapura Senja",
  description:
    "Undangan 3D bergerak seperti video: kamera menembus lorong gapura berbunga dan lentera, galeri cincin foto 3D yang bisa diputar, dan angka hitung mundur yang membalik.",
  category: "elegan",
  tier: "3d",
  eventTypes: ["WEDDING"],
  price: 125_000,
  variants: VARIANTS,
  // foto sampul (bingkai gapura), mempelai, cerita, penutup — tanpa strip foto
  weddingPhotos: ["cover", "couple", "loveStory", "closing"],
  sections: [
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
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "hitungMundur",
    "acara",
    "maps",
    "galeri",
    "loveStory",
    "dressCode",
    "rsvp",
    "amplop",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(180deg, #c97b8c 0%, #f3b394 45%, #ffe6be 60%, #c98577 100%)",
    foreground: "#4a1f2e",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
