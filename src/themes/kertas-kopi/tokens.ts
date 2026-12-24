import type { ColorVariant, ThemeTokens } from "../types";

/** Token bersama keempat varian (font & bentuk). */
const BASE: ThemeTokens = {
  "--inv-font-display": "var(--kk-display), Georgia, serif",
  "--inv-font-body": "var(--kk-body), Georgia, serif",
  "--inv-font-script": "var(--kk-script), cursive",
  "--inv-font-arabic": "var(--kk-arabic), serif",
  "--inv-radius": "0.9rem",
};

/**
 * Bagian gelap & krem bergantian (theme.css memilih nada per section).
 * Token khusus tema:
 *   --inv-kk-dark / -dark-2     latar bagian gelap & kartu di atasnya
 *   --inv-kk-on-dark / -soft    teks di bagian gelap
 *   --inv-kk-cream / -cream-2   latar bagian krem & kartu/isian di atasnya
 *   --inv-kk-photo-tint         rona di atas foto hitam-putih
 * Token --inv-* standar = nilai untuk bagian krem.
 */
function variant(
  id: string,
  name: string,
  c: {
    dark: string;
    dark2: string;
    onDark: string;
    onDarkSoft: string;
    cream: string;
    cream2: string;
    ink: string;
    muted: string;
    accent: string;
    tint: string;
    backdrop: string;
  },
): ColorVariant {
  return {
    id,
    name,
    swatch: [c.dark, c.accent, c.cream],
    tokens: {
      ...BASE,
      "--inv-bg": c.cream,
      "--inv-bg-alt": c.cream,
      "--inv-surface": c.cream2,
      "--inv-surface-text": c.ink,
      "--inv-text": c.ink,
      "--inv-text-muted": c.muted,
      "--inv-primary": c.dark,
      "--inv-primary-text": c.onDark,
      "--inv-title": c.dark,
      "--inv-kicker": c.muted,
      "--inv-accent": c.accent,
      "--inv-accent-2": c.muted,
      "--inv-border": `color-mix(in srgb, ${c.ink} 22%, transparent)`,
      "--inv-backdrop": c.backdrop,
      "--inv-kk-dark": c.dark,
      "--inv-kk-dark-2": c.dark2,
      "--inv-kk-on-dark": c.onDark,
      "--inv-kk-on-dark-soft": c.onDarkSoft,
      "--inv-kk-cream": c.cream,
      "--inv-kk-cream-2": c.cream2,
      "--inv-kk-photo-tint": c.tint,
    },
  };
}

export const VARIANTS: readonly ColorVariant[] = [
  variant("espresso", "Espresso", {
    dark: "#2b211c",
    dark2: "#3a2d26",
    onDark: "#f1e8dc",
    onDarkSoft: "#c9b8a6",
    cream: "#f3ece2",
    cream2: "#fbf7f1",
    ink: "#3a2b23",
    muted: "#7d6655",
    accent: "#a27d5c",
    tint: "rgb(58 38 26 / 0.38)",
    backdrop: "#1d1612",
  }),
  variant("hitam-arang", "Hitam Arang", {
    dark: "#1d1c1b",
    dark2: "#2b2927",
    onDark: "#f2eee6",
    onDarkSoft: "#bdb6aa",
    cream: "#f3f0e9",
    cream2: "#fbfaf6",
    ink: "#262422",
    muted: "#6e6860",
    accent: "#9a8e7a",
    tint: "rgb(20 20 20 / 0.34)",
    backdrop: "#121110",
  }),
  variant("sage", "Sage", {
    dark: "#2e3428",
    dark2: "#3b4234",
    onDark: "#eef0e4",
    onDarkSoft: "#bcc2ad",
    cream: "#eff0e6",
    cream2: "#f9faf3",
    ink: "#2b3225",
    muted: "#66705a",
    accent: "#87946f",
    tint: "rgb(38 48 30 / 0.4)",
    backdrop: "#1d2219",
  }),
  variant("mocha-rose", "Mocha Rose", {
    dark: "#3a2527",
    dark2: "#4a3133",
    onDark: "#f6eae5",
    onDarkSoft: "#d6b9b2",
    cream: "#f6ece7",
    cream2: "#fdf8f5",
    ink: "#45292b",
    muted: "#8a6662",
    accent: "#b9857c",
    tint: "rgb(70 34 36 / 0.38)",
    backdrop: "#26181a",
  }),
];
