import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Great Vibes (nama), Cormorant (judul),
 * Lora (teks), Amiri (ayat). preload: false — semua tema berbagi satu rute.
 */
const rcaScript = localFont({
  src: "../_fonts/great-vibes.woff2",
  weight: "400",
  variable: "--rca-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const rcaDisplay = localFont({
  src: "../_fonts/cormorant-400-700.woff2",
  weight: "400 700",
  variable: "--rca-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const rcaBody = localFont({
  src: "../_fonts/lora-400-600.woff2",
  weight: "400 600",
  variable: "--rca-body",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const rcaArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--rca-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [rcaScript, rcaDisplay, rcaBody, rcaArabic]
  .map((f) => f.variable)
  .join(" ");
