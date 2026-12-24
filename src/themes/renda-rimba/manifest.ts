import type { ThemeManifest } from "../types";
import { RENDA_VARIANTS } from "./tokens";

/**
 * Renda Rimba — adaptasi desain "Undangan Subagja" milik pemilik.
 * `salam` menyatu di kartu mempelai, `rsvp` menyatu di kartu "Konfirmasi
 * Kehadiran" (section ucapan), dan tombol peta ada di kartu acara — sesuai
 * desain asli — jadi ketiganya tidak tercantum. Love story, dress code & live
 * streaming tidak ada di desain asli; tampil dengan gaya tema (Extras.tsx).
 */
export const manifest = {
  id: "renda-rimba",
  name: "Renda Rimba",
  description:
    "Hutan tropis dan renda putih: pintu daun yang terbuka, bingkai scallop, piringan hitam, polaroid, dan bunga anthurium.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: RENDA_VARIANTS,
  // pemutar musik ada di kartu ayat
  editorFocus: { musik: "ayat" },
  sections: [
    "cover",
    "ayat",
    "hitungMundur",
    "profil",
    "cerita",
    "acara",
    "loveStory",
    "dressCode",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  // foto sampul di cover, photo strip di mempelai, foto penutup; tanpa foto
  // mempelai perorangan (kartu mempelai hanya nama + photo strip)
  weddingPhotos: ["cover", "strip", "closing", "loveStory"],
  copy: {
    opening: {
      islami:
        "Dengan memohon rahmat dan ridho Allah SWT,\nkami mengundang Bapak/Ibu/Saudara/i\nuntuk hadir di hari bahagia kami.",
      umum: "Dengan penuh sukacita,\nkami mengundang Bapak/Ibu/Saudara/i\nuntuk hadir di hari bahagia kami.",
    },
    closing: {
      wedding:
        "Suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa dan restu kepada kedua mempelai.",
    },
    gift: {
      wedding:
        "Kehadiran dan doa Anda merupakan hadiah terindah bagi kami. Namun, apabila Anda ingin memberikan tanda kasih, kami akan menerimanya dengan tulus dan penuh rasa syukur.",
    },
  },
  thumbnail: {
    background: "radial-gradient(ellipse at 50% 35%, #3e6340 0%, #1d3a22 45%, #05170a 100%)",
    foreground: "#f6efe4",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
