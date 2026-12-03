import localFont from "next/font/local";

/**
 * Font Klise Hitam — padanan OFL font desain referensi (semua sudah ada di
 * src/themes/_fonts, lisensi di _fonts/licenses/):
 *   serif tinggi ramping (GETTING, Location, judul)  → Instrument Serif
 *   huruf sambung (Married, nama, Thank You)          → Pinyon Script
 *   teks isi, label, kartu cover                       → DM Sans
 *   hari & penutup ("Saturday", nama penutup)          → Cormorant Garamond
 *   bismillah/ayat Arab                                → Amiri
 * Nama konstanta berawalan `kh` (unik antartema).
 */
const khSerif = localFont({
  src: "../_fonts/instrument-serif.woff2",
  weight: "400",
  variable: "--kh-serif",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const khSerifIt = localFont({
  src: "../_fonts/instrument-serif-italic.woff2",
  weight: "400",
  style: "italic",
  variable: "--kh-serif-it",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const khScript = localFont({
  src: "../_fonts/pinyon-script.woff2",
  weight: "400",
  variable: "--kh-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const khSans = localFont({
  src: "../_fonts/dm-sans-400-700.woff2",
  weight: "400 700",
  variable: "--kh-sans",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const khGaramond = localFont({
  src: "../_fonts/cormorant-400-700.woff2",
  weight: "400 700",
  variable: "--kh-garamond",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const fontClassName = [khSerif, khSerifIt, khScript, khSans, khGaramond]
  .map((f) => f.variable)
  .join(" ");
