import localFont from "next/font/local";

/**
 * Font OFL (src/themes/_fonts): Pixelify Sans (judul, nama, HUD), DM Sans
 * (teks isi agar tetap mudah dibaca), Amiri (ayat). preload: false.
 */
const kpPixel = localFont({
  src: "../_fonts/pixelify-sans-400-700.woff2",
  weight: "400 700",
  variable: "--kp-pixel",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});
const kpBody = localFont({
  src: "../_fonts/dm-sans-400-700.woff2",
  weight: "400 700",
  variable: "--kp-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const kpArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--kp-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [kpPixel, kpBody, kpArabic].map((f) => f.variable).join(" ");
