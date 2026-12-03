import localFont from "next/font/local";

/**
 * Font Kayon Jawi — semua OFL (src/themes/_fonts, lisensi di _fonts/licenses/):
 *   judul, nama lengkap, tanggal         → Playfair Display (+ italic untuk salam)
 *   nama panggilan & "Matur Nuwun"       → Tangerine (huruf sambung)
 *   teks isi, label, tombol              → Plus Jakarta Sans
 *   nama dalam aksara Jawa               → Noto Sans Javanese (32 KB, hanya
 *                                          diunduh bila glyph Jawa tampil)
 *   bismillah/ayat Arab                  → Amiri
 * Nama konstanta berawalan `kj` (unik antartema).
 */
const kjSerif = localFont({
  src: [
    { path: "../_fonts/playfair-400-600.woff2", weight: "400 600", style: "normal" },
    { path: "../_fonts/playfair-italic-400-700.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--kj-serif",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const kjScript = localFont({
  src: [
    { path: "../_fonts/tangerine-400.woff2", weight: "400", style: "normal" },
    { path: "../_fonts/tangerine-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--kj-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const kjSans = localFont({
  src: "../_fonts/site-jakarta-300-700.woff2",
  weight: "300 700",
  variable: "--kj-sans",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const kjJawa = localFont({
  src: "../_fonts/noto-javanese-400.woff2",
  weight: "400",
  variable: "--kj-jawa",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});
const kjArabic = localFont({
  src: "../_fonts/amiri-arabic.woff2",
  weight: "400",
  variable: "--kj-arabic",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});

export const fontClassName = [kjSerif, kjScript, kjSans, kjJawa, kjArabic]
  .map((f) => f.variable)
  .join(" ");
