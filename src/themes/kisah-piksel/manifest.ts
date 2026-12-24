import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Kisah Piksel — tema kelas Game. Undangan = game piksel: sampul layar judul
 * ("TEKAN START"), langit piksel di belakang, dan jalur game di dasar layar
 * tempat pasangan pengantin berjalan mengikuti gulir melewati rumah, aula,
 * bingkai foto, peti hadiah, hingga istana ("LEVEL CLEAR!" + kembang api).
 * Tamu bisa melompat (tombol A) mengumpulkan hati. Section tampil sebagai
 * kotak dialog RPG. Semua sprite digambar sendiri (pixel/sprites.ts).
 */
export const manifest = {
  id: "kisah-piksel",
  name: "Kisah Piksel",
  description:
    "Undangan berupa game piksel: pasangan pengantin berjalan menyusuri dunia 8-bit mengikuti gulir, tamu bisa melompat mengumpulkan hati, dan setiap bagian tampil sebagai kotak dialog game.",
  category: "ceria",
  tier: "game",
  eventTypes: ["WEDDING"],
  price: 100_000,
  variants: VARIANTS,
  // tokoh piksel pengantin wanita: berhijab / rambut
  editorFields: ["pixelAvatar"],
  // sampul layar judul tanpa foto; tanpa strip foto
  weddingPhotos: ["couple", "loveStory", "closing"],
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
    "loveStory",
    "hitungMundur",
    "acara",
    "maps",
    "galeri",
    "dressCode",
    "rsvp",
    "amplop",
    "ucapan",
    "penutup",
  ],
  thumbnail: {
    background: "linear-gradient(180deg, #4fa7f0 0%, #c9eafc 70%, #6ccf3f 70%, #b77945 100%)",
    foreground: "#3a2a1e",
  },
  defaultMusic: {
    url: "/placeholders/music/confetti-party.m4a",
    title: "Kids School - Happy Birthday Music",
    artist: "SigmaMusicArt",
  },
} as const satisfies ThemeManifest;
