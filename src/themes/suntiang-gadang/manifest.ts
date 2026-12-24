import type { ThemeManifest } from "../types";
import { VARIANTS } from "./tokens";

/**
 * Suntiang Gadang — pernikahan adat Minangkabau ("pulang baralek"): kabut
 * tersibak dari puncak gunung ke lembah, rumah gadang di tengah sawah dengan
 * pita songket bermahkota suntiang, lalu Ngarai Sianok, pelaminan bertabir,
 * halaman rumah gadang dan danau senja. Mengikuti desain referensi
 * janiva.id/minangkabau-royal (aset ilustrasi asli dipakai atas hak milik
 * pemilik — lihat ASSET-AUDIT.md); data pasangan demo referensi (foto, nama,
 * alamat, rekening, ucapan) TIDAK dipakai.
 */
export const manifest = {
  id: "suntiang-gadang",
  name: "Suntiang Gadang",
  description:
    "Adat Minangkabau: kabut tersibak ke rumah gadang di tengah sawah, pita songket bermahkota suntiang, Ngarai Sianok & pelaminan — merah songket, emas & gading.",
  category: "elegan",
  tier: "premium",
  eventTypes: ["WEDDING", "LAMARAN", "REUNI", "KOMUNITAS"],
  price: 50_000,
  variants: VARIANTS,
  sections: [
    "cover",
    "salam",
    "profil",
    "cerita",
    "hitungMundur",
    "acara",
    "loveStory",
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
    "cerita",
    "hitungMundur",
    "acara",
    "loveStory",
    "galeri",
    "amplop",
    "rsvp",
    "ucapan",
    "penutup",
  ],
  // pemandangan rumah gadang (lanjutan cover) ada di section salam → selalu tepat setelah cover
  lockedSections: ["salam"],
  weddingPhotos: ["cover", "couple", "loveStory", "closing"],
  // sampul & penutup = bingkai lengkung songket 4:5
  photoSlots: {
    cover: { aspect: 4 / 5, hint: "Tampil dalam bingkai lengkung di sampul" },
    closing: { aspect: 4 / 5, hint: "Tampil dalam bingkai lengkung di penutup" },
  },
  copy: {
    opening: {
      reuni:
        "Sejauh apa pun merantau, kita pulang juga ke kampung halaman. Saatnya kembali berkumpul, melepas rindu, dan mengenang masa-masa yang pernah kita lalui bersama.",
      reuni_umum:
        "Sejauh apa pun merantau, kita pulang juga ke kampung halaman. Saatnya kembali berkumpul, melepas rindu, dan mengenang masa-masa yang pernah kita lalui bersama.",
      wedding:
        "Sejauh apa pun merantau, kami pulang juga ke kampung halaman. Dengan memohon rahmat dan ridha Allah SWT, kami pulang untuk melangsungkan pernikahan dan mengundangmu hadir.",
    },
    closing: {
      wedding:
        "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Sampai jumpa di hari baralek kami!",
    },
    gift: {
      wedding:
        "Doa restu kamu sudah jadi hadiah terindah. Tapi kalau ingin memberi tanda kasih, bisa lewat sini ya 🤍",
    },
  },
  thumbnail: {
    background: "linear-gradient(160deg, #9e1b22 0%, #1e1612 100%)",
    foreground: "#f1d98a",
  },
  defaultMusic: {
    url: "/placeholders/music/tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
  },
} as const satisfies ThemeManifest;
