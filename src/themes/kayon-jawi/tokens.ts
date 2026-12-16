import type { ColorVariant } from "../types";

/**
 * Varian warna Kayon Jawi. "Marun Gading" = palet desain referensi
 * (janiva Javanese Royal): gading #fdf8ee, emas #b8912f, marun #722f37.
 * Varian lain hanya mengganti trio warna aksen (--inv-accent*).
 * Token khusus tema:
 *   --inv-paper / -2 / -3     gading (latar section, kolom isian)
 *   --inv-gold / -2 / -3      emas tua / emas / emas pucat
 *   --inv-accent / -2 / -3    marun / marun tua / marun gelap
 *   --inv-ink / --inv-ink-2   teks utama / teks redup
 *   --inv-night               latar gelap cover & penutup
 */
const shared = {
  "--inv-paper": "#fdf8ee",
  "--inv-paper-2": "#f5ecdb",
  "--inv-paper-3": "#e9dcc2",
  "--inv-gold": "#b8912f",
  "--inv-gold-2": "#d4af37",
  "--inv-gold-3": "#ecd79a",
  "--inv-ink": "#2f2420",
  "--inv-ink-2": "#6d5a4b",
  "--inv-bg": "#fdf8ee",
  "--inv-bg-alt": "#f5ecdb",
  "--inv-text": "#2f2420",
  "--inv-text-muted": "#6d5a4b",
  "--inv-border": "rgb(184 145 47 / 0.45)",
  "--inv-surface": "#fdf8ee",
  "--inv-primary-text": "#fdf8ee",
  "--inv-font-display": "var(--kj-serif), Georgia, serif",
  "--inv-font-body": "var(--kj-sans), system-ui, sans-serif",
  "--inv-font-script": "var(--kj-script), cursive",
  "--inv-font-arabic": "var(--kj-arabic), serif",
  // dialog QR check-in (ornamen di checkin.tsx) & halaman panitia
  "--inv-ck-card": "var(--inv-paper)",
  "--inv-ck-text": "var(--inv-ink)",
  "--inv-ck-title-color": "var(--inv-accent)",
  "--inv-ck-accent": "var(--inv-accent)",
  "--inv-ck-accent-text": "var(--inv-paper)",
  "--inv-ck-line": "var(--inv-gold)",
  "--inv-ck-border": "rgb(184 145 47 / 0.55)",
  "--inv-ck-radius": "4px",
  "--inv-ck-tile": "#fffdf8",
  "--inv-ck-tile-pad": "2px",
  "--inv-ck-qr": "var(--inv-accent-3)",
  "--inv-ck-backdrop": "color-mix(in srgb, var(--inv-night) 80%, transparent)",
  "--inv-ck-font-title": "var(--kj-serif), Georgia, serif",
  "--inv-ck-font-body": "var(--kj-sans), system-ui, sans-serif",
  "--inv-ck-font-name": "var(--kj-serif), Georgia, serif",
} as const;

export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "marun-gading",
    name: "Marun Gading",
    swatch: ["#722f37", "#b8912f", "#fdf8ee"],
    tokens: {
      ...shared,
      "--inv-accent": "#722f37",
      "--inv-accent-2": "#5a222a",
      "--inv-accent-3": "#3d1a1d",
      "--inv-night": "#1a0b0d",
      "--inv-surface-text": "#5a222a",
      "--inv-primary": "#722f37",
      "--inv-backdrop": "#2a1215",
    },
  },
  {
    id: "hijau-sogan",
    name: "Hijau Sogan",
    swatch: ["#2d4a3e", "#b8912f", "#fdf8ee"],
    tokens: {
      ...shared,
      "--inv-accent": "#2d4a3e",
      "--inv-accent-2": "#22392f",
      "--inv-accent-3": "#16261f",
      "--inv-night": "#0d1612",
      "--inv-surface-text": "#22392f",
      "--inv-primary": "#2d4a3e",
      "--inv-backdrop": "#16261f",
    },
  },
  {
    id: "biru-wedelan",
    name: "Biru Wedelan",
    swatch: ["#283a63", "#b8912f", "#fdf8ee"],
    tokens: {
      ...shared,
      "--inv-accent": "#283a63",
      "--inv-accent-2": "#1d2b4b",
      "--inv-accent-3": "#131c33",
      "--inv-night": "#0b1020",
      "--inv-surface-text": "#1d2b4b",
      "--inv-primary": "#283a63",
      "--inv-backdrop": "#131c33",
    },
  },
];
