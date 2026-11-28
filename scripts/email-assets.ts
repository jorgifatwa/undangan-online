/**
 * Gambar untuk email (Gmail/Outlook tidak andal menampilkan SVG/WebP):
 *   public/email/logo.png          — logo emas (kepala email maroon), 2× retina
 *   public/email/tema-{id}.jpg     — sampul tema, lebar 360 px (tampil 180 px)
 *
 *   pnpm email:assets   (jalankan ulang bila logo/sampul tema berubah)
 */
import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/email");
fs.mkdirSync(OUT, { recursive: true });

async function main() {
  await sharp(path.join(ROOT, "public/brand/logo-emas.svg"), { density: 300 })
    .resize({ width: 440 })
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(OUT, "logo.png"));
  console.log("✓ logo.png");
  const dir = path.join(ROOT, "public/theme-thumbs");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".webp"))) {
    const id = f.replace(/\.webp$/, "");
    await sharp(path.join(dir, f))
      .resize({ width: 360 })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(OUT, `tema-${id}.jpg`));
    console.log(`✓ tema-${id}.jpg`);
  }
}
main();
