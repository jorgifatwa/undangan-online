import type { ColorVariant } from "../types";

/**
 * Varian warna Nampan Sangjit. Varian pertama = warna referensi persis.
 * Token tema (dibaca theme.css & section):
 *   --ns-red / --ns-red-deep   merah pernis (tombol, gulungan, amplop)
 *   --ns-lacquer               pernis gelap (bingkai nampan, tombol nampan)
 *   --ns-night                 latar halaman
 *   --ns-gold / --ns-gold-soft emas (garis, teks emas)
 *   --ns-ivory, --ns-pink, --ns-jade, --ns-jade-deep
 *   --ns-table-tint            warna meja latar (blend "color"; transparent = asli)
 *   --ns-glow                  cahaya lembut di tengah latar
 * Token --inv-* standar diisi agar komponen _shared (lightbox, toast) serasi.
 */
const shared = {
  "--inv-ns-gold": "#c99a4b",
  "--inv-ns-gold-soft": "#ecd09a",
  "--inv-ns-ivory": "#f6ebdd",
  "--inv-ns-pink": "#e9a6a6",
  "--inv-ns-jade": "#2f8f83",
  "--inv-ns-jade-deep": "#1a5c54",
  "--inv-bg-alt": "#2a0f12",
  "--inv-surface": "#fbf3e6",
  "--inv-surface-text": "#35171a",
  "--inv-text": "#fff4e6",
  "--inv-text-muted": "#e4cabb",
  "--inv-accent": "#c99a4b",
  "--inv-accent-2": "#2f8f83",
  "--inv-border": "rgb(201 154 75 / 0.45)",
  "--inv-font-display": "var(--ns-head), Georgia, serif",
  "--inv-font-body": "var(--ns-body), system-ui, sans-serif",
  "--inv-font-script": "var(--ns-name), Georgia, serif",
  "--inv-font-arabic": "Georgia, serif",
  // dialog QR check-in (bingkai nampan di checkin.tsx) & halaman panitia
  "--inv-ck-card": "#fbf3e6",
  "--inv-ck-text": "#35171a",
  "--inv-ck-title-color": "var(--inv-ns-red)",
  "--inv-ck-accent": "var(--inv-ns-red)",
  "--inv-ck-accent-text": "#fff6e8",
  "--inv-ck-line": "var(--inv-ns-gold)",
  "--inv-ck-border": "rgb(201 154 75 / 0.6)",
  "--inv-ck-radius": "18px",
  "--inv-ck-tile": "#fffaf2",
  "--inv-ck-tile-pad": "4px",
  "--inv-ck-qr": "var(--inv-ns-lacquer)",
  "--inv-ck-backdrop": "color-mix(in srgb, var(--inv-ns-night) 82%, transparent)",
  "--inv-ck-font-title": "var(--ns-head), Georgia, serif",
  "--inv-ck-font-body": "var(--ns-body), system-ui, sans-serif",
  "--inv-ck-font-name": "var(--ns-name), Georgia, serif",
} as const;

export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "merah-pernis",
    name: "Merah Pernis",
    swatch: ["#a5152a", "#c99a4b", "#2a0f12"],
    tokens: {
      ...shared,
      "--inv-ns-red": "#a5152a",
      "--inv-ns-red-deep": "#7d0d1e",
      "--inv-ns-lacquer": "#2a0f12",
      "--inv-ns-rim": "#270c10",
      "--inv-ns-night": "#1d090b",
      "--inv-bg": "#1d090b",
      "--inv-primary": "#a5152a",
      "--inv-primary-text": "#fff6e8",
      "--inv-backdrop": "#1d090b",
      "--inv-ns-table-tint": "transparent",
      "--inv-ns-glow": "rgb(165 21 42 / 0.34)",
    },
  },
  {
    id: "anggur",
    name: "Anggur",
    swatch: ["#8e1b3f", "#c99a4b", "#24101a"],
    tokens: {
      ...shared,
      "--inv-ns-red": "#8e1b3f",
      "--inv-ns-red-deep": "#651230",
      "--inv-ns-lacquer": "#24101a",
      "--inv-ns-rim": "#220b16",
      "--inv-ns-night": "#17080f",
      "--inv-bg": "#17080f",
      "--inv-primary": "#8e1b3f",
      "--inv-primary-text": "#fff6e8",
      "--inv-backdrop": "#17080f",
      "--inv-ns-table-tint": "#7a1f4d",
      "--inv-ns-glow": "rgb(142 27 63 / 0.34)",
    },
  },
  {
    id: "giok-malam",
    name: "Giok Malam",
    swatch: ["#a5152a", "#c99a4b", "#0f2a26"],
    tokens: {
      ...shared,
      "--inv-ns-red": "#a5152a",
      "--inv-ns-red-deep": "#7d0d1e",
      "--inv-ns-lacquer": "#0f2a26",
      "--inv-ns-rim": "#0c221f",
      "--inv-ns-night": "#081a17",
      "--inv-bg": "#081a17",
      "--inv-primary": "#a5152a",
      "--inv-primary-text": "#fff6e8",
      "--inv-backdrop": "#081a17",
      "--inv-ns-table-tint": "#1f6b5f",
      "--inv-ns-glow": "rgb(47 143 131 / 0.24)",
    },
  },
];
