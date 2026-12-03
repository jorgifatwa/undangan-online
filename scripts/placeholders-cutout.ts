/**
 * Foto stiker tanpa latar untuk Pita Krayon (ultah-child-cutout.webp) dari
 * potret pemilik (undangan-jorgi-estetik/catin-wanita-oval.webp). Latar dihapus
 * DI PERANGKAT dengan Apple Vision (scripts/cutout-vision.swift, macOS 14+).
 *
 *   pnpm placeholders:cutout
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import sharp from "sharp";

const JORGI_PHOTOS =
  process.env.JORGI_PHOTOS ?? path.join(process.cwd(), "../undangan-jorgi-estetik/public/images");
const SRC = path.join(JORGI_PHOTOS, "catin-wanita-oval.webp");
const OUT = path.join(process.cwd(), "public/placeholders/photos/ultah-child-cutout.webp");

async function main() {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cutout-")), "cutout.png");
  execFileSync("swift", [path.join(process.cwd(), "scripts/cutout-vision.swift"), SRC, tmp], {
    stdio: "inherit",
  });
  await sharp(tmp)
    .trim()
    .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(OUT);
  const m = await sharp(OUT).metadata();
  console.log(`✓ ${path.relative(process.cwd(), OUT)} ${m.width}x${m.height} alpha:${m.hasAlpha}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
