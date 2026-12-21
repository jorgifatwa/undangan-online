// Generator ornamen "Lentera Kecil" (lapisan hitam = mask). node lentera-orn.mjs <outDir>
import fs from "node:fs";
const out = process.argv[2];
const r = (n) => Math.round(n * 100) / 100;
const svg = (vb, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g fill="#000" stroke="#000" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

function star(cx, cy, R, ri = R * 0.45, rot = -90) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? ri : R;
    d += `${i ? "L" : "M"}${r(cx + rr * Math.cos(rad))} ${r(cy + rr * Math.sin(rad))}`;
  }
  return d + "Z";
}
function crescent(cx, cy, R, k = 1.3, tilt = -25) {
  // bulan sabit terbuka ke kanan: busur luar setengah lingkaran (kiri), busur dalam lebih datar
  const t = (tilt * Math.PI) / 180;
  const p = (x, y) => [
    r(cx + x * Math.cos(t) - y * Math.sin(t)),
    r(cy + x * Math.sin(t) + y * Math.cos(t)),
  ];
  const [ax, ay] = p(0, -R);
  const [bx, by] = p(0, R);
  return `M${ax} ${ay}A${R} ${R} 0 0 0 ${bx} ${by}A${r(R * k)} ${r(R * k)} 0 0 1 ${ax} ${ay}Z`;
}
/** Lentera (fanous) tergantung: puncak tali di (cx, y), skala s. Mengembalikan lapisan. */
function lantern(cx, y, s, tassel = true) {
  const X = (v) => r(cx + v * s);
  const Y = (v) => r(y + v * s);
  const cap = `<path d="M${X(-10)} ${Y(14)}Q${X(-9)} ${Y(5)} ${X(0)} ${Y(3)}Q${X(9)} ${Y(5)} ${X(10)} ${Y(14)}Z"/><rect x="${X(-12.5)}" y="${Y(13.5)}" width="${r(25 * s)}" height="${r(3.2 * s)}" rx="${r(1.2 * s)}"/><circle cx="${X(0)}" cy="${Y(1)}" r="${r(2.4 * s)}" fill="none" stroke-width="${r(1.4 * s)}"/>`;
  const base = `<path d="M${X(-12)} ${Y(47)}L${X(12)} ${Y(47)}L${X(7)} ${Y(53)}L${X(-7)} ${Y(53)}Z"/>${tassel ? `<circle cx="${X(0)}" cy="${Y(60)}" r="${r(2 * s)}"/>` : ""}`;
  const body = `M${X(-11.5)} ${Y(17)}L${X(-15)} ${Y(31)}L${X(-11.5)} ${Y(47)}L${X(11.5)} ${Y(47)}L${X(15)} ${Y(31)}L${X(11.5)} ${Y(17)}Z`;
  const glass = `<path d="${body}" fill-opacity="0.5" stroke="none"/><path d="M${X(-6)} ${Y(22)}Q${X(0)} ${Y(18)} ${X(6)} ${Y(22)}L${X(6)} ${Y(42)}L${X(-6)} ${Y(42)}Z" fill-opacity="0.55" stroke="none"/>`;
  const frame = `<path d="${body}" fill="none" stroke-width="${r(1.3 * s)}"/><path d="M${X(0)} ${Y(17)}L${X(0)} ${Y(47)}M${X(-15)} ${Y(31)}L${X(15)} ${Y(31)}" fill="none" stroke-width="${r(0.8 * s)}"/>${tassel ? `<path d="M${X(0)} ${Y(53)}L${X(0)} ${Y(58)}" fill="none" stroke-width="${r(1 * s)}"/>` : ""}`;
  return { leaf: cap + base, petal: glass, line: frame };
}

// ---------- Sudut ATAS (300×260, pojok kiri atas) ----------
{
  const L = { leaf: "", petal: "", line: "", dot: "" };
  // untaian tali melengkung di tepi atas + manik
  L.line += `<path d="M-4 8C60 26 150 30 304 10" fill="none" stroke-width="1.6"/>`;
  for (const [x, yy] of [
    [24, 14.6],
    [96, 24],
    [168, 25.3],
    [240, 18.6],
  ])
    L.dot += `<circle cx="${x}" cy="${yy}" r="2.6"/>`;
  const hang = [
    [52, 17, 78, 1.05],
    [132, 26, 112, 1.25],
    [214, 21, 46, 0.85],
  ];
  for (const [x, top, len, s] of hang) {
    L.line += `<path d="M${x} ${top}L${x} ${top + len}" fill="none" stroke-width="1"/>`;
    const p = lantern(x, top + len, s);
    L.leaf += p.leaf;
    L.petal += p.petal;
    L.line += p.line;
  }
  // bintang tergantung
  for (const [x, top, len, R] of [
    [92, 23.5, 44, 7],
    [176, 25, 92, 6],
    [258, 15, 30, 5.5],
  ]) {
    L.line += `<path d="M${x} ${top}L${x} ${top + len}" fill="none" stroke-width="0.8"/>`;
    L.petal += `<path d="${star(x, top + len + R, R)}"/>`;
  }
  // bulan sabit kecil + taburan titik
  L.dot += `<path d="${crescent(28, 120, 11)}"/>`;
  for (const [x, yy, rr] of [
    [70, 70, 1.6],
    [112, 60, 1.3],
    [160, 150, 1.5],
    [196, 96, 1.2],
    [36, 170, 1.4],
    [240, 80, 1.6],
    [100, 200, 1.1],
    [272, 60, 1.2],
  ])
    L.dot += `<circle cx="${x}" cy="${yy}" r="${rr}"/>`;
  for (const [x, yy, R] of [
    [100, 120, 3.2],
    [250, 130, 2.8],
    [182, 205, 2.6],
  ])
    L.dot += `<path d="${star(x, yy, R, R * 0.42)}"/>`;
  for (const k of ["leaf", "petal", "line", "dot"])
    fs.writeFileSync(`${out}/corner-${k}.svg`, svg("0 0 300 260", L[k]));
}

// ---------- Sudut BAWAH (300×260, pojok kiri bawah, tanah di y=260) ----------
{
  const L = { leaf: "", petal: "", line: "", dot: "" };
  // siluet masjid kecil: dinding, kubah bawang, menara
  const dome = "M28 196C28 168 50 150 74 140C98 150 120 168 120 196Z";
  L.leaf += `<path d="M0 196H140V260H0Z" fill-opacity="0.22" stroke="none"/><path d="${dome}" fill-opacity="0.3" stroke="none"/><path d="M152 136H170V260H152Z" fill-opacity="0.26" stroke="none"/><path d="M149 136C149 124 161 114 161 108C161 114 173 124 173 136Z" fill-opacity="0.34" stroke="none"/>`;
  L.line += `<path d="${dome}" fill="none" stroke-width="1.4"/><path d="M74 140L74 128" fill="none" stroke-width="1.2"/><path d="M0 196H140M152 136H170M149 136C149 124 161 114 161 108C161 114 173 124 173 136" fill="none" stroke-width="1.2"/><path d="M152 170H170M152 206H170" fill="none" stroke-width="0.9"/>`;
  L.dot += `<path d="${crescent(76, 121, 6, 1.35, -10)}"/><path d="${crescent(162, 101, 4.4, 1.35, -10)}"/>`;
  // jendela lengkung bercahaya
  for (const x of [22, 62, 102]) {
    const w = 16;
    L.petal += `<path d="M${x} 250V222C${x} 212 ${x + w} 212 ${x + w} 222V250Z" fill-opacity="0.6" stroke="none"/>`;
    L.line += `<path d="M${x} 250V222C${x} 212 ${x + w} 212 ${x + w} 222V250" fill="none" stroke-width="1"/>`;
  }
  // lentera berdiri di tanah
  const p = lantern(222, 204, 1.05, false);
  L.leaf += p.leaf;
  L.petal += p.petal;
  L.line += p.line;
  L.line += `<path d="M196 259.2H300" fill="none" stroke-width="1.2"/>`;
  // bintang & titik di langit
  for (const [x, yy, R] of [
    [210, 120, 5.5],
    [262, 160, 3.4],
    [120, 110, 3],
    [246, 92, 2.6],
  ])
    L.petal += `<path d="${star(x, yy, R)}"/>`;
  for (const [x, yy, rr] of [
    [186, 150, 1.5],
    [36, 130, 1.4],
    [278, 120, 1.2],
    [100, 92, 1.1],
    [284, 236, 1.3],
    [280, 210, 1.5],
  ])
    L.dot += `<circle cx="${x}" cy="${yy}" r="${rr}"/>`;
  for (const k of ["leaf", "petal", "line", "dot"])
    fs.writeFileSync(`${out}/bottom-${k}.svg`, svg("0 0 300 260", L[k]));
}

// ---------- Pembatas (260×56): garis + belah ketupat, bulan sabit & bintang ----------
{
  let leaf = `<path d="M18 30H104M156 30H242" fill="none" stroke-width="1.1"/>`;
  for (const x of [40, 72, 188, 220])
    leaf += `<path d="M${x} 26L${x + 4} 30L${x} 34L${x - 4} 30Z"/>`;
  for (const x of [14, 246]) leaf += `<circle cx="${x}" cy="30" r="2"/>`;
  let flower = `<path d="${crescent(124, 28, 13, 1.35, -20)}"/><path d="${star(141, 22, 6)}"/>`;
  for (const [x, yy, R] of [
    [108, 14, 2.6],
    [152, 40, 2.4],
    [96, 38, 2],
    [164, 16, 2.2],
  ])
    flower += `<path d="${star(x, yy, R, R * 0.42)}"/>`;
  fs.writeFileSync(`${out}/divider-leaf.svg`, svg("0 0 260 56", leaf));
  fs.writeFileSync(`${out}/divider-flower.svg`, svg("0 0 260 56", flower));
}
console.log("ok", fs.readdirSync(out).join(" "));
