import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Temu Riang — tema Basic ceria untuk reuni & event komunitas: untaian bendera
 * segitiga berayun di sudut atas, bingkai polaroid & pita spiral di sudut
 * bawah, konfeti jatuh pelan di sampul, pembatas bendera mini. Ornamen digambar
 * sendiri (scripts/temu-riang-ornaments.mjs), kerangka _shared/basic.
 */
export const manifest = {
  id: "temu-riang",
  name: "Temu Riang",
  description:
    "Bendera warna-warni, konfeti, dan bingkai polaroid untuk reuni & acara komunitas yang meriah. Empat pilihan warna ceria.",
  category: "ceria",
  tier: "basic",
  eventTypes: ["REUNI", "KOMUNITAS"],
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
    "profil",
    "acara",
    "hitungMundur",
    "cerita",
    "galeri",
    "ayat",
    "rsvp",
    "amplop",
    "dressCode",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(160deg, #fdf7ee 0%, #fbe7d6 100%)",
    foreground: "#2d4a7a",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
