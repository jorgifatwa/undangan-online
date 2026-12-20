import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Pinyon Script (nama), Cormorant (judul),
 * Mulish (teks), Amiri (ayat). preload: false — semua tema berbagi satu rute.
 */
const ukScript = localFont({
  src: "../_fonts/pinyon-script.woff2",
  weight: "400",
  variable: "--uk-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const ukDisplay = localFont({
  src: "../_fonts/cormorant-400-700.woff2",
  weight: "400 700",
  variable: "--uk-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const ukBody = localFont({
  src: "../_fonts/mulish-400-800.woff2",
  weight: "400 800",
  variable: "--uk-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const ukArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--uk-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [ukScript, ukDisplay, ukBody, ukArabic]
  .map((f) => f.variable)
  .join(" ");
