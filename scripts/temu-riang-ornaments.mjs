// Generator ornamen "Temu Riang" (lapisan hitam = mask).
// node scripts/temu-riang-ornaments.mjs src/themes/temu-riang/ornaments
import fs from "node:fs";
const out = process.argv[2];
const r = (n) => Math.round(n * 100) / 100;
const svg = (vb, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g fill="#000" stroke="#000" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

/** Titik & sudut garis singgung pada kurva kuadratik. */
function quad(p0, p1, p2, t) {
  const u = 1 - t;
  const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
  const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
  const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return [x, y, Math.atan2(dy, dx)];
}
/** Bendera segitiga tergantung di tali: alas sepanjang tali, ujung ke bawah. */
function flag(x, y, a, w, h) {
  const cx = Math.cos(a);
  const sy = Math.sin(a);
  // normal ke bawah (sisi kanan arah tali)
  const nx = -sy;
  const ny = cx;
  const sgn = ny < 0 ? -1 : 1;
  const ax = x - (cx * w) / 2;
  const ay = y - (sy * w) / 2;
  const bx = x + (cx * w) / 2;
  const by = y + (sy * w) / 2;
  const tx = x + nx * h * sgn;
  const ty = y + ny * h * sgn;
  return `M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}L${r(tx)} ${r(ty)}Z`;
}
function star(cx, cy, R, ri = R * 0.45, rot = -90) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? ri : R;
    d += `${i ? "L" : "M"}${r(cx + rr * Math.cos(rad))} ${r(cy + rr * Math.sin(rad))}`;
  }
  return d + "Z";
}
/** Potongan konfeti persegi panjang berputar. */
function rect(cx, cy, w, h, deg) {
  const t = (deg * Math.PI) / 180;
  const p = (u, v) =>
    `${r(cx + u * Math.cos(t) - v * Math.sin(t))} ${r(cy + u * Math.sin(t) + v * Math.cos(t))}`;
  return `M${p(-w / 2, -h / 2)}L${p(w / 2, -h / 2)}L${p(w / 2, h / 2)}L${p(-w / 2, h / 2)}Z`;
}
/** Pita konfeti berliku (garis). */
const squiggle = (x, y, s, deg) =>
  `<path transform="rotate(${deg} ${x} ${y})" d="M${x - 6 * s} ${y}q${1.5 * s} ${-3 * s} ${3 * s} 0t${3 * s} 0t${3 * s} 0t${3 * s} 0" fill="none" stroke-width="${r(1.3 * s)}"/>`;
const circle = (x, y, rr) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}"/>`;

/** Untaian bendera: tali (line) + bendera bergantian leaf/petal. */
function bunting(L, p0, p1, p2, n, w, h, sw = 1.4) {
  L.line += `<path d="M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}" fill="none" stroke-width="${sw}"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [x, y, a] = quad(p0, p1, p2, t);
    const d = flag(x, y, a, w, h);
    if (i % 2) L.petal += `<path d="${d}"/>`;
    else L.leaf += `<path d="${d}"/>`;
  }
}

// ---------- Sudut ATAS (300×260, pojok kiri atas) ----------
{
  const L = { leaf: "", petal: "", line: "", dot: "" };
  bunting(L, [-6, 10], [130, 82], [306, 14], 9, 26, 30);
  bunting(L, [-6, 58], [60, 132], [150, 168], 5, 22, 26, 1.2);
  // konfeti & bintang
  for (const [x, y, w, h, d] of [
    [150, 118, 9, 4, 30],
    [214, 92, 8, 3.5, -40],
    [112, 168, 7, 3, 70],
    [252, 66, 7, 3, 15],
    [178, 186, 8, 3.5, -20],
    [96, 226, 6, 3, 45],
  ])
    L.dot += `<path d="${rect(x, y, w, h, d)}"/>`;
  for (const [x, y, rr] of [
    [128, 132, 2.4],
    [196, 140, 2],
    [236, 118, 2.6],
    [150, 214, 1.8],
    [270, 96, 1.6],
    [118, 198, 1.6],
  ])
    L.dot += circle(x, y, rr);
  for (const [x, y, R] of [
    [176, 112, 6],
    [134, 192, 4.6],
    [262, 128, 4],
  ])
    L.petal += `<path d="${star(x, y, R)}"/>`;
  L.line += squiggle(224, 160, 1.3, -25) + squiggle(110, 112, 1.1, 30);
  for (const k of ["leaf", "petal", "line", "dot"])
    fs.writeFileSync(`${out}/corner-${k}.svg`, svg("0 0 300 260", L[k]));
}

// ---------- Sudut BAWAH (300×260, pojok kiri bawah, tanah di y=260): polaroid & pita ----------
{
  const L = { leaf: "", petal: "", line: "", dot: "" };
  /** Bingkai polaroid miring: bingkai (line) + area foto (leaf/petal) + matahari & gunung. */
  function polaroid(cx, cy, w, deg, tone) {
    const h = w * 1.18;
    const g = `transform="rotate(${deg} ${cx} ${cy})"`;
    const x = cx - w / 2;
    const y = cy - h / 2;
    const pw = w - 12;
    const ph = pw * 0.92;
    L.line += `<rect ${g} x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="3" fill="none" stroke-width="1.6"/>`;
    L[tone] +=
      `<rect ${g} x="${r(x + 6)}" y="${r(y + 6)}" width="${r(pw)}" height="${r(ph)}" rx="1.5" fill-opacity="0.35" stroke="none"/>`;
    // gunung & matahari di dalam foto
    const by = y + 6 + ph;
    L[tone] +=
      `<path ${g} d="M${r(x + 6)} ${r(by)}L${r(x + 6 + pw * 0.35)} ${r(by - ph * 0.45)}L${r(x + 6 + pw * 0.55)} ${r(by - ph * 0.22)}L${r(x + 6 + pw * 0.72)} ${r(by - ph * 0.4)}L${r(x + 6 + pw)} ${r(by)}Z" stroke="none"/>`;
    L.dot += `<circle ${g} cx="${r(x + 6 + pw * 0.74)}" cy="${r(y + 6 + ph * 0.28)}" r="${r(pw * 0.09)}"/>`;
    // garis tulisan di bawah foto
    L.line += `<path ${g} d="M${r(x + 10)} ${r(y + h - 8)}H${r(x + w * 0.62)}" fill="none" stroke-width="1.2"/>`;
  }
  polaroid(64, 196, 74, -12, "leaf");
  polaroid(132, 212, 66, 9, "petal");
  // pita spiral
  L.line += `<path d="M178 258C176 236 206 232 204 214C202 196 176 200 184 182C192 166 214 176 220 160" fill="none" stroke-width="1.6"/>`;
  L.line += `<path d="M246 258C252 240 230 230 240 214C250 198 270 210 272 194" fill="none" stroke-width="1.3"/>`;
  // konfeti & bintang
  for (const [x, y, w, h, d] of [
    [214, 236, 8, 3.5, 25],
    [30, 118, 7, 3, -35],
    [168, 150, 8, 3.5, 60],
    [272, 226, 7, 3, -15],
    [104, 132, 6, 3, 10],
  ])
    L.dot += `<path d="${rect(x, y, w, h, d)}"/>`;
  for (const [x, y, rr] of [
    [196, 196, 2.2],
    [262, 172, 2],
    [146, 128, 1.8],
    [20, 160, 2],
    [286, 248, 1.6],
  ])
    L.dot += circle(x, y, rr);
  for (const [x, y, R] of [
    [228, 190, 5.5],
    [84, 116, 4.2],
    [282, 206, 3.8],
  ])
    L.petal += `<path d="${star(x, y, R)}"/>`;
  L.line += squiggle(150, 112, 1.2, -20) + squiggle(250, 140, 1.1, 35);
  for (const k of ["leaf", "petal", "line", "dot"])
    fs.writeFileSync(`${out}/bottom-${k}.svg`, svg("0 0 300 260", L[k]));
}

// ---------- Pembatas (260×56): untaian bendera mini + bintang ----------
{
  const D = { leaf: "", petal: "", line: "", dot: "" };
  bunting(D, [10, 14], [130, 40], [250, 14], 9, 14, 15, 1.1);
  // leaf = tali + semua bendera (satu warna), flower = bintang & titik
  const leaf = D.line + D.leaf + D.petal;
  let flower = `<path d="${star(26, 40, 4.5)}"/><path d="${star(234, 40, 4.5)}"/>`;
  flower += circle(6, 14, 2) + circle(254, 14, 2);
  fs.writeFileSync(`${out}/divider-leaf.svg`, svg("0 0 260 56", leaf));
  fs.writeFileSync(`${out}/divider-flower.svg`, svg("0 0 260 56", flower));
}

// ---------- Konfeti jatuh di sampul (ubin 300×300, diulang vertikal) ----------
for (const [name, seed] of [
  ["confetti-a", 7],
  ["confetti-b", 19],
]) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let body = "";
  for (let i = 0; i < 16; i++) {
    const x = 10 + rnd() * 280;
    const y = 10 + rnd() * 280;
    const k = rnd();
    if (k < 0.5) body += `<path d="${rect(x, y, 7 + rnd() * 4, 3 + rnd() * 1.5, rnd() * 180)}"/>`;
    else if (k < 0.8) body += circle(x, y, 1.8 + rnd() * 1.6);
    else body += `<path d="${star(x, y, 4 + rnd() * 2)}"/>`;
  }
  fs.writeFileSync(`${out}/${name}.svg`, svg("0 0 300 300", body));
}
console.log("ok", fs.readdirSync(out).join(" "));
