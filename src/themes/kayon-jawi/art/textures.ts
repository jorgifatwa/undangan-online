/**
 * Motif latar Kayon Jawi sebagai SVG data-URI (sekali unduh, tanpa DOM):
 * kawung (kertas gading), parang (blok marun galeri & kartu rekening) dan
 * untaian melati tegak (garis waktu kisah). Warna motif tetap (emas/krem
 * transparan) sehingga cocok untuk semua varian.
 */
const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Kawung: empat buah kolang-kaling mengelilingi titik, ubin 44 px. */
const KAWUNG = (c: string) =>
  uri(
    `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g fill='none' stroke='${c}' stroke-width='1'><ellipse cx='11' cy='11' rx='5' ry='10' transform='rotate(-45 11 11)'/><ellipse cx='33' cy='11' rx='5' ry='10' transform='rotate(45 33 11)'/><ellipse cx='11' cy='33' rx='5' ry='10' transform='rotate(45 11 33)'/><ellipse cx='33' cy='33' rx='5' ry='10' transform='rotate(-45 33 33)'/></g><circle cx='22' cy='22' r='1.6' fill='${c}'/><circle cx='0' cy='0' r='1.6' fill='${c}'/><circle cx='44' cy='0' r='1.6' fill='${c}'/><circle cx='0' cy='44' r='1.6' fill='${c}'/><circle cx='44' cy='44' r='1.6' fill='${c}'/></svg>`,
  );

/** Parang: lengkung S miring berulang, ubin 40 px. */
const PARANG = (c: string) =>
  uri(
    `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><g fill='none' stroke='${c}' stroke-width='1.4' stroke-linecap='round'><path d='M-4 24C4 22 6 12 14 10s10 6 18 2 8-10 12-12'/><path d='M-4 44C4 42 6 32 14 30s10 6 18 2 8-10 12-12'/><path d='M6 18c2-3 6-3 7 0M26 38c2-3 6-3 7 0M26 18c2-3 6-3 7 0' opacity='.7'/></g></svg>`,
  );

/** Untaian melati tegak (kuncup bergantian + daun), ubin 26 × 36. */
export const MELATI_VINE = uri(
  `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='36' viewBox='0 0 26 36'><path d='M13 0v36' stroke='%23c3a050' stroke-width='1'/><path d='M13 6q-8-2-9 4 6 1 9-4z' fill='%237f9d4f'/><ellipse cx='17' cy='14' rx='3.4' ry='5.4' transform='rotate(25 17 14)' fill='%23fbf8ef' stroke='%23d9d2bd' stroke-width='.6'/><ellipse cx='9' cy='26' rx='3.4' ry='5.4' transform='rotate(-25 9 26)' fill='%23fbf8ef' stroke='%23d9d2bd' stroke-width='.6'/><circle cx='13' cy='33' r='1.6' fill='%23d9b864'/></svg>`.replace(
    /%23/g,
    "#",
  ),
);

/** Kertas gading bermotif kawung samar. */
export function paperBg(color = "var(--inv-paper)"): React.CSSProperties {
  return {
    backgroundColor: color,
    backgroundImage: KAWUNG("rgba(168,132,58,0.11)"),
    backgroundSize: "44px 44px",
  };
}

/** Blok warna aksen (marun) bermotif parang emas samar. */
export function batikBg(color = "var(--inv-accent)", alpha = 0.13): React.CSSProperties {
  return {
    backgroundColor: color,
    backgroundImage: PARANG(`rgba(233,201,120,${alpha})`),
    backgroundSize: "40px 40px",
  };
}
