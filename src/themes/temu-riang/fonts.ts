import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Caveat Brush (nama), Alata (judul),
 * DM Sans (teks), Amiri (ayat). preload: false — semua tema berbagi satu rute.
 */
const trScript = localFont({
  src: "../_fonts/caveat-brush.woff2",
  weight: "400",
  variable: "--tr-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const trDisplay = localFont({
  src: "../_fonts/alata-400.woff2",
  weight: "400",
  variable: "--tr-display",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const trBody = localFont({
  src: "../_fonts/dm-sans-400-700.woff2",
  weight: "400 700",
  variable: "--tr-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const trArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--tr-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [trScript, trDisplay, trBody, trArabic]
  .map((f) => f.variable)
  .join(" ");
