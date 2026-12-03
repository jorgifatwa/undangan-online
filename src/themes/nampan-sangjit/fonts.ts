import localFont from "next/font/local";

/**
 * Font Nampan Sangjit — semua OFL (src/themes/_fonts, lisensi di _fonts/licenses/):
 *   judul nampan, nama lengkap, kepada   → Marcellus
 *   nama pasangan, kutipan (miring)      → Cormorant Garamond (+ italic 600)
 *   teks isi, label, tombol              → Mulish
 * Nama konstanta berawalan `ns` (unik antartema).
 */
const nsHead = localFont({
  src: "../_fonts/marcellus-400.woff2",
  weight: "400",
  variable: "--ns-head",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const nsName = localFont({
  src: [
    { path: "../_fonts/cormorant-400-700.woff2", weight: "400 700", style: "normal" },
    { path: "../_fonts/cormorant-italic-600.woff2", weight: "600", style: "italic" },
  ],
  variable: "--ns-name",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const nsBody = localFont({
  src: "../_fonts/mulish-400-800.woff2",
  weight: "400 800",
  variable: "--ns-body",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

export const fontClassName = [nsHead, nsName, nsBody].map((f) => f.variable).join(" ");
