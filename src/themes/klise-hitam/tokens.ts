import type { ColorVariant } from "../types";

/**
 * Varian warna Klise Hitam. "Hitam" = palet desain referensi (latar hitam
 * pekat, kertas krem #efede4, foto hitam-putih). Varian lain hanya mengganti
 * warna latar gelap (--inv-dark) dan aksen kertas.
 */
const shared = {
  "--inv-paper": "#efede4",
  "--inv-paper-2": "#e4e1d6",
  "--inv-ink": "#1c1c1c",
  "--inv-light": "#f4f2ec",
  "--inv-text": "#f4f2ec",
  "--inv-text-muted": "#a8a49b",
  // toast runtime: latar --inv-surface-text, teks --inv-surface
  "--inv-surface": "#1c1c1c",
  "--inv-surface-text": "#efede4",
  "--inv-primary": "#efede4",
  "--inv-primary-text": "#1c1c1c",
  // dialog QR check-in (ornamen di checkin.tsx) & halaman panitia/kiosk: kartu
  // strip film gelap (ikut --inv-dark varian), teks krem, ubin QR = cetakan
  // foto krem bermodul tinta gelap, tombol pil krem.
  "--inv-ck-card": "color-mix(in srgb, var(--inv-dark) 45%, #181817)",
  "--inv-ck-text": "var(--inv-light)",
  "--inv-ck-title-color": "var(--inv-light)",
  "--inv-ck-accent": "var(--inv-paper)",
  "--inv-ck-accent-text": "var(--inv-ink)",
  "--inv-ck-line": "rgb(244 242 236 / 0.4)",
  "--inv-ck-border": "rgb(244 242 236 / 0.14)",
  "--inv-ck-radius": "4px",
  "--inv-ck-tile": "#f4f2ec",
  "--inv-ck-tile-pad": "10px",
  "--inv-ck-qr": "var(--inv-ink)",
  "--inv-ck-backdrop": "rgb(0 0 0 / 0.82)",
  "--inv-ck-font-title": "var(--kh-serif), Georgia, serif",
  "--inv-ck-font-body": "var(--kh-sans), system-ui, sans-serif",
  "--inv-ck-font-name": "var(--kh-serif), Georgia, serif",
} as const;

export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "hitam",
    name: "Hitam",
    swatch: ["#000000", "#efede4", "#7a7a7a"],
    tokens: {
      ...shared,
      "--inv-dark": "#000000",
      "--inv-bg": "#000000",
      "--inv-bg-alt": "#111111",
    },
  },
  {
    id: "cokelat-kopi",
    name: "Cokelat Kopi",
    swatch: ["#1d1510", "#efe6d6", "#8a6f55"],
    tokens: {
      ...shared,
      "--inv-paper": "#efe6d6",
      "--inv-paper-2": "#e3d7c2",
      "--inv-dark": "#1d1510",
      "--inv-bg": "#1d1510",
      "--inv-bg-alt": "#2a1f18",
    },
  },
  {
    id: "biru-malam",
    name: "Biru Malam",
    swatch: ["#0c1220", "#eceae4", "#5b6b86"],
    tokens: {
      ...shared,
      "--inv-dark": "#0c1220",
      "--inv-bg": "#0c1220",
      "--inv-bg-alt": "#141c2d",
    },
  },
];
