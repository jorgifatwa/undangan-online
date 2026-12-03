import type { ColorVariant } from "../types";

/**
 * Varian warna Kayon Jawi. "Marun Gading" = palet utama (kertas gading,
 * marun, emas, kayu gebyok cokelat tua). Varian lain mengganti warna aksen
 * (--inv-accent), kayu (--inv-wood) dan langit hitung mundur.
 * Token khusus tema:
 *   --inv-paper / --inv-paper-2  kertas gading (latar section)
 *   --inv-gold / --inv-gold-2    emas tua / emas muda (ukiran, label)
 *   --inv-wood / --inv-wood-2    kayu gebyok gelap / terang (cover, penutup)
 *   --inv-ink                    teks isi
 *   --inv-sky-top / --inv-sky    langit section hitung mundur
 */
const shared = {
  "--inv-paper": "#f7f0e3",
  "--inv-paper-2": "#efe3cd",
  "--inv-gold": "#a8843a",
  "--inv-gold-2": "#d9b864",
  "--inv-ink": "#43322b",
  "--inv-bg": "#f7f0e3",
  "--inv-bg-alt": "#efe3cd",
  "--inv-text": "#43322b",
  "--inv-text-muted": "#7c6a5f",
  "--inv-border": "rgb(168 132 58 / 0.35)",
  "--inv-font-display": "var(--kj-serif), Georgia, serif",
  "--inv-font-body": "var(--kj-sans), system-ui, sans-serif",
  "--inv-font-script": "var(--kj-script), cursive",
  "--inv-font-arabic": "var(--kj-arabic), serif",
} as const;

export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "marun-gading",
    name: "Marun Gading",
    swatch: ["#722f37", "#d9b864", "#f7f0e3"],
    tokens: {
      ...shared,
      "--inv-accent": "#722f37",
      "--inv-accent-2": "#4f1d23",
      "--inv-wood": "#241211",
      "--inv-wood-2": "#5a2e1c",
      "--inv-sky-top": "#f7f0e3",
      "--inv-sky": "#8fb8de",
      // toast runtime: latar --inv-surface-text, teks --inv-surface
      "--inv-surface": "#fffaf1",
      "--inv-surface-text": "#4f1d23",
      "--inv-primary": "#722f37",
      "--inv-primary-text": "#fffaf1",
      "--inv-backdrop": "#241211",
    },
  },
  {
    id: "hijau-sogan",
    name: "Hijau Sogan",
    swatch: ["#2f4a35", "#d9b864", "#f4eedf"],
    tokens: {
      ...shared,
      "--inv-paper": "#f4eedf",
      "--inv-paper-2": "#e9e0c8",
      "--inv-accent": "#2f4a35",
      "--inv-accent-2": "#1f3324",
      "--inv-wood": "#1f170e",
      "--inv-wood-2": "#5b3d20",
      "--inv-sky-top": "#f4eedf",
      "--inv-sky": "#a9c7a0",
      "--inv-surface": "#fbf8ef",
      "--inv-surface-text": "#1f3324",
      "--inv-primary": "#2f4a35",
      "--inv-primary-text": "#fbf8ef",
      "--inv-backdrop": "#1f170e",
    },
  },
  {
    id: "biru-wedelan",
    name: "Biru Wedelan",
    swatch: ["#26375e", "#d9b864", "#f5f0e6"],
    tokens: {
      ...shared,
      "--inv-paper": "#f5f0e6",
      "--inv-paper-2": "#e8e0cf",
      "--inv-accent": "#26375e",
      "--inv-accent-2": "#18243f",
      "--inv-wood": "#141826",
      "--inv-wood-2": "#3a3442",
      "--inv-sky-top": "#f5f0e6",
      "--inv-sky": "#9db3d6",
      "--inv-surface": "#fbf9f4",
      "--inv-surface-text": "#18243f",
      "--inv-primary": "#26375e",
      "--inv-primary-text": "#fbf9f4",
      "--inv-backdrop": "#141826",
    },
  },
];
