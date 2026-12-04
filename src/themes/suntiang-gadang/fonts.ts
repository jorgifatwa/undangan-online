import localFont from "next/font/local";

/**
 * Font Suntiang Gadang — sama dengan referensi, semua OFL
 * (src/themes/_fonts, lisensi di _fonts/licenses/):
 *   judul, nama, kutipan (tegak & miring) → Playfair Display
 *   label kapital berjarak lebar           → Marcellus
 *   teks isi, tombol, formulir             → Figtree
 * Nama konstanta berawalan `sg` (unik antartema).
 */
const sgDisplay = localFont({
  src: [
    { path: "../_fonts/playfair-400-600.woff2", weight: "400 600", style: "normal" },
    { path: "../_fonts/playfair-italic-400-700.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--sg-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const sgCaps = localFont({
  src: "../_fonts/marcellus-400.woff2",
  weight: "400",
  variable: "--sg-caps",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const sgBody = localFont({
  src: "../_fonts/figtree-400-700.woff2",
  weight: "400 700",
  variable: "--sg-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

export const fontClassName = [sgDisplay, sgCaps, sgBody].map((f) => f.variable).join(" ");
