import localFont from "next/font/local";
/**
 * Font Kliping Merah — padanan OFL font desain referensi (di-subset oleh
 * `pnpm fonts:build`, lisensi di _fonts/licenses/):
 *   huruf tangan bulat (nama, judul)        → Patrick Hand
 *   label kecil mono (cover, orang tua, jam) → DM Mono
 *   mesin ketik (kutipan, pesan)             → Courier Prime
 *   tulisan tangan (kolase, "&")             → Nothing You Could Do
 *   Marcellus, Alata, Poppins, DM Sans       → font asli (OFL)
 *   bismillah                                → Amiri (subset teks bismillah saja)
 * Cover: Patrick Hand + DM Mono + DM Sans. Nama konstanta berawalan `km`.
 */
const kmHand = localFont({
  src: "../_fonts/patrick-hand.woff2",
  weight: "400",
  variable: "--km-hand",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const kmMono = localFont({
  src: "../_fonts/dm-mono-400.woff2",
  weight: "400",
  variable: "--km-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});
const kmType = localFont({
  src: "../_fonts/courier-prime-400.woff2",
  weight: "400",
  variable: "--km-type",
  display: "swap",
  preload: false,
  fallback: ["Courier New", "monospace"],
});
const kmScript = localFont({
  src: "../_fonts/nothing-you-could-do.woff2",
  weight: "400",
  variable: "--km-script",
  display: "swap",
  preload: false,
  fallback: ["cursive"],
});
const kmSerif = localFont({
  src: "../_fonts/marcellus-400.woff2",
  weight: "400",
  variable: "--km-serif",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
const kmAlata = localFont({
  src: "../_fonts/alata-400.woff2",
  weight: "400",
  variable: "--km-alata",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const kmPop = localFont({
  src: [
    { path: "../_fonts/poppins-400.woff2", weight: "400", style: "normal" },
    { path: "../_fonts/poppins-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--km-pop",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const kmSans = localFont({
  src: "../_fonts/dm-sans-400-700.woff2",
  weight: "400 700",
  variable: "--km-sans",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const kmArab = localFont({
  src: "../_fonts/amiri-bismillah.woff2",
  weight: "400",
  variable: "--km-arab",
  display: "swap",
  preload: false,
  fallback: ["serif"],
});
export const fontClassName = [
  kmHand,
  kmMono,
  kmType,
  kmScript,
  kmSerif,
  kmAlata,
  kmPop,
  kmSans,
  kmArab,
]
  .map((f) => f.variable)
  .join(" ");
