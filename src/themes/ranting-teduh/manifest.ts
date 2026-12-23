import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Ranting Teduh — tema Basic netral & elegan untuk lamaran dan syukuran:
 * ranting zaitun & kayu putih bergaris halus, bunga melati kecil, beri, dan
 * lengkung tipis di sudut; pembatas dua ranting bertemu. Ornamen digambar
 * sendiri (scripts/ranting-teduh-ornaments.mjs), kerangka _shared/basic.
 */
export const manifest = {
  id: "ranting-teduh",
  name: "Ranting Teduh",
  description:
    "Ranting zaitun & bunga melati bergaris halus, netral dan elegan untuk lamaran & syukuran. Empat pilihan warna lembut.",
  category: "elegan",
  tier: "basic",
  eventTypes: ["LAMARAN", "SYUKURAN"],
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
    background: "linear-gradient(160deg, #f6f3ec 0%, #e7e8dc 100%)",
    foreground: "#4f5d45",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
