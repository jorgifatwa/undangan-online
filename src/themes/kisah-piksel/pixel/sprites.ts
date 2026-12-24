/**
 * Sprite piksel Kisah Piksel — digambar sendiri sebagai peta karakter.
 * Tiap karakter = satu warna palet (lihat PixelPalette); "." = transparan.
 *   k garis luar   h rambut   s kulit   r pipi/merah   w putih   b jas
 *   g emas         p celana   v hijab   d gaun         f bunga
 */
import type { PixelPalette } from "./palettes";

export type SpriteMap = readonly string[];

const GROOM_HEAD: SpriteMap = [
  "...kkkk...",
  "..khhhhk..",
  ".khhhhhhk.",
  ".khsssshk.",
  ".kssssssk.",
  ".kskssksk.",
  ".krssssrk.",
  "..kssssk..",
];
const GROOM_BODY: SpriteMap = [
  "...kwwk...",
  "..kbwwbk..",
  ".kbbwgbbk.",
  "kbbbwwbbbk",
  "ksbbbbbbsk",
  "kkbbbbbbkk",
  "..kbbbbk..",
  "..kppppk..",
];
/** Kaki: diam, langkah kiri, langkah kanan (2 baris). */
const GROOM_LEGS: readonly SpriteMap[] = [
  ["..kpkkpk..", "..kkk.kkk."],
  ["..kpkkpk..", "..kkk..kk."],
  ["..kpkkpk..", "...kk.kkk."],
];

const BRIDE_HIJAB: SpriteMap = [
  "...kkkk...",
  "..kvvvvk..",
  ".kvvvvvvk.",
  ".kvssssvk.",
  ".kvksskvk.",
  ".kvrssrvk.",
  ".kvvssvvk.",
  "kvvvvvvvvk",
];
const BRIDE_HAIR: SpriteMap = [
  "...kkkk...",
  "..khhhhkf.",
  ".kkhhhhkk.",
  "khhhhhhhhk",
  "khsssssshk",
  "khsksskshk",
  "khrssssrhk",
  ".khsssshk.",
];
const BRIDE_BODY: SpriteMap = [
  "kvwddddwvk",
  ".kddddddk.",
  "ksddffddsk",
  ".kdfffffk.",
  ".kddffddk.",
  "kddddddddk",
  "kddddddddk",
  "kddddddddk",
];
/** Ujung gaun: diam & dua ayunan (2 baris). */
const BRIDE_HEM: readonly SpriteMap[] = [
  ["kddddddddk", "kkkkkkkkkk"],
  ["kdddddddk.", "kkkkkkkkk."],
  [".kdddddddk", ".kkkkkkkkk"],
];

// prettier-ignore
export const HEART: SpriteMap = [
  ".kk.kk.",
  "kwrkrrk",
  "krrrrrk",
  ".krrrk.",
  "..krk..",
  "...k...",
];

export const CHAR_W = 10;
export const CHAR_H = 18;

function colorOf(ch: string, pal: PixelPalette, bridePlain: boolean): string | null {
  switch (ch) {
    case "k":
      return pal.outline;
    case "h":
      return pal.hair;
    case "s":
      return pal.skin;
    case "r":
      return pal.blush;
    case "w":
      return "#ffffff";
    case "b":
      return pal.suit;
    case "g":
      return pal.gold;
    case "p":
      return pal.pants;
    case "v":
      // gaun tanpa hijab: kerah gaun memakai warna gaun
      return bridePlain ? pal.dress : pal.hijab;
    case "d":
      return pal.dress;
    case "f":
      return pal.flower;
    default:
      return null;
  }
}

/** Gambar peta karakter ke kanvas kecil (di-cache per palet). */
export function renderSprite(map: SpriteMap, pal: PixelPalette, bridePlain = false) {
  const h = map.length;
  const w = map[0].length;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = colorOf(map[y][x] ?? ".", pal, bridePlain);
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

export interface CharacterSprites {
  groom: HTMLCanvasElement[];
  bride: HTMLCanvasElement[];
  heart: HTMLCanvasElement;
}

/** Tiga bingkai jalan per tokoh: [diam, kiri, kanan]. */
export function buildCharacters(pal: PixelPalette, bride: "hijab" | "rambut"): CharacterSprites {
  const head = bride === "hijab" ? BRIDE_HIJAB : BRIDE_HAIR;
  return {
    groom: GROOM_LEGS.map((legs) => renderSprite([...GROOM_HEAD, ...GROOM_BODY, ...legs], pal)),
    bride: BRIDE_HEM.map((hem) =>
      renderSprite([...head, ...BRIDE_BODY, ...hem], pal, bride !== "hijab"),
    ),
    heart: renderSprite(HEART, pal),
  };
}
