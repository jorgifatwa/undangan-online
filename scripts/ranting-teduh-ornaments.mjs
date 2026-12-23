// Generator ornamen "Ranting Teduh" (lapisan hitam = mask).
// node scripts/ranting-teduh-ornaments.mjs src/themes/ranting-teduh/ornaments
import fs from "node:fs";
const out = process.argv[2];
const r = (n) => Math.round(n * 100) / 100;
const svg = (vb, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g fill="#000" stroke="#000" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

/** Titik pada kurva Bezier kubik. */
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ];
}
/** Sudut garis singgung (derajat) pada kurva Bezier kubik. */
function bezAngle(p0, p1, p2, p3, t) {
  const [x1, y1] = bez(p0, p1, p2, p3, Math.max(0, t - 0.01));
  const [x2, y2] = bez(p0, p1, p2, p3, Math.min(1, t + 0.01));
  return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
}
const cpath = (p0, p1, p2, p3) =>
  `M${r(p0[0])} ${r(p0[1])}C${r(p1[0])} ${r(p1[1])} ${r(p2[0])} ${r(p2[1])} ${r(p3[0])} ${r(p3[1])}`;

/** Daun lancip (zaitun): pangkal di (x, y), panjang L, lebar W, arah ang. */
function leaf(x, y, L, W, ang) {
  const t = (ang * Math.PI) / 180;
  const p = (u, v) => [
    r(x + u * Math.cos(t) - v * Math.sin(t)),
    r(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const [ax, ay] = p(L, 0);
  const [c1x, c1y] = p(L * 0.35, -W);
  const [c2x, c2y] = p(L * 0.75, -W * 0.6);
  const [c3x, c3y] = p(L * 0.75, W * 0.6);
  const [c4x, c4y] = p(L * 0.35, W);
  return `M${r(x)} ${r(y)}C${c1x} ${c1y} ${c2x} ${c2y} ${ax} ${ay}C${c3x} ${c3y} ${c4x} ${c4y} ${r(x)} ${r(y)}Z`;
}
/** Bunga kecil lima kelopak lancip (melati) di (cx, cy), kelopak berjarak dari pusat. */
function blossom(cx, cy, R, rot = 0) {
  let d = "";
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72;
    const t = (a * Math.PI) / 180;
    d += leaf(cx + R * 0.2 * Math.cos(t), cy + R * 0.2 * Math.sin(t), R * 0.85, R * 0.34, a);
  }
  return d;
}
const circle = (x, y, rr) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}"/>`;

// ---------- Sudut (300×260, pojok kiri atas; bawah = cermin vertikal kerangka) ----------
{
  const L = { leaf: "", petal: "", line: "", dot: "" };

  // garis lengkung ganda tipis (bingkai halus)
  L.line += `<path d="M-4 236C40 120 120 40 296 -4" fill="none" stroke-width="0.9" stroke-opacity="0.55"/>`;
  L.line += `<path d="M-4 252C52 132 136 52 306 6" fill="none" stroke-width="0.6" stroke-opacity="0.4"/>`;

  // Ranting utama zaitun: dari pojok ke kanan bawah melengkung
  const A = [
    [-6, 18],
    [70, 18],
    [150, 46],
    [236, 34],
  ];
  L.line += `<path d="${cpath(...A)}" fill="none" stroke-width="1.6"/>`;
  for (let i = 0; i < 9; i++) {
    const t = 0.1 + i * 0.1;
    const [x, y] = bez(...A, t);
    const ang = bezAngle(...A, t);
    const len = 30 - i * 1.8;
    const side = i % 2 ? 1 : -1;
    const la = ang + side * 42;
    L.leaf += `<path d="${leaf(x, y, len, len * 0.24, la)}"/>`;
  }
  // daun ujung
  {
    const [x, y] = bez(...A, 1);
    L.leaf += `<path d="${leaf(x, y, 22, 5, bezAngle(...A, 0.98) - 6)}"/>`;
  }

  // Ranting kayu putih (eucalyptus): menurun dari pojok, daun bundar
  const B = [
    [-6, 30],
    [24, 70],
    [30, 130],
    [18, 196],
  ];
  L.line += `<path d="${cpath(...B)}" fill="none" stroke-width="1.4"/>`;
  for (let i = 0; i < 7; i++) {
    const t = 0.12 + i * 0.13;
    const [x, y] = bez(...B, t);
    const R = 11 - i * 0.9;
    const side = i % 2 ? 1 : -1;
    const ang = (bezAngle(...B, t) + side * 70) * (Math.PI / 180);
    const cx = x + (R + 1) * Math.cos(ang);
    const cy = y + (R + 1) * Math.sin(ang);
    L.leaf += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill-opacity="0.42" stroke="none"/>`;
    L.line += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill="none" stroke-width="0.9"/><path d="M${r(x)} ${r(y)}L${r(cx + R * 0.6 * Math.cos(ang))} ${r(cy + R * 0.6 * Math.sin(ang))}" fill="none" stroke-width="0.6"/>`;
  }

  // Tangkai halus kedua di antara keduanya, dengan bunga kecil
  const C = [
    [4, 26],
    [50, 50],
    [86, 90],
    [104, 128],
  ];
  L.line += `<path d="${cpath(...C)}" fill="none" stroke-width="0.9"/>`;
  const blossoms = [
    [104, 128, 12, 10],
    [72, 70, 9, 40],
    [120, 100, 8, 0],
    [44, 104, 8.5, 20],
    [146, 62, 7, 30],
  ];
  for (const [x, y, R, rot] of blossoms) {
    L.petal += `<path d="${blossom(x, y, R, rot)}"/>`;
    L.dot += circle(x, y, R * 0.22);
  }
  // tangkai kecil: dari titik pada ranting C ke tiap bunga (kecuali ujung)
  for (const [[x, y], t] of [
    [blossoms[1], 0.42],
    [blossoms[2], 0.75],
    [blossoms[3], 0.3],
  ]) {
    const [sx, sy] = bez(...C, t);
    L.line += `<path d="M${r(sx)} ${r(sy)}Q${r((sx + x) / 2)} ${r(Math.min(sy, y) + 4)} ${r(x)} ${r(y)}" fill="none" stroke-width="0.7"/>`;
  }
  {
    const [sx, sy] = bez(...A, 0.62);
    const [x, y] = blossoms[4];
    L.line += `<path d="M${r(sx)} ${r(sy)}Q${r(sx + 6)} ${r((sy + y) / 2)} ${r(x)} ${r(y)}" fill="none" stroke-width="0.7"/>`;
  }

  // Beri & taburan titik
  for (const [x, y, rr] of [
    [176, 58, 3.2],
    [184, 66, 2.6],
    [170, 68, 2.4],
    [60, 150, 2.8],
    [52, 158, 2.2],
    [66, 160, 2],
  ])
    L.dot += circle(x, y, rr);
  L.line += `<path d="M162 44L176 58M162 44L170 68M162 44L184 66M40 140L60 150M40 140L52 158M40 140L66 160" fill="none" stroke-width="0.6"/>`;
  for (const [x, y, rr] of [
    [214, 70, 1.4],
    [252, 56, 1.1],
    [138, 150, 1.3],
    [96, 176, 1.1],
    [30, 222, 1.2],
    [196, 102, 1],
    [270, 28, 1.2],
  ])
    L.dot += circle(x, y, rr);

  for (const k of ["leaf", "petal", "line", "dot"])
    fs.writeFileSync(`${out}/corner-${k}.svg`, svg("0 0 300 260", L[k]));
}

// ---------- Pembatas (260×56): dua ranting zaitun bertemu + bunga kecil ----------
{
  let leafLayer = `<path d="M12 30C48 30 84 24 118 28M248 30C212 30 176 24 142 28" fill="none" stroke-width="1.1"/>`;
  const S = [
    [24, 30],
    [56, 28],
    [88, 26],
    [112, 28],
  ];
  for (let i = 0; i < 6; i++) {
    const t = 0.12 + i * 0.15;
    const [x, y] = bez(...S, t);
    const side = i % 2 ? 1 : -1;
    const len = 9 + i * 0.9;
    leafLayer += `<path d="${leaf(x, y, len, len * 0.26, side * 40 - 8)}"/>`;
    // cermin kanan
    leafLayer += `<path d="${leaf(260 - x, y, len, len * 0.26, 180 - (side * 40 - 8))}"/>`;
  }
  leafLayer += circle(8, 30, 1.8) + circle(252, 30, 1.8);
  let flower = `<path d="${blossom(130, 28, 13, -18)}"/>`;
  flower += `<circle cx="130" cy="28" r="2.6" fill="none" stroke-width="1"/>`;
  for (const [x, y] of [
    [114, 16],
    [146, 40],
    [146, 16],
    [114, 40],
  ])
    flower += circle(x, y, 1.4);
  fs.writeFileSync(`${out}/divider-leaf.svg`, svg("0 0 260 56", leafLayer));
  fs.writeFileSync(`${out}/divider-flower.svg`, svg("0 0 260 56", flower));
}
console.log("ok", fs.readdirSync(out).join(" "));
