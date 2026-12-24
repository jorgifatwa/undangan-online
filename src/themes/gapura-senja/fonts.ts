import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Great Vibes (nama), Marcellus (judul),
 * Mulish (teks), Amiri (ayat). preload: false — semua tema berbagi satu rute.
 */
const gsScript = localFont({
  src: "../_fonts/great-vibes.woff2",
  weight: "400",
  variable: "--gs-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const gsDisplay = localFont({
  src: "../_fonts/marcellus-400.woff2",
  weight: "400",
  variable: "--gs-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const gsBody = localFont({
  src: "../_fonts/mulish-400-800.woff2",
  weight: "400 800",
  variable: "--gs-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const gsArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--gs-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [gsScript, gsDisplay, gsBody, gsArabic]
  .map((f) => f.variable)
  .join(" ");
