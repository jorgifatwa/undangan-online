import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Surat Marun — marun & hijau botol dengan kartu linen krem: cover kartu
 * bingkai oval timbul, renda oval nama, kartu "The Bride/Groom", tanggal
 * berbingkai, amplop acara, polaroid, kartu hadiah, dan kartu terima kasih.
 * Diadaptasi dari desain referensi yang hak desainnya dimiliki pemilik;
 * semua ornamen digambar ulang (src/themes/surat-marun/art/).
 */
export const manifest = {
  id: "surat-marun",
  name: "Surat Marun",
  description:
    "Marun & hijau botol berpadu kartu linen: bingkai oval timbul, renda oval, amplop acara, polaroid, dan kartu terima kasih.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "ayat",
    "profil",
    "cerita",
    "acara",
    "dressCode",
    "galeri",
    "loveStory",
    "amplop",
    "ucapan",
    "penutup",
  ],
  // hitung mundur menyatu di section acara (seperti desain)
  sectionOrder: [
    "cover",
    "ayat",
    "profil",
    "cerita",
    "acara",
    "dressCode",
    "galeri",
    "loveStory",
    "amplop",
    "ucapan",
    "penutup",
  ],
  weddingPhotos: ["cover", "couple", "strip", "closing"],
  photoSlots: {
    closing: {
      aspect: 410 / 231,
      hint: "Foto hitam-putih di atas kartu Thank You (bagian penutup).",
    },
  },
  copy: {
    closing: {
      wedding:
        "for celebrating our wedding day with us. It was truly the most wonderful day of our lives and it wouldn't have been the same without you!\n\nWe are incredibly grateful for your generosity, love and presence on such a special occasion.",
      lamaran:
        "for being part of our story. It would mean the world to us to have you with us and pray for us on our engagement day.\n\nWe are incredibly grateful for your love and support as we take this first step together.",
      reuni:
        "for every laugh, every story, and every memory we have shared through the years.\n\nIt would mean so much to have you with us again. Let's make new memories together!",
      komunitas:
        "for being part of this community and for every moment of togetherness.\n\nIt would mean so much to have you with us. See you at our gathering!",
    },
    gift: {
      wedding:
        "Your presence on our big day means the world for us, and we truly appreciate you being part of our special moment. With all due respect, should you wish to send a gift, you may use the bank account below.",
      lamaran:
        "Your presence on our engagement day means the world for us, and we truly appreciate you being part of our special moment. With all due respect, should you wish to send a gift, you may use the bank account below.",
    },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #5e2328 0%, #2a0d10 100%)",
    foreground: "#eae7e2",
  },
} as const satisfies ThemeManifest;
