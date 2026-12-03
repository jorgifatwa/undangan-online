import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Kayon Jawi — kraton Jawa: panggung wayang berbingkai gebyok berukir,
 * gunungan, tebu, untaian melati & kembar mayang, label berbahasa Jawa
 * krama, nama dalam aksara Jawa, warna gading-marun-emas.
 * Terinspirasi suasana desain referensi (janiva.id/javanese); tata letak,
 * ornamen, dan teks disusun ulang — semua ornamen digambar sendiri
 * (src/themes/kayon-jawi/art/), tanpa file dari referensi.
 */
export const manifest = {
  id: "kayon-jawi",
  name: "Kayon Jawi",
  description:
    "Kraton Jawa: bingkai gebyok berukir, wayang & gunungan, nama beraksara Jawa, untaian melati — gading, marun & emas.",
  category: "elegan",
  eventTypes: ["WEDDING"],
  price: 99_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "salam",
    "ayat",
    "profil",
    "loveStory",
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
    "hitungMundur",
    "acara",
    "galeri",
    "amplop",
    "ucapan",
    "penutup",
  ],
  weddingPhotos: ["couple", "loveStory", "closing"],
  photoSlots: {
    closing: { aspect: 0.8, hint: "Foto berdua di bingkai gebyok penutup (potret)." },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #5a2e1c 0%, #241211 100%)",
    foreground: "#f7f0e3",
  },
  defaultMusic: {
    url: "/placeholders/music/tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
  },
} as const satisfies ThemeManifest;
