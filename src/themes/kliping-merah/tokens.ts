import type { ColorVariant } from "../types";
/**
 * Varian warna Kliping Merah. "Merah" = palet desain referensi (diambil dari
 * piksel screenshot: merah kartu #990f0a, kertas abu #e4e2dd, huruf krem
 * #e8e0d0). Varian lain hanya mengganti token merah.
 */
const shared = {
  "--inv-paper": "#e4e2dd",
  "--inv-paper-note": "#efeee9",
  "--inv-cream": "#e8e0d0",
  "--inv-ink": "#212529",
  "--inv-muted": "#808080",
  "--inv-teal": "#356364",
  "--inv-teal-dark": "#072d2e",
  "--inv-gold": "#d4c472",
  "--inv-story-bar": "#3d3d3d",
  "--inv-bg": "#e4e2dd",
  "--inv-bg-alt": "#efefec",
  "--inv-text": "#212529",
  "--inv-text-muted": "#808080",
  // tombol musik: lingkaran putih
  "--inv-primary": "#ffffff",
  "--inv-primary-text": "#212529",
  // toast runtime memakai latar --inv-surface-text & teks --inv-surface → hijau "Berhasil disalin"
  "--inv-surface": "#ffffff",
  "--inv-surface-text": "#3f8f4a",
  "--inv-backdrop": "#e4e2dd",
  // dialog QR check-in (runtime CheckinPass, ornamen di checkin.tsx) & halaman
  // panitia/kiosk: kertas catatan krem, judul & tombol merah varian, ubin QR
  // krem dengan modul tinta gelap (lebih mudah dipindai daripada merah).
  "--inv-ck-card": "#f3f0e8",
  "--inv-ck-text": "var(--inv-ink)",
  "--inv-ck-title-color": "var(--inv-red)",
  "--inv-ck-accent": "var(--inv-red)",
  "--inv-ck-accent-text": "#ffffff",
  "--inv-ck-line": "var(--inv-red)",
  "--inv-ck-border": "rgb(0 0 0 / 0.12)",
  "--inv-ck-radius": "3px",
  "--inv-ck-tile": "#faf8f2",
  "--inv-ck-tile-pad": "6px",
  "--inv-ck-qr": "var(--inv-ink)",
  "--inv-ck-backdrop": "rgb(30 27 24 / 0.8)",
  "--inv-ck-font-title": "var(--km-hand), cursive",
  "--inv-ck-font-body": "var(--km-type), monospace",
  "--inv-ck-font-name": "var(--km-hand), cursive",
} as const;
export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "merah",
    name: "Merah",
    swatch: ["#990f0a", "#e4e2dd", "#e8e0d0"],
    tokens: { ...shared, "--inv-red": "#990f0a" },
  },
  {
    id: "biru-tinta",
    name: "Biru Tinta",
    swatch: ["#1f3a68", "#e4e2dd", "#e8e0d0"],
    tokens: { ...shared, "--inv-red": "#1f3a68" },
  },
  {
    id: "hijau-botol",
    name: "Hijau Botol",
    swatch: ["#24493a", "#e4e2dd", "#e8e0d0"],
    tokens: { ...shared, "--inv-red": "#24493a" },
  },
];
