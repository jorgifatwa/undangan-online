import type { ThemeManifest } from "../types";
import { TIRAI_VARIANTS } from "./tokens";

/**
 * Tirai Beludru — adaptasi desain "Undangan Jorgi Estetik" milik pemilik.
 * Section `salam` menyatu di profil, `rsvp` menyatu di ucapan, dan tombol
 * peta ada di section acara (sesuai desain asli) — jadi ketiganya tidak
 * tercantum. Love story & dress code memakai section
 * default yang di-styling tema.
 */
export const manifest = {
  id: "tirai-beludru",
  name: "Tirai Beludru",
  description:
    "Panggung teater: tirai beludru zamrud, amplop bersegel lilin yang terbuka, kartu renda, dan bunga kering.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING"],
  price: 50_000,
  variants: TIRAI_VARIANTS,
  // pilihan ilustrasi bangunan di section acara (gedung kota / rumah)
  editorFields: ["venueArt"],
  // pemutar musik ada di kartu ayat
  editorFocus: { musik: "ayat" },
  sections: [
    "cover",
    "ayat",
    "profil",
    "loveStory",
    "acara",
    "hitungMundur",
    "dressCode",
    "amplop",
    "ucapan",
    "galeri",
    "penutup",
  ],
  // Urutan bawaan tema: love story (latar beludru marun seperti foto mempelai)
  // tepat sebelum ucapan; hitung mundur tepat setelah acara (menyatu).
  sectionOrder: [
    "cover",
    "ayat",
    "salam",
    "profil",
    "acara",
    "hitungMundur",
    "maps",
    "dressCode",
    "amplop",
    "rsvp",
    "loveStory",
    "ucapan",
    "galeri",
    "penutup",
  ],
  // Kartu ayat = tujuan transisi amplop di cover → selalu section pertama.
  lockedSections: ["ayat"],
  // cover amplop & penutup kartu marun tanpa foto; foto hanya mempelai & galeri
  weddingPhotos: ["couple", "loveStory"],
  copy: {
    opening: {
      islami:
        "Dengan memohon rahmat & ridho Allah SWT,\nkami mengundang bapak/ibu/saudara/i\nuntuk hadir pada pernikahan:",
      umum: "Dengan penuh sukacita,\nkami mengundang bapak/ibu/saudara/i\nuntuk hadir pada pernikahan:",
    },
    closing: {
      wedding:
        "Menjadi sebuah kebahagiaan\nbagi kami apabila Bapak/Ibu/Saudara/i\nberkenan hadir dalam hari bahagia kami.\nTerimakasih atas segala ucapan, doa, dan\nperhatian yang diberikan.",
    },
    gift: {
      wedding:
        "Doa restu dan kehadiran Anda merupakan\nkarunia yang sangat berarti bagi kami.\n\nNamun, jika memberi adalah ungkapan tanda kasih,\nAnda dapat memberi melalui dibawah ini.",
    },
  },
  thumbnail: {
    background: "radial-gradient(ellipse at 50% 40%, #2f6347 0%, #123524 45%, #05130c 100%)",
    foreground: "#faf3ed",
  },
  defaultMusic: {
    url: "/placeholders/music/tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
  },
} as const satisfies ThemeManifest;
