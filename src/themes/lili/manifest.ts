import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Lili — surat cinta bernuansa sage & pink: amplop berenda dengan segel
 * lilin mawar, kertas krem bertekstur, bingkai oval & bingkai renda, serta
 * lili, anggrek, dan gladiol. Semua ornamen digambar ulang sebagai SVG
 * orisinal (src/themes/lili/art/), tanpa file aset referensi.
 * `rsvp` menyatu di form "Ucapkan Sesuatu" (section ucapan), seperti desain.
 */
export const manifest = {
  id: "lili",
  name: "Lili",
  description:
    "Surat cinta sage & pink: amplop berenda bersegel mawar, bingkai oval, lili, anggrek, dan sepasang angsa.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "hitungMundur",
    "salam",
    "profil",
    "ayat",
    "cerita",
    "acara",
    "amplop",
    "galeri",
    "loveStory",
    "dressCode",
    "ucapan",
    "penutup",
  ],
  // urutan desain: hero + hitung mundur → salam → mempelai → Save The Date → acara
  sectionOrder: [
    "cover",
    "hitungMundur",
    "salam",
    "profil",
    "ayat",
    "cerita",
    "acara",
    "amplop",
    "galeri",
    "loveStory",
    "dressCode",
    "ucapan",
    "penutup",
  ],
  // foto oval hero (cover), foto per mempelai di bingkai renda, foto oval penutup
  weddingPhotos: ["cover", "couple", "closing"],
  // pembuka & penutup memakai bingkai oval yang sama (lubang ±3:4, art/hero-frame.ts)
  photoSlots: {
    cover: { aspect: 3 / 4, hint: "Bingkai oval di bagian pembuka, setelah amplop dibuka." },
    closing: { aspect: 3 / 4, hint: "Bingkai oval di bagian penutup." },
  },
  copy: {
    opening: {
      wedding:
        "Dengan segala kerendahan hati, kami mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir dan menjadi bagian dari hari istimewa kami.",
    },
    closing: {
      wedding:
        "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu untuk mengiringi langkah baru kami. Atas kehadiran dan doa yang diberikan, kami ucapkan terima kasih.",
    },
    gift: {
      wedding:
        "Doa restu Anda adalah anugerah yang sangat berarti bagi kami. Jika memberi merupakan ungkapan kasih, kami menerimanya dengan penuh rasa syukur dan terima kasih.",
    },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #878d6c 0%, #5b6243 100%)",
    foreground: "#f1cdd5",
  },
} as const satisfies ThemeManifest;
