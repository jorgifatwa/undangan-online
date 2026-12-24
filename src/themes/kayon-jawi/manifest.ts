import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Kayon Jawi — kraton Jawa: panggung wayang berbingkai gebyok berukir,
 * gunungan, tebu, untaian melati & kembar mayang, label berbahasa Jawa
 * krama, nama dalam aksara Jawa, warna gading-marun-emas.
 * Mengikuti desain referensi janiva.id/javanese (aset ilustrasi asli
 * dipakai atas hak milik pemilik — lihat ASSET-AUDIT.md); data pasangan
 * demo referensi (nama, foto, rekening, ucapan) TIDAK dipakai.
 */
export const manifest = {
  id: "kayon-jawi",
  name: "Kayon Jawi",
  description:
    "Kraton Jawa: bingkai gebyok berukir, wayang & gunungan, nama beraksara Jawa, untaian melati — gading, marun & emas.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "loveStory",
    "cerita",
    "hitungMundur",
    "acara",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "loveStory",
    "cerita",
    "hitungMundur",
    "acara",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  weddingPhotos: ["couple", "loveStory", "closing"],
  photoSlots: {
    closing: { aspect: 0.77, hint: "Foto berdua di layar kelir penutup (potret)." },
  },
  copy: {
    opening: {
      islami:
        "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami.",
      umum: "Dengan penuh sukacita, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami.",
    },
    closing: {
      wedding:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada putra-putri kami.",
    },
    gift: {
      wedding:
        "Tanpa mengurangi rasa hormat, apabila Bapak/Ibu/Saudara/i hendak memberikan tanda kasih untuk kami, dapat melalui fitur berikut:",
    },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #5a222a 0%, #1a0b0d 100%)",
    foreground: "#fdf8ee",
  },
  defaultMusic: {
    url: "/placeholders/music/tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
  },
} as const satisfies ThemeManifest;
