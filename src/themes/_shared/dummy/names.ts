import type { WishItem } from "../runtime/context";
import type { BirthdayData } from "@/schemas/birthday";
import type { AnyInvitationData } from "@/schemas/sections";

/**
 * Nama pasangan contoh per tema (preview & demo saja, data pelanggan tidak
 * tersentuh). Semua nama FIKTIF, dipilih agar serasi dengan nuansa tema.
 * Tema yang tidak tercantum memakai nama bawaan "Sekar & Raka".
 */
type Person = { full: string; nick: string; ig: string; father: string; mother: string };
type SampleCouple = { bride: Person; groom: Person };

const SAMPLE_COUPLES: Record<string, SampleCouple> = {
  "gapura-senja": {
    bride: p("Anindya Paramitha", "Anindya", "anindya.paramitha", "Wahyu Hidayat", "Dewi Kartika"),
    groom: p("Bima Satria Nugraha", "Bima", "bima.satria", "Agus Santoso", "Yuliana Sari"),
  },
  "kayon-jawi": {
    bride: p("Larasati Wulandari", "Larasati", "larasati.wulan", "Suryo Hadikusumo", "Sri Rahayu"),
    groom: p(
      "Bagus Prasetyo Wicaksono",
      "Bagus",
      "bagus.prasetyo",
      "Joko Susilo",
      "Endang Lestari",
    ),
  },
  "kertas-kopi": {
    bride: p("Nayla Azzahra", "Nayla", "nayla.azzahra", "Iwan Setiawan", "Rina Marlina"),
    groom: p("Fikri Ramadhan", "Fikri", "fikri.ramadhan", "Asep Saepudin", "Neneng Hasanah"),
  },
  "kisah-piksel": {
    bride: p("Tiara Anggraini", "Tiara", "tiara.anggraini", "Rudi Hartono", "Lina Marlina"),
    groom: p("Dio Pratama", "Dio", "dio.pratama", "Eko Purnomo", "Wati Susanti"),
  },
  "kliping-merah": {
    bride: p("Citra Lestari", "Citra", "citra.lestari", "Dedi Kurniawan", "Maya Sari"),
    groom: p("Gilang Mahendra", "Gilang", "gilang.mahendra", "Hadi Purnama", "Tuti Alawiyah"),
  },
  "klise-hitam": {
    bride: p("Alya Safira", "Alya", "alya.safira", "Fauzan Hakim", "Nurul Aini"),
    groom: p("Reza Firmansyah", "Reza", "reza.firmansyah", "Yudi Firmansyah", "Lilis Suryani"),
  },
  lili: {
    bride: p("Aurelia Putri", "Aurel", "aurelia.putri", "Robert Santoso", "Maria Lestari"),
    groom: p("Nathan Wijaya", "Nathan", "nathan.wijaya", "Hendrik Wijaya", "Linda Kurnia"),
  },
  "nampan-sangjit": {
    bride: p("Mei Lin Tanoto", "Mei Lin", "meilin.tanoto", "Budi Tanoto", "Lie Siu Lan"),
    groom: p("Hendra Gunawan", "Hendra", "hendra.gunawan", "Wijaya Gunawan", "Tan Mei Hwa"),
  },
  "ranting-teduh": {
    bride: p("Dinda Maharani", "Dinda", "dinda.maharani", "Ridwan Saputra", "Euis Komariah"),
    groom: p("Arkan Maulana", "Arkan", "arkan.maulana", "Dadang Sunarya", "Imas Masitoh"),
  },
  "renda-rimba": {
    bride: p("Kinanti Puspita", "Kinan", "kinanti.puspita", "Arief Budiman", "Sinta Melati"),
    groom: p("Raditya Hutama", "Radit", "raditya.hutama", "Teguh Hutama", "Ani Rosdiana"),
  },
  "rona-cat-air": {
    bride: p("Salsabila Rahma", "Salsa", "salsabila.rahma", "Ahmad Syafii", "Siti Aminah"),
    groom: p("Fajar Nugroho", "Fajar", "fajar.nugroho", "Slamet Riyadi", "Sumarni"),
  },
  "suntiang-gadang": {
    bride: p("Puti Ranti Maharani", "Puti", "puti.ranti", "Syahrial Datuak Bandaro", "Nurhayati"),
    groom: p("Rajo Fadli Saputra", "Rajo", "rajo.fadli", "Zulkifli Malin Sutan", "Yusnidar"),
  },
  "surat-marun": {
    bride: p("Annisa Kamila", "Annisa", "annisa.kamila", "Hasan Basri", "Rohmah Hidayati"),
    groom: p("Haikal Akbar", "Haikal", "haikal.akbar", "Mulyadi", "Kartini"),
  },
  "tirai-beludru": {
    bride: p(
      "Clarissa Amanda",
      "Clarissa",
      "clarissa.amanda",
      "Stefanus Hartanto",
      "Grace Natalia",
    ),
    groom: p("Daniel Hartono", "Daniel", "daniel.hartono", "Yohanes Hartono", "Monica Sari"),
  },
  "untai-kelopak": {
    bride: p("Kayla Putri Ramadhani", "Kayla", "kayla.ramadhani", "Irwan Setiadi", "Nur Aini"),
    groom: p("Rendra Aditama", "Rendra", "rendra.aditama", "Agus Wibisono", "Yuliani"),
  },
};

function p(full: string, nick: string, ig: string, father: string, mother: string): Person {
  return { full, nick, ig, father, mother };
}

/** Nama asli data contoh (dummy/index.ts) → kunci pengganti, urut dari yang terpanjang. */
const SOURCE: [RegExp, (c: SampleCouple) => string][] = [
  [/Sekar Ayu Larasati/g, (c) => c.bride.full],
  [/Raka Aditya Pradipta/g, (c) => c.groom.full],
  [/Hendra Wiratama/g, (c) => c.bride.father],
  [/Ratna Kusumawati/g, (c) => c.bride.mother],
  [/Bambang Sutrisno/g, (c) => c.groom.father],
  [/Sri Wahyuni/g, (c) => c.groom.mother],
  [/Bapak Hendra\b/g, (c) => `Bapak ${c.bride.father.split(" ")[0]}`],
  [/sekar\.ayu/g, (c) => c.bride.ig],
  [/raka\.pradipta/g, (c) => c.groom.ig],
  [/\bSekar\b/g, (c) => c.bride.nick],
  [/\bRaka\b/g, (c) => c.groom.nick],
];

/**
 * Ganti nama contoh dalam dua tahap (penanda dulu, lalu nama baru) supaya
 * nama baru yang kebetulan sama dengan nama asli (mis. "Hendra") tidak
 * ikut terganti lagi.
 */
function swap<T>(value: T, couple: SampleCouple): T {
  let json = JSON.stringify(value);
  SOURCE.forEach(([re], i) => {
    json = json.replace(re, `\u0000${i}\u0000`);
  });
  json = json.replace(/\u0000(\d+)\u0000/g, (_, i: string) =>
    JSON.stringify(SOURCE[Number(i)][1](couple)).slice(1, -1),
  );
  return JSON.parse(json) as T;
}

/**
 * Tema yang punya foto pasangan contoh sendiri di public/placeholders/tema/<id>/
 * (busana & suasana serasi dengan tema; dibuat dengan AI, lihat ASSET-AUDIT.md).
 * Nama berkas & ukurannya sama dengan foto bawaan (wedding-*.webp tanpa awalan),
 * jadi cukup ganti folder URL-nya. Tema lain memakai foto bawaan.
 */
const THEMES_WITH_PHOTOS = new Set<string>([
  "suntiang-gadang",
  "nampan-sangjit",
  "kayon-jawi",
  "klise-hitam",
  "kliping-merah",
  "kertas-kopi",
  "tirai-beludru",
  "lili",
  "renda-rimba",
  "surat-marun",
  "gapura-senja",
  "rona-cat-air",
  "ranting-teduh",
  "kisah-piksel",
  "untai-kelopak",
]);

function withSamplePhotos<T>(value: T, themeId: string): T {
  if (!THEMES_WITH_PHOTOS.has(themeId)) return value;
  const json = JSON.stringify(value).replaceAll(
    "/placeholders/foto/wedding-",
    `/placeholders/tema/${themeId}/`,
  );
  return JSON.parse(json) as T;
}

export function sampleCoupleFor(themeId: string): SampleCouple | undefined {
  return SAMPLE_COUPLES[themeId];
}

/** Ukuran asli galeri & strip khas tema (sama dengan foto bawaan wedding-g*, wedding-strip*). */
const GALLERY_SIZES = [
  [800, 1200],
  [800, 1200],
  [800, 1200],
  [1024, 1024],
  [864, 1151],
  [541, 686],
  [624, 686],
  [737, 614],
] as const;
const STRIP_SIZES = [
  [1024, 1024],
  [800, 1200],
  [864, 1151],
] as const;

/** Acara tuan rumah yang data contohnya tanpa foto → diisi foto khas tema (preview saja). */
const HOST_EVENTS = new Set(["SYUKURAN", "REUNI", "KOMUNITAS"]);

/**
 * Syukuran/reuni/komunitas: foto sampul, galeri, strip, kartu musik & penutup
 * memakai foto khas tema (kalau temanya punya). Hanya mengisi yang kosong.
 */
function withHostPhotos(inv: AnyInvitationData, themeId: string): AnyInvitationData {
  if (!THEMES_WITH_PHOTOS.has(themeId)) return inv;
  const dir = `/placeholders/tema/${themeId}`;
  const d = inv.data as BirthdayData;
  return {
    ...inv,
    data: {
      ...d,
      celebrant: {
        ...d.celebrant,
        photo: d.celebrant.photo ?? {
          url: `${dir}/cover.webp`,
          alt: d.celebrant.nickname ?? d.celebrant.name,
          focusY: 30,
          width: 800,
          height: 1200,
        },
      },
      gallery: d.gallery.length
        ? d.gallery
        : GALLERY_SIZES.map(([width, height], i) => ({
            url: `${dir}/g${i + 1}.webp`,
            alt: `Galeri ${i + 1}`,
            width,
            height,
          })),
      stripPhotos: d.stripPhotos.length
        ? d.stripPhotos
        : STRIP_SIZES.map(([width, height], i) => ({
            url: `${dir}/strip${i + 1}.webp`,
            alt: `Strip ${i + 1}`,
            width,
            height,
          })),
      musicPhoto: d.musicPhoto ?? { url: `${dir}/strip1.webp`, alt: "Foto musik" },
      closingPhoto: d.closingPhoto ?? { url: `${dir}/penutup.webp`, alt: "Foto penutup" },
    },
  } as AnyInvitationData;
}

/**
 * Data contoh khas tema: acara pasangan → nama (dan foto, bila ada) pasangan
 * khas tema; syukuran/reuni/komunitas → foto khas tema.
 */
export function withSampleCouple(inv: AnyInvitationData, themeId: string): AnyInvitationData {
  if (HOST_EVENTS.has(inv.eventType)) return withHostPhotos(inv, themeId);
  if (inv.eventType !== "WEDDING" && inv.eventType !== "LAMARAN") return inv;
  const couple = SAMPLE_COUPLES[themeId];
  // Tema tanpa nama khas tetap memakai Sekar & Raka, tapi fotonya bisa khas.
  return withSamplePhotos(couple ? swap(inv, couple) : inv, themeId);
}

/** Ucapan contoh dengan nama pasangan khas tema. */
export function wishesWithSampleCouple(wishes: WishItem[], themeId: string): WishItem[] {
  const couple = SAMPLE_COUPLES[themeId];
  return couple ? swap(wishes, couple) : wishes;
}
