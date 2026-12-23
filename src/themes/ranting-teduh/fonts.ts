import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Great Vibes (nama), Playfair Display (judul),
 * Jost (teks), Amiri (ayat & doa). preload: false — semua tema berbagi satu rute.
 */
const rtScript = localFont({
  src: "../_fonts/great-vibes.woff2",
  weight: "400",
  variable: "--rt-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const rtDisplay = localFont({
  src: "../_fonts/playfair-400-600.woff2",
  weight: "400 600",
  variable: "--rt-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const rtBody = localFont({
  src: "../_fonts/jost-300-500.woff2",
  weight: "300 500",
  variable: "--rt-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const rtArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--rt-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [rtScript, rtDisplay, rtBody, rtArabic]
  .map((f) => f.variable)
  .join(" ");
