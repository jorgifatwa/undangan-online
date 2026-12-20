import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Klise Hitam — editorial hitam-putih: latar hitam pekat, strip photobox,
 * kertas krem berpenjepit, serif tinggi + huruf sambung, label gantung love
 * story, foto keluar dari amplop, dan kartu "Thank You".
 * Diadaptasi dari desain referensi yang hak desainnya dimiliki pemilik;
 * semua ornamen digambar ulang (src/themes/klise-hitam/art/).
 */
export const manifest = {
  id: "klise-hitam",
  name: "Klise Hitam",
  description:
    "Editorial hitam-putih bergaya film: strip photobox, kartu krem berpenjepit, serif tinggi & huruf sambung, foto keluar dari amplop.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "acara",
    "maps",
    "hitungMundur",
    "loveStory",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "acara",
    "maps",
    "hitungMundur",
    "loveStory",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  weddingPhotos: ["cover", "strip", "closing"],
  photoSlots: {
    cover: { aspect: 0.7, hint: "Foto di bingkai cover (ditampilkan hitam-putih)." },
    closing: { aspect: 1.5, hint: "Foto kecil di tulisan “We are Getting Married”." },
  },
  copy: {
    opening: {
      wedding: "",
    },
    closing: {
      wedding:
        "for celebrating our wedding day with us. It was truly the most wonderful day of our lives and it wouldn't have been the same without you!\n\nWe are incredibly grateful for your generosity, love and presence on such a special occasion.",
    },
    gift: {
      wedding:
        "Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami. Namun, bila Anda ingin memberikan tanda kasih, dapat melalui rekening berikut.",
    },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #1c1c1c 0%, #000000 100%)",
    foreground: "#efede4",
  },
  defaultMusic: {
    url: "/placeholders/music/renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
  },
} as const satisfies ThemeManifest;
