// Generator gambar adegan 3D "Gapura Senja" (lapisan hitam = mask, diwarnai token).
// node scripts/gapura-senja-art.mjs src/themes/gapura-senja/art
//
// Setiap gapura terdiri dari 3 lapisan yang ditumpuk di posisi sama:
//   *-fill  : badan gapura (pilar + lengkung, lubang tengah transparan)
//   *-line  : ukiran (tepi dalam, alur pilar, manik-manik, batu kunci)
//   *-bloom : bunga (roset, untaian bunga)
import fs from "node:fs";

const out = process.argv[2];
if (!out) throw new Error("pakai: node scripts/gapura-senja-art.mjs <folder>");
fs.mkdirSync(out, { recursive: true });

const r = (n) => Math.round(n * 10) / 10;
const svg = (vb, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g fill="#000" stroke="#000" stroke-linejoin="round" stroke-linecap="round"${extra}>${body}</g></svg>`;
const write = (name, s) => fs.writeFileSync(`${out}/${name}.svg`, s);
const circle = (x, y, rr) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}" stroke="none"/>`;
const line = (x1, y1, x2, y2, w = 2) =>
  `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" fill="none" stroke-width="${w}"/>`;

/** Titik pada kurva kubik. */
function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [0, 1].map(
    (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k],
  );
}

/** Bunga lima kelopak (kelopak elips berputar + putik berlubang). */
function rosette(cx, cy, R, petals = 5, rot = -90) {
  let d = "";
  for (let i = 0; i < petals; i++) {
    const a = rot + (i * 360) / petals;
    d += `<ellipse cx="${r(cx)}" cy="${r(cy - R * 0.55)}" rx="${r(R * 0.42)}" ry="${r(R * 0.55)}" transform="rotate(${r(a + 90)} ${r(cx)} ${r(cy)})" stroke="none"/>`;
  }
  return d + circle(cx, cy, R * 0.22);
}
/** Daun runcing dari (x,y) ke arah sudut a. */
function leaf(x, y, len, a, w = 0.36) {
  const t = (a * Math.PI) / 180;
  const ex = x + len * Math.cos(t);
  const ey = y + len * Math.sin(t);
  const nx = -Math.sin(t) * len * w;
  const ny = Math.cos(t) * len * w;
  const mx = (x + ex) / 2;
  const my = (y + ey) / 2;
  return `<path d="M${r(x)} ${r(y)}Q${r(mx + nx)} ${r(my + ny)} ${r(ex)} ${r(ey)}Q${r(mx - nx)} ${r(my - ny)} ${r(x)} ${r(y)}Z" stroke="none"/>`;
}

// ---------------------------------------------------------------------------
// Gapura A — lengkung runcing, pilar beralur, manik-manik, roset di kapital.
// ---------------------------------------------------------------------------
{
  const VB = "0 0 400 700";
  const oL = [14, 270];
  const oR = [386, 270];
  const apex = [200, 22];
  const o1 = [
    [14, 140],
    [120, 72],
  ];
  const o2 = [
    [280, 72],
    [386, 140],
  ];
  const fill =
    `<path fill-rule="evenodd" stroke="none" d="` +
    `M8 700L8 300L2 292L2 278L${oL[0]} ${oL[1]}` +
    `C${o1[0]} ${o1[1]} ${apex}C${o2[0]} ${o2[1]} ${oR}` +
    `L398 278L398 292L392 300L392 700Z` +
    `M80 700L80 312C80 192 150 124 200 96C250 124 320 192 320 312L320 700Z"/>`;
  write("arch-a-fill", svg(VB, fill));

  let ln = "";
  // tepi dalam (dua garis)
  ln += `<path d="M92 700L92 314C92 202 156 140 200 112C244 140 308 202 308 314L308 700" fill="none" stroke-width="3"/>`;
  ln += `<path d="M34 700L34 300C34 170 130 96 200 50C270 96 366 170 366 300L366 700" fill="none" stroke-width="2"/>`;
  // manik-manik di sepanjang lengkung luar
  for (let i = 1; i < 14; i++) {
    const t = i / 14;
    const [x, y] = cubic(oL, o1[0], o1[1], apex, t);
    ln += circle(x + 10 * (1 - t), y + 9, 3.2);
    const [x2, y2] = cubic(apex, o2[0], o2[1], oR, t);
    ln += circle(x2 - 10 * t, y2 + 9, 3.2);
  }
  // alur pilar & pita kapital/alas
  for (const x0 of [8, 320]) {
    for (const dx of [24, 36, 48]) ln += line(x0 + dx, 340, x0 + dx, 640, 2.4);
    ln += `<rect x="${x0}" y="318" width="72" height="8" stroke="none"/>`;
    ln += `<rect x="${x0}" y="652" width="72" height="8" stroke="none"/>`;
    ln += `<rect x="${x0 - 4}" y="672" width="80" height="12" stroke="none"/>`;
  }
  // batu kunci berbentuk wajik
  ln += `<path d="M200 44L214 66L200 88L186 66Z" stroke="none"/>`;
  write("arch-a-line", svg(VB, ln));

  let bl = "";
  bl += rosette(44, 290, 22) + rosette(356, 290, 22);
  bl += rosette(200, 128, 16, 6);
  for (const [x, s] of [
    [44, 1],
    [356, -1],
  ]) {
    bl += leaf(x + 14 * s, 300, 30, s > 0 ? 20 : 160);
    bl += leaf(x - 10 * s, 302, 26, s > 0 ? 130 : 50);
  }
  bl += leaf(186, 134, 26, 160) + leaf(214, 134, 26, 20);
  write("arch-a-bloom", svg(VB, bl));
}

// ---------------------------------------------------------------------------
// Gapura B — lengkung setengah lingkaran, susunan batu, untaian bunga menjuntai.
// ---------------------------------------------------------------------------
{
  const VB = "0 0 400 700";
  const fill =
    `<path fill-rule="evenodd" stroke="none" d="` +
    `M10 700L10 250A190 190 0 0 1 390 250L390 700Z` +
    `M74 700L74 262A126 126 0 0 1 326 262L326 700Z"/>`;
  write("arch-b-fill", svg(VB, fill));

  let ln = "";
  ln += `<path d="M86 700L86 262A114 114 0 0 1 314 262L314 700" fill="none" stroke-width="3"/>`;
  // batu lengkung (garis radial)
  for (let i = 1; i < 12; i++) {
    const a = Math.PI + (i * Math.PI) / 12;
    const c = [200, 262];
    ln += line(
      c[0] + 128 * Math.cos(a),
      c[1] + 128 * Math.sin(a),
      c[0] + 188 * Math.cos(a),
      c[1] + 188 * Math.sin(a),
      2.4,
    );
  }
  // susunan bata pilar
  for (const x0 of [10, 326]) {
    for (let y = 290; y < 690; y += 36) {
      ln += line(x0, y, x0 + 64, y, 2);
      const off = (y / 36) % 2 ? 22 : 42;
      ln += line(x0 + off, y, x0 + off, y + 36, 2);
    }
  }
  ln += `<path d="M180 72L200 60L220 72L216 96L184 96Z" stroke="none"/>`;
  write("arch-b-line", svg(VB, ln));

  let bl = "";
  // untaian bunga menjuntai (kurva kuadratik) + juntaian di kedua ujung
  const p0 = [86, 270];
  const p1 = [200, 400];
  const p2 = [314, 270];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    bl += i % 2 ? leaf(x, y, 18, i < 6 ? 60 : 120) : rosette(x, y, 11 + (i === 6 ? 4 : 0));
  }
  for (const x of [86, 314]) {
    for (let k = 0; k < 4; k++) bl += rosette(x, 300 + k * 26, 9 - k);
  }
  // mahkota bunga di puncak
  bl += rosette(200, 54, 18, 6) + rosette(168, 70, 12) + rosette(232, 70, 12);
  bl += leaf(150, 76, 26, 200) + leaf(250, 76, 26, -20);
  write("arch-b-bloom", svg(VB, bl));
}

// ---------------------------------------------------------------------------
// Semak bunga di tepi lorong (dua lapisan: daun & bunga).
// ---------------------------------------------------------------------------
{
  const VB = "0 0 200 150";
  let f = `<path stroke="none" d="M6 150C2 110 26 84 52 80C60 46 100 34 124 56C150 40 190 66 186 104C198 116 198 140 194 150Z"/>`;
  const leaves = [
    [30, 92, 34, 220],
    [60, 70, 30, 250],
    [100, 50, 30, 270],
    [140, 62, 30, 300],
    [176, 90, 30, 320],
    [16, 120, 28, 190],
    [190, 122, 26, 350],
  ];
  for (const [x, y, l, a] of leaves) f += leaf(x, y, l, a);
  write("shrub-fill", svg(VB, f));
  let b = "";
  for (const [x, y, s] of [
    [48, 96, 11],
    [92, 70, 13],
    [134, 82, 11],
    [166, 108, 10],
    [70, 120, 9],
    [116, 112, 10],
  ])
    b += rosette(x, y, s);
  write("shrub-bloom", svg(VB, b));
}

// ---------------------------------------------------------------------------
// Lentera gantung & kelopak.
// ---------------------------------------------------------------------------
write(
  "lantern",
  svg(
    "0 0 60 120",
    line(30, 0, 30, 22, 2) +
      `<path stroke="none" d="M18 22L42 22L46 30L14 30Z"/>` +
      `<path stroke="none" fill-rule="evenodd" d="M14 32C4 46 4 74 14 88L46 88C56 74 56 46 46 32Z M22 40C16 52 16 68 22 80L28 80L28 40Z M38 40L32 40L32 80L38 80C44 68 44 52 38 40Z"/>` +
      `<path stroke="none" d="M16 90L44 90L40 98L20 98Z"/>` +
      line(30, 98, 30, 116, 2.4) +
      circle(30, 117, 3),
  ),
);
write("petal", svg("0 0 20 24", `<path stroke="none" d="M10 0C18 6 20 15 10 24C0 15 2 6 10 0Z"/>`));

console.log("gambar Gapura Senja ditulis ke", out);
