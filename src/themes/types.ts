import type { ComponentType, CSSProperties, ReactNode } from "react";

import type { Entitlements } from "@/lib/pricing";
import type { SupportedEventType } from "@/schemas";
import type { AnyInvitationData, SectionId } from "@/schemas/sections";

import type { ThemeAssets } from "./_shared/assets";
import type { WishItem } from "./_shared/runtime/context";
import type { ThemeTier } from "./tiers";
import type { GuestbookStats } from "@/lib/guestbook/schema";

export type ThemeCategory = "elegan" | "modern" | "islami" | "adat" | "anak" | "ceria" | "klasik";

export const CATEGORY_LABELS: Record<ThemeCategory, string> = {
  elegan: "Elegan",
  modern: "Modern",
  islami: "Islami",
  adat: "Adat",
  anak: "Anak",
  ceria: "Ceria",
  klasik: "Klasik",
};

/**
 * Token warna tema. Semua memakai prefix --inv- agar tidak bentrok dengan
 * palet website (--primary, --background, dst.). Ornamen & section HANYA
 * membaca token ini, sehingga mengganti varian = mengganti nilai token.
 */
export type ThemeTokens = Record<`--inv-${string}`, string>;

/**
 * Satu teks bawaan per konteks. Kunci dicoba berurutan oleh themeCopy():
 * pernikahan → gaya salam ("islami" / "umum") lalu "wedding"; ulang tahun →
 * "birthday_en" (bahasa dekor Inggris) lalu "birthday". Token {pasangan}
 * diganti "Sekar dan Raka" (nama panggilan). Baris baru dipertahankan.
 */
export type ThemeCopyText = Partial<
  Record<
    | "islami"
    | "umum"
    | "wedding"
    | "birthday"
    | "birthday_en"
    | "aqiqah"
    | "khitanan"
    | "lamaran"
    | "lamaran_umum"
    | "syukuran"
    | "syukuran_umum"
    | "reuni"
    | "reuni_umum"
    | "komunitas"
    | "komunitas_umum"
    /** Pengantar amplop mode "Iuran / HTM" (reuni & komunitas). */
    | "iuran",
    string
  >
>;

export interface ColorVariant {
  id: string;
  name: string;
  /** 3 warna untuk bulatan contoh di pemilih varian. */
  swatch: readonly [string, string, string];
  tokens: ThemeTokens;
}

export interface ThemeManifest {
  id: string;
  name: string;
  description: string;
  category: ThemeCategory;
  /** Kelas produk (Basic/Premium/…): `price` wajib masuk rentangnya (tiers.ts). */
  tier: ThemeTier;
  eventTypes: readonly SupportedEventType[];
  /**
   * Harga tema dalam rupiah, sekali bayar PER UNDANGAN — SATU-SATUNYA sumber
   * harga (landing, /harga, kartu tema, editor, pesanan membaca dari sini).
   * Sudah termasuk semua fitur inti; draf dengan tema apa pun gratis diisi & dipratinjau.
   */
  price: number;
  /** 2–4 varian; yang pertama adalah default. */
  variants: readonly ColorVariant[];
  /** Section yang didukung tema; section lain tidak pernah dirender. */
  sections: readonly SectionId[];
  /**
   * Section yang DIKUNCI tema: selalu tepat setelah cover (urutan ini), tidak
   * bisa dipindah atau disembunyikan di editor, dan tetap tampil walau datanya
   * kosong. Contoh: kartu ayat Tirai Beludru (tujuan transisi amplop).
   */
  lockedSections?: readonly SectionId[];
  /**
   * Urutan bawaan khusus tema (opsional) — dipakai bila undangan belum punya
   * urutan sendiri. Tanpa ini: DEFAULT_SECTION_ORDER per jenis acara.
   */
  sectionOrder?: readonly SectionId[];
  /**
   * Tujuan gulir pratinjau editor per grup isian (bila berbeda dari bawaan),
   * mis. { musik: "ayat" } untuk tema yang pemutar musiknya ada di kartu ayat.
   */
  editorFocus?: Partial<Record<string, SectionId>>;
  /**
   * Isian editor khusus yang hanya tampil untuk tema ini:
   *  - "childPhoto": foto masa kecil (celebrant.childPhoto, efek stiker PNG)
   *  - "decorLanguage": pilihan bahasa teks dekoratif (decorLang en/id)
   *  - "musicPhoto": foto kartu pemutar musik (musicPhoto), terpisah dari foto lain
   *  - "countdownStrip": strip 3 foto di hitung mundur (stripPhotos), terpisah dari galeri
   *  - "photoDecor": hitam-putih, ilustrasi kue, topi pesta (posisi otomatis
   *    dari deteksi wajah di editor + atur manual), hapus latar otomatis
   *  - "venueArt": pilihan ilustrasi bangunan di section acara (venueArt kota/rumah)
   *  - "pixelAvatar": tokoh piksel pengantin wanita berhijab / rambut (pixelBride)
   */
  editorFields?: readonly (
    | "childPhoto"
    | "decorLanguage"
    | "photoDecor"
    | "countdownStrip"
    | "musicPhoto"
    | "venueArt"
    | "pixelAvatar"
  )[];
  /**
   * Foto pernikahan yang benar-benar ditampilkan tema; editor hanya menampilkan
   * isian ini (cover = foto sampul, strip = photo strip, closing = foto penutup,
   * couple = foto mempelai wanita & pria, loveStory = foto tiap cerita love
   * story). Tidak diisi = semuanya dipakai.
   */
  weddingPhotos?: readonly ("cover" | "strip" | "closing" | "couple" | "loveStory")[];
  /**
   * Penyesuaian kolom foto sampul/penutup di editor per tema: rasio potong
   * (lebar/tinggi, samakan dengan bingkai tema agar foto tidak ter-zoom) &
   * keterangan letak foto. Tidak diisi = bawaan (sampul 4:5, penutup 1:1).
   */
  photoSlots?: Partial<Record<"cover" | "closing", { aspect?: number; hint?: string }>>;
  /**
   * Teks bawaan pembuka, penutup & pengantar amplop (dipakai bila pengguna tidak menulis sendiri).
   * Dibaca tema DAN form editor (ditampilkan & jadi isi awal "Ubah teks"), jadi
   * cukup ditulis di sini. Kunci dipilih lewat themeCopy() (src/themes/copy.ts).
   * Tidak diisi = teks bawaan umum.
   */
  copy?: { opening?: ThemeCopyText; closing?: ThemeCopyText; gift?: ThemeCopyText };
  /** Thumbnail galeri tema: path gambar, atau gradien CSS sementara. */
  thumbnail: { image?: string; background: string; foreground: string };
  /** Musik bawaan tema bila user belum memilih lagu. */
  defaultMusic?: { url: string; title: string; artist: string };
}

/** Props yang diterima komponen tema (dari halaman undangan / preview). */
export interface ThemeProps {
  invitation: AnyInvitationData;
  variantId?: string;
  /** Hak pakai undangan; null = preview tema (tanpa batasan). */
  features: Entitlements | null;
  /** Nama tamu dari ?to= (sudah dibersihkan di server). */
  guestName: string | null;
  /**
   * Nama yang diisikan otomatis di formulir ucapan/RSVP. Bawaan = guestName;
   * null untuk link undangan grup (nama di sampul = nama grup, tiap tamu
   * mengetik namanya sendiri).
   */
  wishName?: string | null;
  /** Paksa mode ringan (?lite=1). */
  forceLite?: boolean;
  /** Mode preview: tidak menyimpan RSVP/ucapan, toolbar di luar tema. */
  preview?: boolean;
  /** Mulai dari keadaan sudah dibuka (lewati cover). */
  startOpened?: boolean;
  /** Ucapan yang sudah ada (dari DB, atau dummy saat preview). */
  wishes?: WishItem[];
  /** Pratinjau tema: tampilkan tombol QR check-in dengan tamu contoh (demo add-on). */
  checkinDemo?: boolean;
  /** Halaman publik: slug untuk API buku tamu + rekap awal. Tanpa ini = mode lokal. */
  guestbook?: {
    slug: string;
    stats: GuestbookStats;
    /** Kunci link tamu (?g=) — kehadiran tercatat di daftar tamu pemilik. */
    guestKey?: string | null;
    /** Buku Tamu Digital aktif (add-on): QR check-in tamu. */
    checkin?: CheckinPassInfo;
  };
}

export interface CheckinPassInfo {
  /** Link pribadi (?g= tamu/keluarga) → QR langsung. */
  pass: { name: string; key: string } | null;
  /** Link grup (?g= grup) → QR baru tercatat sebagai anggota grup. */
  groupKey: string | null;
}

export interface CoverProps {
  /** Tampilkan isi undangan (cover akan dilepas dengan animasi keluarnya). */
  onOpen: () => void;
  /**
   * Mulai musik SEKARANG — panggil langsung di handler ketukan tamu (gesture),
   * karena browser menolak autoplay bila dipanggil belakangan (mis. lewat timer).
   */
  startMusic: () => void;
  /** Section pertama setelah cover (untuk transisi yang menyambung ke section itu). */
  firstSection: string | null;
}

/** Bagian yang disediakan sebuah tema ke ThemeRoot. */
export interface ThemeDefinition {
  manifest: ThemeManifest;
  /** className dari next/font (variabel font tema). */
  fontClassName: string;
  /** Override section; yang tidak ada memakai section default _shared. */
  sections?: Partial<Record<Exclude<SectionId, "cover">, ComponentType>>;
  Cover?: ComponentType<CoverProps>;
  /** Kontrol musik khusus (mis. piringan hitam); default: tombol melayang. */
  MusicControl?: ComponentType;
  /** Lapisan efek di atas undangan (kelopak, konfeti, dll.). */
  Ambient?: ComponentType<{ opened: boolean }>;
  /** Latar dekoratif desktop di sisi kolom 440px. */
  Backdrop?: ComponentType;
  /** Aset asli per slot (hasil `pnpm assets:sync`); slot tanpa aset → versi SVG. */
  assets?: ThemeAssets;
  /**
   * Render isi undangan di balik cover saat browser menganggur
   * (requestIdleCallback, batas 2,5 s), agar membuka cover hanya menjalankan
   * animasi. Section tema harus menunggu `opened` (context) sebelum memulai
   * animasi masuknya. Cocok untuk cover yang membuka ke isi di baliknya.
   */
  prepareBehindCover?: boolean;
  /** Tampilan kartu QR check-in tamu (Buku Tamu Digital); tanpa ini = kartu polos bertoken. */
  checkin?: CheckinSkin;
  /** Elemen pembungkus tambahan (mis. style global tema). */
  children?: ReactNode;
}

/**
 * Kartu QR check-in bertema. Ukuran dalam px (dialog tidak berada di kanvas
 * cqw). Warna dasar tetap dari token --inv-ck-*; skin menambah bahan &
 * ornamen tema. Ornamen TIDAK boleh menutupi ubin QR.
 */
export interface CheckinSkin {
  /** Latar kartu (gradien/tekstur) — menimpa --inv-ck-card. */
  card?: CSSProperties;
  /** Latar layar penuh mode kiosk (halaman panitia) di belakang kartu. */
  Backdrop?: ComponentType;
  /** Di dalam kartu, di belakang isi, terpotong sudut kartu (tekstur, bingkai dalam). */
  Underlay?: ComponentType;
  /** Ornamen absolut terhadap kartu, boleh menjorok keluar (segel, buket, ukiran). */
  Ornaments?: ComponentType;
  /** Pengganti garis tipis di bawah judul. */
  Divider?: ComponentType;
  /** Hiasan di atas ubin QR (bingkai/sudut) — hanya di tepi, tidak di atas modul QR. */
  QrFrame?: ComponentType;
  /** Teks kecil di atas judul (mis. "Buku Tamu"). */
  kicker?: string;
  kickerStyle?: CSSProperties;
  title?: CSSProperties;
  name?: CSSProperties;
  button?: CSSProperties;
  /** Posisi/gaya tombol tutup (mis. digeser dari ornamen sudut). */
  close?: CSSProperties;
  /** Ruang ekstra di atas isi untuk ornamen yang menjorok di tepi atas (px). */
  padTop?: number;
}
