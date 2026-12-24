/**
 * Kertas Kopi — tepi kertas sobek orisinal (lapisan hitam = kertas; dipakai
 * sebagai CSS mask, tersambung mulus bila diulang mendatar).
 *   node scripts/kertas-kopi-art.mjs → src/themes/kertas-kopi/art/tear.svg
 */
import fs from "node:fs";

let seed = 20261224;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

const W = 240;
const H = 18;
const pts = [[0, 9]];
let x = 0;
while (x < W - 10) {
  x += 3 + rnd() * 7;
  // gigi kecil tajam + gelombang lebar → kesan sobekan tangan
  const wave = Math.sin((x / W) * Math.PI * 4) * 2.2;
  pts.push([x, 9 + wave + (rnd() - 0.5) * 9]);
}
pts.push([W, 9]);
const d =
  `M0 ${H} ` +
  pts
    .map(([px, py]) => `L${px.toFixed(1)} ${Math.min(H - 2, Math.max(1, py)).toFixed(1)}`)
    .join(" ") +
  ` L${W} ${H} Z`;
fs.writeFileSync(
  "src/themes/kertas-kopi/art/tear.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>\n`,
);
console.log("✓ tear.svg", pts.length, "titik");
