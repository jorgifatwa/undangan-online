import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Great Vibes (nama & judul sambung), Cormorant
 * (angka & judul kecil), Lora (teks), Amiri (ayat). preload: false — semua
 * tema berbagi satu rute.
 */
const kkScript = localFont({
  src: "../_fonts/great-vibes.woff2",
  weight: "400",
  variable: "--kk-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const kkDisplay = localFont({
  src: "../_fonts/cormorant-400-700.woff2",
  weight: "400 700",
  variable: "--kk-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const kkBody = localFont({
  src: "../_fonts/lora-400-600.woff2",
  weight: "400 600",
  variable: "--kk-body",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const kkArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--kk-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [kkScript, kkDisplay, kkBody, kkArabic]
  .map((f) => f.variable)
  .join(" ");
