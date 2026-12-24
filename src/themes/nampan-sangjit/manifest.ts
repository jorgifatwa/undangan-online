import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Nampan Sangjit — pernikahan Tionghoa-Peranakan: tamu menitik mata barongsai
 * dengan kuas, barongsai bangun dan menurunkan gulungan merah 囍 bernama
 * pasangan, lalu isi undangan dibuka sebagai nampan seserahan sangjit satu per
 * satu (tutup nampan bergeser, kertas gunting berputar di antara nampan).
 * Mengikuti desain referensi janiva.id/barongsai-merah (aset ilustrasi asli
 * dipakai atas hak milik pemilik — lihat ASSET-AUDIT.md); data pasangan demo
 * referensi (foto, nama, alamat, rekening, ucapan) TIDAK dipakai.
 */
const CLOSING =
  "Terima kasih sudah membuka nampan ini satu per satu. Kehadiran dan doa baikmu sangat berarti bagi kami.";
const CLOSING_GROUP =
  "Terima kasih sudah membuka nampan ini satu per satu. Kehadiranmu yang membuat pertemuan ini lengkap.";
const ANGPAU =
  "Doa dan kehadiran Bapak/Ibu/Saudara/i sudah sangat berarti bagi kami. Jika berkenan mengirim tanda kasih, angpau dapat dititipkan melalui rekening berikut.";

export const manifest = {
  id: "nampan-sangjit",
  name: "Nampan Sangjit",
  description:
    "Tionghoa-Peranakan: titik mata barongsai, gulungan merah 囍, isi undangan dibuka seperti nampan seserahan — merah pernis, giok & emas.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "salam",
    "profil",
    "loveStory",
    "cerita",
    "hitungMundur",
    "acara",
    "galeri",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  sectionOrder: [
    "cover",
    "salam",
    "profil",
    "loveStory",
    "cerita",
    "hitungMundur",
    "acara",
    "galeri",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  // pembuka barongsai + gulungan nama ada di section salam → selalu tepat setelah cover
  lockedSections: ["salam"],
  weddingPhotos: ["couple"],
  copy: {
    opening: {
      lamaran:
        "Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyaksikan lamaran {pasangan}, saat dua keluarga bertemu membawa nampan seserahan.",
      wedding:
        "Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan merayakan pernikahan {pasangan} bersama kami.",
    },
    closing: {
      wedding: CLOSING,
      lamaran: CLOSING,
      reuni: CLOSING_GROUP,
      komunitas: CLOSING_GROUP,
    },
    gift: { wedding: ANGPAU, lamaran: ANGPAU },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #a5152a 0%, #2a0f12 100%)",
    foreground: "#ecd09a",
  },
  defaultMusic: {
    url: "/placeholders/music/tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
  },
} as const satisfies ThemeManifest;
