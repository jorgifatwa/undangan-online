import type { WishItem } from "../runtime/context";
import type { SupportedEvent } from "@/lib/event-types";
import { getQuotePreset } from "@/lib/quotes";
import { birthdayDataSchema, type BirthdayInput } from "@/schemas/birthday";
import type { AnyInvitationData } from "@/schemas/sections";
import { weddingDataSchema, type WeddingInput } from "@/schemas/wedding";

/**
 * Data contoh untuk halaman preview tema. Semua nama FIKTIF; foto dari
 * public/placeholders (lihat CREDITS.md). Tanggal dibuat relatif terhadap
 * hari ini supaya hitung mundur selalu berjalan.
 */

const P = "/placeholders/foto";

function presetQuote(id: string) {
  const q = getQuotePreset(id);
  return q && { arabic: q.arabic, translation: q.translation, source: q.source };
}

function futureDate(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().slice(0, 10);
}

const weddingInput: WeddingInput = {
  bride: {
    fullName: "Sekar Ayu Larasati",
    nickname: "Sekar",
    title: "S.Ds.",
    childOrder: "Putri pertama",
    father: { name: "Hendra Wiratama" },
    mother: { name: "Ratna Kusumawati" },
    photo: { url: `${P}/wedding-bride.webp`, alt: "Mempelai wanita", focusY: 30 },
    instagram: "sekar.ayu",
  },
  groom: {
    fullName: "Raka Aditya Pradipta",
    nickname: "Raka",
    title: "S.T.",
    childOrder: "Putra kedua",
    father: { name: "Bambang Sutrisno", deceased: true },
    mother: { name: "Sri Wahyuni" },
    photo: { url: `${P}/wedding-groom.webp`, alt: "Mempelai pria", focusY: 25 },
    instagram: "raka.pradipta",
  },
  order: "bride-first",
  events: [
    {
      id: "akad",
      name: "Akad Nikah",
      date: futureDate(40),
      startTime: "08:00",
      endTime: "10:00",
      timezone: "WIB",
      venueName: "Masjid Raya Al-Ikhlas",
      address: "Jl. Merdeka No. 12, Kel. Sukajadi,\nKota Bandung, Jawa Barat 40162",
      mapsUrl: "https://maps.google.com/?q=Masjid+Raya+Bandung",
    },
    {
      id: "resepsi",
      name: "Resepsi",
      date: futureDate(40),
      startTime: "11:00",
      untilFinished: true,
      timezone: "WIB",
      venueName: "Gedung Serbaguna Lantai 3",
      address: "Jl. Asia Afrika No. 81, Braga,\nKota Bandung, Jawa Barat 40111",
      mapsUrl: "https://maps.google.com/?q=Gedung+Merdeka+Bandung",
    },
  ],
  greeting: { style: "islami" },
  quote: {
    arabic:
      "وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗ اِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ",
    translation:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.",
    source: "QS. Ar-Rum: 21",
  },
  loveStory: [
    {
      date: "2019",
      title: "Pertama Bertemu",
      text: "Kami bertemu di sebuah acara kampus dan mulai berteman sejak saat itu.",
    },
    {
      date: "2023",
      title: "Lamaran",
      text: "Dengan restu kedua keluarga, Raka melamar Sekar di hari yang sederhana namun hangat.",
    },
    {
      date: "2026",
      title: "Hari Bahagia",
      text: "Kami memutuskan untuk melangkah bersama ke jenjang pernikahan.",
    },
  ],
  // ukuran asli tiap foto dicantumkan agar tema bisa memilih sesuai kotak
  gallery: (
    [
      [800, 1200],
      [800, 1200],
      [800, 1200],
      [1024, 1024],
      [864, 1151],
      [541, 686],
      [624, 686],
      [737, 614],
    ] as const
  ).map(([width, height], i) => ({
    url: `${P}/wedding-g${i + 1}.webp`,
    alt: `Galeri ${i + 1}`,
    width,
    height,
  })),
  photos: {
    cover: { url: `${P}/wedding-cover.webp`, alt: "Foto pasangan", focusY: 35 },
    strip: (
      [
        [1024, 1024],
        [800, 1200],
        [864, 1151],
      ] as const
    ).map(([width, height], i) => ({ url: `${P}/wedding-strip${i + 1}.webp`, width, height })),
    closing: { url: `${P}/wedding-penutup.webp`, alt: "Foto penutup" },
  },
  gift: {
    accounts: [
      { bank: "BCA", number: "1234567890", holder: "Sekar Ayu Larasati" },
      { bank: "Mandiri", number: "9876543210123", holder: "Raka Aditya Pradipta" },
    ],
    physical: {
      recipient: "Sekar Ayu Larasati",
      address: "Jl. Cempaka No. 7, Kel. Lebakgede,\nKota Bandung, Jawa Barat 40132",
    },
    confirmContacts: [
      { name: "Sekar", phone: "081200000001" },
      { name: "Raka", phone: "081200000002" },
    ],
  },
  dressCode: {
    text: "Mohon mengenakan busana formal dengan nuansa warna berikut.",
    colors: ["#1f3b2c", "#6b1d2a", "#e9dcc6"],
  },
  signature: {
    text: "Kami yang berbahagia",
    families: [
      "Keluarga Bapak Hendra Wiratama & Ibu Ratna Kusumawati",
      "Keluarga Bapak Alm. Bambang Sutrisno & Ibu Sri Wahyuni",
    ],
  },
};

const birthdayInput: BirthdayInput = {
  celebrant: {
    name: "Kirana Putri Maharani",
    nickname: "Kirana",
    age: 17,
    photo: {
      url: `${P}/ultah-celebrant.webp`,
      alt: "Kirana",
      focusY: 20,
      width: 349,
      height: 612,
    },
    // foto tanpa latar (efek stiker) untuk tema yang mendukung, mis. Pita Krayon
    childPhoto: {
      url: `${P}/ultah-child-cutout.webp`,
      alt: "Kirana",
      width: 259,
      height: 552,
      alpha: true,
    },
    father: { name: "Dimas Prakoso" },
    mother: { name: "Lestari Ayuningtyas" },
  },
  partyTheme: "Pink Party",
  events: [
    {
      id: "pesta",
      name: "Pesta Ulang Tahun",
      date: futureDate(21),
      startTime: "16:00",
      endTime: "19:00",
      timezone: "WIB",
      venueName: "Kafe Taman Ceria",
      address: "Jl. Kenanga No. 21, Kemang,\nJakarta Selatan 12730",
      mapsUrl: "https://maps.google.com/?q=Kemang+Jakarta",
    },
  ],
  greeting: { style: "umum" },
  gallery: [1, 2, 3, 4, 5].map((n) => ({ url: `${P}/ultah-g${n}.webp`, alt: `Galeri ${n}` })),
  dressCode: {
    text: "Pakai baju bernuansa pink atau ungu ya!",
    colors: ["#ff6fae", "#b57bff", "#ffd166"],
  },
  wishlist: [
    { name: "Buku sketsa & pensil warna", note: "Ukuran A4" },
    { name: "Tanaman hias kecil" },
    { name: "Boneka kucing", note: "Warna abu-abu" },
  ],
  gift: {
    accounts: [{ bank: "BCA", number: "5550001112", holder: "Lestari Ayuningtyas" }],
    confirmContacts: [],
  },
  // foto kartu pemutar musik — hanya tema yang mendukung (mis. Pita Krayon)
  musicPhoto: { url: `${P}/ultah-g1.webp`, alt: "Foto musik" },
  // strip foto hitung mundur — hanya tema yang mendukung (mis. Pita Krayon)
  stripPhotos: [1, 3, 4].map((n) => ({ url: `${P}/ultah-g${n}.webp`, alt: `Strip ${n}` })),
  // section "cerita" — hanya tema yang mendukung (tema lain tidak menampilkannya)
  story: {
    text: "Tujuh belas rasanya masih nggak nyata. Tumbuh besar itu kayak naik roller coaster — seru, deg-degan, kadang bikin capek juga. Ada saat-saat aku bingung dan nggak yakin sama apa pun, tapi selalu ada orang-orang yang menemani.\n\nSalah satu hal paling berharga di masa remajaku adalah punya teman-teman yang bikin hidup terasa lebih ringan. Makasih sudah jadi bagian dari kenangan terbaikku, sudah mendengarkan cerita random-ku, dan tetap ada di hari-hari burukku.\n\nMakasih sudah tumbuh bareng aku. Makasih sudah jadi bagian dari ceritaku. 🤍",
  },
};

export const DUMMY_WEDDING: AnyInvitationData = {
  eventType: "WEDDING",
  data: weddingDataSchema.parse(weddingInput),
};

export const DUMMY_BIRTHDAY: AnyInvitationData = {
  eventType: "BIRTHDAY",
  data: birthdayDataSchema.parse(birthdayInput),
};

/**
 * Acara anak islami (aqiqah & khitanan). Belum ada foto contoh bayi/anak →
 * tanpa foto; tema wajib tetap rapi tanpa foto.
 */
const childIslamicBase = {
  greeting: { style: "islami" as const },
  quote: {
    arabic: "كُلُّ غُلَامٍ رَهِينَةٌ بِعَقِيقَتِهِ تُذْبَحُ عَنْهُ يَوْمَ سَابِعِهِ وَيُحْلَقُ وَيُسَمَّى",
    translation:
      "Setiap anak tergadai dengan aqiqahnya; disembelihkan (hewan) untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama.",
    source: "HR. Abu Dawud no. 2838",
  },
  gift: {
    accounts: [{ bank: "BSI", number: "7123456789", holder: "Rahmat Hidayat" }],
    confirmContacts: [],
  },
};

export const DUMMY_AQIQAH: AnyInvitationData = {
  eventType: "AQIQAH",
  data: birthdayDataSchema.parse({
    ...childIslamicBase,
    celebrant: {
      name: "Muhammad Alfatih Hidayat",
      nickname: "Alfatih",
      gender: "L",
      birthDate: futureDate(-10),
      father: { name: "Rahmat Hidayat" },
      mother: { name: "Siti Aisyah" },
    },
    events: [
      {
        id: "walimah",
        name: "Tasyakuran Aqiqah",
        date: futureDate(14),
        startTime: "09:00",
        endTime: "12:00",
        timezone: "WIB",
        venueName: "Kediaman Keluarga Bapak Rahmat",
        address: "Jl. Melati No. 12, Cibeunying,\nBandung 40122",
        mapsUrl: "https://maps.google.com/?q=Cibeunying+Bandung",
      },
    ],
  }),
};

export const DUMMY_KHITANAN: AnyInvitationData = {
  eventType: "KHITANAN",
  data: birthdayDataSchema.parse({
    ...childIslamicBase,
    quote: {
      arabic: "الْفِطْرَةُ خَمْسٌ: الْخِتَانُ، وَالِاسْتِحْدَادُ، وَقَصُّ الشَّارِبِ، وَتَقْلِيمُ الْأَظْفَارِ، وَنَتْفُ الْآبَاطِ",
      translation:
        "Fitrah itu ada lima: khitan, mencukur bulu kemaluan, memendekkan kumis, memotong kuku, dan mencabut bulu ketiak.",
      source: "HR. Bukhari no. 5891 & Muslim no. 257",
    },
    celebrant: {
      name: "Ahmad Rafka Pratama",
      nickname: "Rafka",
      age: 8,
      gender: "L",
      father: { name: "Budi Pratama" },
      mother: { name: "Dewi Kartika" },
    },
    events: [
      {
        id: "walimah",
        name: "Walimatul Khitan",
        date: futureDate(21),
        startTime: "10:00",
        endTime: "14:00",
        timezone: "WIB",
        venueName: "Gedung Serbaguna Al-Ikhlas",
        address: "Jl. Pahlawan No. 45, Sukajadi,\nBandung 40162",
        mapsUrl: "https://maps.google.com/?q=Sukajadi+Bandung",
      },
    ],
  }),
};

/** Lamaran: pasangan & foto contoh pernikahan, satu acara lamaran, tanpa love story. */
export const DUMMY_LAMARAN: AnyInvitationData = {
  eventType: "LAMARAN",
  data: weddingDataSchema.parse({
    ...weddingInput,
    loveStory: [],
    quote: presetQuote("an-nur-32"),
    events: [
      {
        id: "lamaran",
        name: "Acara Lamaran",
        date: futureDate(30),
        startTime: "10:00",
        endTime: "13:00",
        timezone: "WIB",
        venueName: "Kediaman Keluarga Bapak Hendra",
        address: "Jl. Cendana No. 8, Coblong,\nKota Bandung, Jawa Barat 40132",
        mapsUrl: "https://maps.google.com/?q=Coblong+Bandung",
      },
    ],
  }),
};

/** Syukuran rumah baru: tuan rumah keluarga, tanpa foto (tema wajib rapi tanpa foto). */
export const DUMMY_SYUKURAN: AnyInvitationData = {
  eventType: "SYUKURAN",
  data: birthdayDataSchema.parse({
    greeting: { style: "islami" },
    occasion: "rumahBaru",
    quote: presetQuote("syukur-al-muminun-29"),
    celebrant: { name: "Keluarga Bapak Ahmad Fauzi", nickname: "Keluarga Ahmad Fauzi" },
    events: [
      {
        id: "syukuran",
        name: "Syukuran Rumah Baru",
        date: futureDate(10),
        startTime: "16:00",
        endTime: "18:00",
        timezone: "WIB",
        venueName: "Kediaman Keluarga Bapak Ahmad Fauzi",
        address: "Perum Griya Asri Blok C2 No. 7, Cimahi,\nJawa Barat 40521",
        mapsUrl: "https://maps.google.com/?q=Cimahi",
      },
    ],
    gift: {
      accounts: [{ bank: "BSI", number: "7198765432", holder: "Ahmad Fauzi" }],
      confirmContacts: [],
    },
  }),
};

/** Reuni sekolah: penyelenggara angkatan, kontak panitia, amplop mode iuran, tanpa foto. */
export const DUMMY_REUNI: AnyInvitationData = {
  eventType: "REUNI",
  data: birthdayDataSchema.parse({
    greeting: { style: "umum" },
    occasion: "sekolah",
    quote: presetQuote("reuni-umum"),
    celebrant: {
      name: "Alumni SMAN 3 Bandung Angkatan 2010",
      nickname: "Angkatan 2010",
    },
    organizers: [
      { name: "Dimas (Ketua Panitia)", phone: "081234567890" },
      { name: "Rani (Bendahara)", phone: "081298765432" },
    ],
    story: {
      text: "Lima belas tahun sudah sejak kita melepas seragam putih abu-abu. Saatnya kembali berkumpul, mengenang masa-masa di kelas, kantin, dan lapangan upacara.",
    },
    events: [
      {
        id: "reuni",
        name: "Reuni Akbar",
        date: futureDate(14),
        startTime: "09:00",
        endTime: "14:00",
        timezone: "WIB",
        venueName: "Aula SMAN 3 Bandung",
        address: "Jl. Belitung No. 8, Merdeka,\nKota Bandung, Jawa Barat 40113",
        mapsUrl: "https://maps.google.com/?q=SMAN+3+Bandung",
      },
    ],
    dressCode: { text: "Kaos angkatan / atasan putih", colors: ["#ffffff", "#1f3a5f"] },
    gift: {
      mode: "fee",
      accounts: [{ bank: "BCA", number: "1234567890", holder: "Rani Puspita" }],
      confirmContacts: [{ name: "Rani (Bendahara)", phone: "081298765432" }],
    },
  }),
};

/** Halal bihalal komunitas: salam islami, kontak panitia, tanpa foto. */
export const DUMMY_KOMUNITAS: AnyInvitationData = {
  eventType: "KOMUNITAS",
  data: birthdayDataSchema.parse({
    greeting: { style: "islami" },
    occasion: "halalBihalal",
    quote: presetQuote("komunitas-ali-imran-134"),
    celebrant: { name: "Komunitas Sepeda Bandung", nickname: "Gowes Bandung" },
    organizers: [{ name: "Fajar (Koordinator)", phone: "081311112222" }],
    events: [
      {
        id: "komunitas",
        name: "Halal Bihalal",
        date: futureDate(12),
        startTime: "08:00",
        endTime: "11:00",
        timezone: "WIB",
        venueName: "Taman Lalu Lintas Ade Irma Suryani",
        address: "Jl. Belitung No. 1, Citarum,\nKota Bandung, Jawa Barat 40115",
        mapsUrl: "https://maps.google.com/?q=Taman+Lalu+Lintas+Bandung",
      },
    ],
    gift: {
      accounts: [{ bank: "BSI", number: "7123456789", holder: "Fajar Nugraha" }],
      confirmContacts: [],
    },
  }),
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

export const DUMMY_WISHES: Record<SupportedEvent, WishItem[]> = {
  WEDDING: [
    {
      name: "Budi Santoso",
      message: "Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.",
      createdAt: hoursAgo(3),
      attendance: "HADIR",
    },
    {
      name: "Dewi Lestari",
      message:
        "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair. Bahagia selalu!",
      createdAt: hoursAgo(20),
      attendance: "HADIR",
    },
    {
      name: "Andi & Keluarga",
      message: "Mohon maaf belum bisa hadir. Doa terbaik untuk kalian berdua.",
      createdAt: hoursAgo(50),
      attendance: "TIDAK_HADIR",
    },
  ],
  LAMARAN: [
    {
      name: "Keluarga Bapak Yusuf",
      message: "Barakallah, semoga dilancarkan sampai hari pernikahan nanti 🤲",
      createdAt: hoursAgo(3),
      attendance: "HADIR",
    },
    {
      name: "Laras",
      message: "Selamat Sekar & Raka! Ikut bahagia, semoga dimudahkan semuanya.",
      createdAt: hoursAgo(22),
    },
  ],
  SYUKURAN: [
    {
      name: "Keluarga Pak Darmawan",
      message: "Selamat atas rumah barunya, semoga penuh berkah dan menjadi tempat yang sakinah.",
      createdAt: hoursAgo(5),
      attendance: "HADIR",
    },
    {
      name: "Bu Ningsih",
      message: "Barakallah, semoga betah dan selalu diberi kesehatan sekeluarga.",
      createdAt: hoursAgo(31),
    },
  ],
  REUNI: [
    {
      name: "Yoga XII IPA 2",
      message: "Akhirnya reuni juga! Kangen banget sama kalian, sampai ketemu di aula 🙌",
      createdAt: hoursAgo(4),
      attendance: "HADIR",
    },
    {
      name: "Sinta",
      message: "Masih di luar kota, semoga lancar acaranya. Titip salam buat semua!",
      createdAt: hoursAgo(27),
      attendance: "TIDAK_HADIR",
    },
  ],
  KOMUNITAS: [
    {
      name: "Om Deni",
      message: "Minal aidin wal faizin, mohon maaf lahir dan batin. Siap gowes bareng! 🚲",
      createdAt: hoursAgo(6),
      attendance: "HADIR",
    },
    {
      name: "Teh Wulan",
      message: "Mantap, ditunggu acaranya. Semoga makin kompak!",
      createdAt: hoursAgo(33),
    },
  ],
  BIRTHDAY: [
    {
      name: "Tante Rina",
      message: "Selamat ulang tahun Kirana! Semoga makin pintar dan sehat selalu 🎉",
      createdAt: hoursAgo(5),
    },
    { name: "Nadya", message: "HBD bestie!! Sampai ketemu di pesta 💖", createdAt: hoursAgo(26) },
  ],
  AQIQAH: [
    {
      name: "Keluarga Bapak Hasan",
      message: "Barakallahu fii mauhubi laka. Semoga Alfatih tumbuh menjadi anak yang saleh 🤲",
      createdAt: hoursAgo(4),
      attendance: "HADIR",
    },
    {
      name: "Ummu Salma",
      message: "Selamat atas kelahiran putranya, semoga menjadi penyejuk hati orang tua.",
      createdAt: hoursAgo(30),
    },
  ],
  KHITANAN: [
    {
      name: "Om Arif & Tante Wulan",
      message: "Selamat Rafka sudah dikhitan! Semoga jadi anak saleh dan berbakti 💪",
      createdAt: hoursAgo(6),
      attendance: "HADIR",
    },
    {
      name: "Keluarga Pak RT",
      message: "Selamat ya, semoga lekas pulih dan sehat selalu.",
      createdAt: hoursAgo(28),
    },
  ],
};

export function dummyFor(
  eventType: SupportedEvent,
  music?: { url: string; title: string; artist: string },
): AnyInvitationData {
  const base = (
    {
      WEDDING: DUMMY_WEDDING,
      LAMARAN: DUMMY_LAMARAN,
      BIRTHDAY: DUMMY_BIRTHDAY,
      AQIQAH: DUMMY_AQIQAH,
      KHITANAN: DUMMY_KHITANAN,
      SYUKURAN: DUMMY_SYUKURAN,
      REUNI: DUMMY_REUNI,
      KOMUNITAS: DUMMY_KOMUNITAS,
    } satisfies Record<SupportedEvent, AnyInvitationData>
  )[eventType];
  if (!music) return base;
  return {
    ...base,
    data: { ...base.data, music: { tracks: [music], autoplay: true } },
  } as AnyInvitationData;
}
