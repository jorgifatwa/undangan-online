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
