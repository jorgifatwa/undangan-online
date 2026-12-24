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
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "cerita",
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
    "cerita",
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
  copy: {
    closing: {
      wedding:
        "for being part of our lives and supporting us through our journey.\n\nWe were so blessed to have you celebrate and be a part of our wedding day.",
      lamaran:
        "for being part of our lives and supporting us through our journey.\n\nWe would be so blessed to have you with us and pray for us on our engagement day.",
      reuni:
        "for every laugh, every story, and every memory we have shared through the years.\n\nIt would mean so much to have you with us again. Let's make new memories together.",
      komunitas:
        "for being part of this community and for every moment of togetherness.\n\nIt would mean so much to have you with us. See you at our gathering.",
    },
    gift: {
      wedding:
        "your presence at our wedding is the greatest gift of all. However, if you wish to honor us with a gift, a monetary gift would be greatly appreciated.",
      lamaran:
        "your presence at our engagement is the greatest gift of all. However, if you wish to honor us with a gift, a monetary gift would be greatly appreciated.",
    },
  },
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
