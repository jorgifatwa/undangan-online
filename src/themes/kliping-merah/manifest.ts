import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";
/**
 * Kliping Merah — scrapbook foto hitam-putih bertempel selotip & catatan
 * kertas di atas kartu merah: cover kartu merah huruf tangan krem, polaroid
 * sobek, "THE DAY", tanggal berhati, kolase, dan kartu terima kasih merah.
 * Diadaptasi dari desain referensi yang hak desainnya dimiliki pemilik;
 * semua ornamen digambar ulang (src/themes/kliping-merah/art/).
 */
export const manifest = {
  id: "kliping-merah",
  name: "Kliping Merah",
  description:
    "Kartu merah & kertas abu bergaya kliping: polaroid sobek, selotip, foto hitam-putih, tanggal berhati, dan kolase scrapbook.",
  category: "elegan",
  eventTypes: ["WEDDING"],
  price: 99_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "acara",
    "hitungMundur",
    "maps",
    "loveStory",
    "galeri",
    "ucapan",
    "amplop",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "acara",
    "hitungMundur",
    "maps",
    "loveStory",
    "galeri",
    "ucapan",
    "amplop",
    "penutup",
  ],
  weddingPhotos: ["cover", "couple", "strip", "closing"],
  thumbnail: {
    background: "linear-gradient(160deg, #a8140e 0%, #7a0b07 100%)",
    foreground: "#e8e0d0",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
