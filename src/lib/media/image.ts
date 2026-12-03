import "server-only";

import sharp from "sharp";

import { GIF_MAX_FRAMES, GIF_MAX_SIDE, MAX_PHOTO_SIDE } from "./limits";

export class MediaError extends Error {}

/**
 * Foto → WebP terkompresi. Orientasi EXIF diterapkan lalu SEMUA metadata
 * (EXIF/GPS/lokasi) dibuang (sharp tidak menyalin metadata kecuali diminta).
 * Gambar > 8000 px di salah satu sisi atau > 64 MP ditolak sebelum di-decode penuh.
 */
export async function processPhoto(input: Buffer, maxSide: number) {
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_PHOTO_SIDE * MAX_PHOTO_SIDE }).metadata();
  } catch {
    throw new MediaError("File foto rusak atau tidak bisa dibaca.");
  }
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (!w || !h) throw new MediaError("Ukuran foto tidak terbaca.");
  if (w > MAX_PHOTO_SIDE || h > MAX_PHOTO_SIDE)
    throw new MediaError(
      `Foto terlalu besar (${w}×${h} px). Maksimal ${MAX_PHOTO_SIDE} px per sisi.`,
    );
  if (w * h > 64_000_000) throw new MediaError("Foto terlalu besar (lebih dari 64 megapiksel).");

  try {
    const { data, info } = await sharp(input, { limitInputPixels: 64_000_000 })
      .rotate()
      .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    // Ada piksel transparan? (PNG/WebP tanpa latar → tema bisa memakai efek stiker siluet)
    const alpha = info.channels === 4 && !(await sharp(data).stats()).isOpaque;
    return { data, width: info.width, height: info.height, alpha };
  } catch {
    throw new MediaError("Foto gagal diproses. Coba simpan ulang foto sebagai JPG.");
  }
}

/**
 * GIF bergerak → WebP animasi HITAM-PUTIH (semua frame & jeda dipertahankan),
 * sisi terpanjang maks. GIF_MAX_SIDE. GIF satu frame tetap diproses sama.
 */
export async function processAnimatedGray(input: Buffer) {
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    meta = await sharp(input, { animated: true, limitInputPixels: false }).metadata();
  } catch {
    throw new MediaError("File GIF rusak atau tidak bisa dibaca.");
  }
  const w = meta.width ?? 0;
  const h = meta.pageHeight ?? meta.height ?? 0;
  const pages = meta.pages ?? 1;
  if (!w || !h) throw new MediaError("Ukuran GIF tidak terbaca.");
  if (w > 4000 || h > 4000) throw new MediaError("GIF terlalu besar (maks. 4000 px per sisi).");
  if (pages > GIF_MAX_FRAMES)
    throw new MediaError(`GIF terlalu panjang (maks. ${GIF_MAX_FRAMES} frame).`);
  if (w * h * pages > 400_000_000) throw new MediaError("GIF terlalu besar untuk diproses.");
  try {
    const { data, info } = await sharp(input, { animated: true, limitInputPixels: false })
      .resize({
        width: GIF_MAX_SIDE,
        height: GIF_MAX_SIDE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .grayscale()
      .webp({ quality: 72, effort: 4, loop: 0 })
      .toBuffer({ resolveWithObject: true });
    return {
      data,
      width: info.width,
      height: info.pageHeight ?? info.height,
      alpha: false,
    };
  } catch {
    throw new MediaError("GIF gagal diproses. Coba GIF lain atau kecilkan ukurannya.");
  }
}
