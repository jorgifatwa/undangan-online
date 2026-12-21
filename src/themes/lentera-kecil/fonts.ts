import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Tangerine (nama), Marcellus (judul),
 * Figtree (teks), Amiri (ayat & hadis). preload: false — semua tema berbagi satu rute.
 */
const lkScript = localFont({
  src: [
    { path: "../_fonts/tangerine-400.woff2", weight: "400", style: "normal" },
    { path: "../_fonts/tangerine-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--lk-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const lkDisplay = localFont({
  src: "../_fonts/marcellus-400.woff2",
  weight: "400",
  variable: "--lk-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const lkBody = localFont({
  src: "../_fonts/figtree-400-700.woff2",
  weight: "400 700",
  variable: "--lk-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const lkArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--lk-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [lkScript, lkDisplay, lkBody, lkArabic]
  .map((f) => f.variable)
  .join(" ");
