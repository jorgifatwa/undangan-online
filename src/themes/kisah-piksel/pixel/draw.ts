/**
 * Gambar dunia piksel (kanvas resolusi rendah, diperbesar CSS image-rendering
 * pixelated). Semua bentuk digambar dengan fillRect berkoordinat bulat.
 */
import { CHAR_AT, GROUND_Y, HEARTS, LANDMARKS, STRIP_ROWS, type GameState } from "./engine";
import type { PixelPalette } from "./palettes";
import type { CharacterSprites } from "./sprites";

type Ctx = CanvasRenderingContext2D;

const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
/** Lingkaran penuh berpiksel. */
function disc(c: Ctx, cx: number, cy: number, r: number, col: string) {
  c.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35);
    c.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
}
/** Acak deterministik per bilangan bulat (pola tetap saat kamera bergerak). */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mod = (a: number, m: number) => ((a % m) + m) % m;

// --------------------------------------------------------------- langit
function cloud(c: Ctx, x: number, y: number, s: number, pal: PixelPalette) {
  disc(c, x + 6 * s, y + 4 * s, 4 * s, pal.cloudShade);
  disc(c, x + 12 * s, y + 2 * s, 5 * s, pal.cloudShade);
  disc(c, x + 6 * s, y + 3 * s, 4 * s, pal.cloud);
  disc(c, x + 12 * s, y + 1 * s, 5 * s, pal.cloud);
  disc(c, x + 18 * s, y + 3 * s, 4 * s, pal.cloud);
  px(c, x + 3 * s, y + 4 * s, 18 * s, 3 * s, pal.cloud);
}

function hills(
  c: Ctx,
  w: number,
  base: number,
  offset: number,
  amp: number,
  freq: number,
  col: string,
  bottom: number,
) {
  c.fillStyle = col;
  for (let x = 0; x < w; x++) {
    const wx = x + offset;
    const y = Math.round(
      base - amp * (0.6 + 0.4 * Math.sin(wx * freq) + 0.25 * Math.sin(wx * freq * 2.3 + 1.7)),
    );
    c.fillRect(x, y, 1, bottom - y);
  }
}

/** Latar penuh layar: pita langit berdither, matahari/bulan, bintang, awan, bukit. */
export function drawSky(c: Ctx, w: number, h: number, s: GameState, pal: PixelPalette) {
  const bands = pal.sky;
  const horizon = h - STRIP_ROWS + 6;
  const bh = horizon / bands.length;
  for (let i = 0; i < bands.length; i++) {
    const y0 = Math.floor(i * bh);
    px(c, 0, y0, w, Math.ceil(bh) + 1, bands[i]);
    // dither di batas pita (papan catur 2 baris)
    if (i > 0) {
      c.fillStyle = bands[i - 1];
      for (let x = 0; x < w; x += 2) c.fillRect(x, y0, 1, 1);
      for (let x = 1; x < w; x += 2) c.fillRect(x, y0 + 2, 1, 1);
    }
  }
  px(c, 0, horizon, w, h - horizon, bands[bands.length - 1]);

  // bintang berkelip (varian malam)
  if (pal.night) {
    const tw = Math.floor(s.now / 500);
    for (let i = 0; i < Math.floor((w * horizon) / 260); i++) {
      const x = Math.floor(hash(i) * w);
      const y = Math.floor(hash(i + 99) * horizon * 0.8);
      const on = s.reduce || (tw + i) % 5 !== 0;
      if (on) px(c, x, y, 1, 1, hash(i + 7) > 0.8 ? "#fff6c9" : "#ffffff");
    }
  }

  // matahari / bulan
  const ox = Math.round(w * 0.74);
  const oy = Math.round(horizon * 0.2);
  disc(c, ox, oy, 10, pal.orbShade);
  disc(c, ox, oy, 9, pal.orb);
  if (pal.night) {
    disc(c, ox - 3, oy - 2, 2, pal.orbShade);
    disc(c, ox + 3, oy + 3, 1, pal.orbShade);
  } else {
    px(c, ox - 5, oy - 5, 2, 2, "#ffffff");
  }

  // awan: parallax kecil + hanyut pelan
  const drift = s.reduce ? 0 : s.now * 0.002;
  const span = w + 60;
  for (let i = 0; i < 5; i++) {
    const x = mod(hash(i + 3) * span - s.camX * 0.06 - drift * (0.6 + hash(i) * 0.6), span) - 40;
    const y = Math.round(hash(i + 11) * horizon * 0.55) + 6;
    cloud(c, Math.round(x), y, i % 3 === 0 ? 2 : 1, pal);
  }

  // bukit jauh & dekat (tertutup jalur tokoh di bawah)
  hills(c, w, horizon - 2, s.camX * 0.12, 22, 0.035, pal.hillFar, h);
  hills(c, w, horizon + 4, s.camX * 0.22 + 200, 14, 0.05, pal.hillNear, h);

  // kembang api (koordinat 0–1)
  for (const p of s.particles) {
    if (p.layer !== "sky") continue;
    const a = Math.min(1, p.life / 400);
    c.globalAlpha = a;
    px(c, p.x * w, p.y * horizon, 2, 2, p.color);
  }
  c.globalAlpha = 1;
}

// --------------------------------------------------------------- jalur tokoh
function tree(c: Ctx, x: number, kind: number, pal: PixelPalette) {
  const g = GROUND_Y;
  px(c, x - 1, g - 9, 3, 9, pal.trunk);
  const r = kind > 0.5 ? 7 : 6;
  disc(c, x, g - 12 - r / 2, r, pal.leafDark);
  disc(c, x - 1, g - 13 - r / 2, r - 1, pal.leaf);
  disc(c, x - 3, g - 15 - r / 2, 2, pal.leafLight);
}

function house(c: Ctx, x: number, pal: PixelPalette) {
  const g = GROUND_Y;
  px(c, x, g - 14, 24, 14, pal.wall);
  px(c, x + 18, g - 14, 6, 14, pal.wallShade);
  for (let i = 0; i < 7; i++)
    px(c, x - 2 + i * 2, g - 15 - i * 2, 28 - i * 4, 2, i % 2 ? pal.roofShade : pal.roof);
  px(c, x + 10, g - 9, 5, 9, pal.trunk);
  px(c, x + 3, g - 11, 5, 4, "#9fd8ff");
  px(c, x + 3, g - 9, 5, 1, pal.wallShade);
  px(c, x + 17, g - 11, 5, 4, "#9fd8ff");
}

function sign(c: Ctx, x: number, pal: PixelPalette, sprites: CharacterSprites) {
  const g = GROUND_Y;
  px(c, x + 6, g - 14, 2, 14, pal.trunk);
  px(c, x, g - 20, 14, 9, pal.outline);
  px(c, x + 1, g - 19, 12, 7, pal.wall);
  c.drawImage(sprites.heart, x + 3, g - 19);
}

function hall(c: Ctx, x: number, pal: PixelPalette, t: number) {
  const g = GROUND_Y;
  // badan aula + pilar
  px(c, x, g - 18, 40, 18, pal.wall);
  for (let i = 0; i < 5; i++) px(c, x + 3 + i * 8, g - 18, 3, 18, pal.wallShade);
  // atap segitiga bertingkat
  for (let i = 0; i < 6; i++)
    px(c, x - 2 + i * 3, g - 20 - i * 2, 44 - i * 6, 2, i % 2 ? pal.roofShade : pal.roof);
  px(c, x + 15, g - 11, 10, 11, pal.trunk);
  px(c, x + 15, g - 12, 10, 1, pal.gold);
  // untaian bendera kecil berkedip
  for (let i = 0; i < 8; i++) {
    const on = (Math.floor(t / 300) + i) % 2;
    px(c, x + 1 + i * 5, g - 17 + (i % 2), 3, 2, on ? pal.accent : pal.gold);
  }
}

function frame(c: Ctx, x: number, pal: PixelPalette, sprites: CharacterSprites) {
  const g = GROUND_Y;
  px(c, x + 2, g - 8, 2, 8, pal.trunk);
  px(c, x + 14, g - 8, 2, 8, pal.trunk);
  px(c, x, g - 22, 18, 15, pal.gold);
  px(c, x + 2, g - 20, 14, 11, pal.wall);
  c.drawImage(sprites.heart, x + 6, g - 18);
}

function chest(c: Ctx, x: number, pal: PixelPalette, t: number) {
  const g = GROUND_Y;
  px(c, x, g - 10, 16, 10, pal.outline);
  px(c, x + 1, g - 9, 14, 8, pal.trunk);
  px(c, x + 1, g - 9, 14, 3, pal.dirtDark);
  px(c, x + 7, g - 7, 2, 3, pal.gold);
  px(c, x + 1, g - 6, 14, 1, pal.gold);
  // kilau
  const k = Math.floor(t / 250) % 4;
  if (k < 2) px(c, x + 3 + k * 8, g - 13 - k, 1, 1, "#ffffff");
}

function castle(c: Ctx, x: number, pal: PixelPalette, t: number) {
  const g = GROUND_Y;
  const tower = (tx: number, hgt: number) => {
    px(c, tx, g - hgt, 9, hgt, pal.stone);
    px(c, tx + 6, g - hgt, 3, hgt, pal.stoneShade);
    for (let i = 0; i < 3; i++) px(c, tx + i * 3, g - hgt - 2, 2, 2, pal.stone);
    px(c, tx + 3, g - hgt + 5, 2, 3, pal.outline);
  };
  tower(x, 30);
  tower(x + 27, 30);
  px(c, x + 8, g - 22, 20, 22, pal.stone);
  px(c, x + 22, g - 22, 6, 22, pal.stoneShade);
  for (let i = 0; i < 4; i++) px(c, x + 9 + i * 5, g - 24, 3, 2, pal.stone);
  // pintu lengkung
  px(c, x + 14, g - 10, 8, 10, pal.outline);
  px(c, x + 15, g - 11, 6, 1, pal.outline);
  // bendera berkibar
  px(c, x + 17, g - 34, 1, 12, pal.outline);
  const f = Math.floor(t / 220) % 2;
  px(c, x + 18, g - 34, 6, 2, pal.accent);
  px(c, x + 18, g - 32, f ? 5 : 6, 2, pal.accent);
  px(c, x + 18, g - 30, f ? 6 : 4, 1, pal.accent);
}

function ground(c: Ctx, w: number, camX: number, pal: PixelPalette) {
  const g = GROUND_Y;
  px(c, 0, g, w, 3, pal.grass);
  px(c, 0, g + 3, w, STRIP_ROWS - g - 3, pal.dirt);
  const off = Math.floor(camX);
  for (let x = 0; x < w; x++) {
    const wx = x + off;
    if (hash(wx) > 0.72) px(c, x, g - 1, 1, 1, pal.grass);
    if (hash(wx + 5) > 0.86) px(c, x, g + 2, 1, 1, pal.grassDark);
    if (mod(wx, 7) === 0) px(c, x, g + 5 + (mod(wx, 3) === 0 ? 3 : 0), 2, 1, pal.dirtDark);
    if (mod(wx + 3, 11) === 0) px(c, x, g + 8, 1, 1, pal.dirtDark);
  }
}

/** Jalur bawah: latar, pohon (parallax), penanda, tanah, hati, tokoh, partikel. */
export function drawStrip(
  c: Ctx,
  w: number,
  s: GameState,
  pal: PixelPalette,
  sprites: CharacterSprites,
) {
  const g = GROUND_Y;
  const t = s.reduce ? 0 : s.now;
  // latar: langit bawah + bukit dekat
  px(c, 0, 0, w, STRIP_ROWS, pal.sky[pal.sky.length - 1]);
  hills(c, w, g - 4, s.camX * 0.22 + 200, 10, 0.05, pal.hillNear, g);
  // garis tepi atas jalur (bingkai layar game)
  px(c, 0, 0, w, 1, pal.outline);
  px(c, 0, 1, w, 1, pal.cloudShade);

  // pohon parallax 0,7
  const tc = s.camX * 0.7;
  const first = Math.floor((tc - 20) / 46);
  for (let i = first; i < first + Math.ceil(w / 46) + 2; i++) {
    const x = Math.round(i * 46 + hash(i) * 18 - tc);
    tree(c, x, hash(i + 40), pal);
  }

  // penanda (1x)
  const at = (wx: number) => Math.round(wx - s.camX);
  const visible = (x: number, wd: number) => x > -wd && x < w + 2;
  const L = LANDMARKS;
  if (visible(at(L.house), 30)) house(c, at(L.house), pal);
  if (visible(at(L.sign), 16)) sign(c, at(L.sign), pal, sprites);
  if (visible(at(L.hall), 44)) hall(c, at(L.hall), pal, t);
  if (visible(at(L.frame), 20)) frame(c, at(L.frame), pal, sprites);
  if (visible(at(L.chest), 18)) chest(c, at(L.chest), pal, t);
  if (visible(at(L.castle), 40)) castle(c, at(L.castle), pal, t);

  ground(c, w, s.camX, pal);

  // hati yang belum terkumpul (mengambang)
  if (s.opened)
    HEARTS.forEach((hx, i) => {
      if (s.collected.has(i)) return;
      const x = at(hx);
      if (!visible(x, 8)) return;
      const bob = Math.round(Math.sin(t / 300 + i) * 1);
      c.drawImage(sprites.heart, x, g - 30 + bob);
    });

  // tokoh: pengantin wanita (kiri) & pria; langkah mengikuti jarak tempuh
  const cx = Math.round(w * CHAR_AT);
  const moving = s.active && s.jumpAt < 0;
  const step = Math.floor(s.walk / 5) % 4;
  const frameIdx = step === 1 ? 1 : step === 3 ? 2 : 0;
  const breathe = !s.reduce && !moving && Math.floor(s.now / 600) % 2 ? 1 : 0;
  const bob = moving && step % 2 ? -1 : 0;
  const y = g - 18 - Math.round(s.jumpY) + bob;
  c.drawImage(sprites.bride[frameIdx], cx - 11, y + breathe);
  c.drawImage(sprites.groom[frameIdx === 0 ? 0 : 3 - frameIdx], cx + 1, y + breathe);
  // bayangan
  c.globalAlpha = 0.25;
  px(c, cx - 10, g, 20, 1, pal.outline);
  c.globalAlpha = 1;

  // kilau hati terkumpul
  for (const p of s.particles) {
    if (p.layer !== "strip") continue;
    px(c, p.x, p.y, 1, 1, p.color);
  }
}
