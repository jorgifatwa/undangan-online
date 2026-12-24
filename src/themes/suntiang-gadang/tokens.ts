import type { ColorVariant } from "../types";

/**
 * Varian warna Suntiang Gadang. Varian pertama = warna referensi persis.
 * Token tema (dialiaskan di theme.css menjadi --sg-*):
 *   --inv-sg-red / --inv-sg-red-2   merah songket (tombol, pita, kotak hitung)
 *   --inv-sg-gold / -2 / -3         emas (garis, teks emas, bingkai)
 *   --inv-sg-paper / -2 / -3        kertas gading (latar section terang)
 *   --inv-sg-black, --inv-sg-wood   hitam & kayu (galeri, latar)
 *   --inv-sg-ink / -2               tinta teks
 *   --inv-sg-glow / --inv-sg-glow-2 cahaya latar desktop (tengah → tepi, lalu --inv-backdrop)
 * Nilai *-rgb dipakai untuk warna transparan (rgb(var(--sg-paper-rgb)/0.9)).
 * Token --inv-* standar diisi agar komponen _shared (lightbox, toast) serasi.
 */
const shared = {
  "--inv-sg-gold": "#c9a227",
  "--inv-sg-gold-2": "#9a7514",
  "--inv-sg-gold-3": "#f1d98a",
  "--inv-sg-paper": "#fbf3e4",
  "--inv-sg-paper-2": "#f3e6cf",
  "--inv-sg-paper-3": "#e4d2b0",
  "--inv-sg-black": "#1e1612",
  "--inv-sg-wood": "#2e1912",
  "--inv-sg-ink": "#2a1d17",
  "--inv-sg-ink-2": "#6b5446",
  "--inv-sg-paper-rgb": "251 243 228",
  "--inv-sg-gold-rgb": "201 162 39",
  "--inv-sg-gold-3-rgb": "241 217 138",
  "--inv-sg-black-rgb": "30 22 18",
  "--inv-sg-ink-2-rgb": "107 84 70",
  "--inv-bg": "#fbf3e4",
  "--inv-bg-alt": "#f3e6cf",
  "--inv-surface": "#fbf3e4",
  "--inv-surface-text": "#2a1d17",
  "--inv-text": "#2a1d17",
  "--inv-text-muted": "#6b5446",
  "--inv-accent": "#c9a227",
  "--inv-border": "rgb(201 162 39 / 0.45)",
  "--inv-font-display": "var(--sg-display), Georgia, serif",
  "--inv-font-body": "var(--sg-body), system-ui, sans-serif",
  "--inv-font-script": "var(--sg-display), Georgia, serif",
  "--inv-font-arabic": "Georgia, serif",
  // dialog QR check-in (songket & kaluak di checkin.tsx) & halaman panitia
  "--inv-ck-card": "#fbf3e4",
  "--inv-ck-text": "#2a1d17",
  "--inv-ck-title-color": "#2a1d17",
  "--inv-ck-accent": "var(--inv-sg-red)",
  "--inv-ck-accent-text": "#fbf3e4",
  "--inv-ck-line": "#c9a227",
  "--inv-ck-border": "rgb(201 162 39 / 0.8)",
  "--inv-ck-radius": "20px",
  "--inv-ck-tile": "#fffaf0",
  "--inv-ck-tile-pad": "4px",
  "--inv-ck-qr": "#2a1d17",
  "--inv-ck-backdrop": "color-mix(in srgb, var(--inv-backdrop) 80%, transparent)",
  "--inv-ck-font-title": "var(--sg-display), Georgia, serif",
  "--inv-ck-font-body": "var(--sg-body), system-ui, sans-serif",
  "--inv-ck-font-name": "var(--sg-display), Georgia, serif",
} as const;

export const VARIANTS: readonly ColorVariant[] = [
  {
    id: "merah-gadang",
    name: "Merah Gadang",
    swatch: ["#9e1b22", "#c9a227", "#fbf3e4"],
    tokens: {
      ...shared,
      "--inv-sg-red": "#9e1b22",
      "--inv-sg-red-2": "#7a1218",
      "--inv-sg-red-rgb": "158 27 34",
      "--inv-primary": "#9e1b22",
      "--inv-primary-text": "#fbf3e4",
      "--inv-accent-2": "#7a1218",
      "--inv-backdrop": "#140a07",
      "--inv-sg-glow": "#5a1418",
      "--inv-sg-glow-2": "#2a0d0c",
    },
  },
  {
    id: "marun-tuo",
    name: "Marun Tuo",
    swatch: ["#6e1426", "#c9a227", "#fbf3e4"],
    tokens: {
      ...shared,
      "--inv-sg-red": "#6e1426",
      "--inv-sg-red-2": "#510d1b",
      "--inv-sg-red-rgb": "110 20 38",
      "--inv-primary": "#6e1426",
      "--inv-primary-text": "#fbf3e4",
      "--inv-accent-2": "#510d1b",
      "--inv-backdrop": "#12070a",
      "--inv-sg-glow": "#4c1022",
      "--inv-sg-glow-2": "#230a12",
    },
  },
  {
    id: "jingga-senja",
    name: "Jingga Senja",
    swatch: ["#b5482a", "#c9a227", "#fbf3e4"],
    tokens: {
      ...shared,
      "--inv-sg-red": "#b5482a",
      "--inv-sg-red-2": "#8c341d",
      "--inv-sg-red-rgb": "181 72 42",
      "--inv-primary": "#b5482a",
      "--inv-primary-text": "#fbf3e4",
      "--inv-accent-2": "#8c341d",
      "--inv-backdrop": "#160b06",
      "--inv-sg-glow": "#6e2a16",
      "--inv-sg-glow-2": "#2f140a",
    },
  },
];
