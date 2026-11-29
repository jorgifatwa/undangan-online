import "server-only";

import sharp from "sharp";

import { storage } from "@/lib/storage";
import type { Photo } from "@/schemas";

/** Foto oval di tengah gambar pratinjau (rasio 4:5). */
export const OG_PORTRAIT = { width: 216, height: 270 } as const;
/** Latar foto buram selebar gambar pratinjau. */
export const OG_BG = { width: 1200, height: 630 } as const;

export interface OgPhotos {
  /** Latar: foto diburamkan & digelapkan, memenuhi 1200×630. */
  bg: string;
  /** Potret 4:5 untuk bingkai oval di tengah (area aman). */
  portrait: string;
}

/** Potongan terbesar berasio `ratio`, berpusat di titik fokus pilihan pemilik. */
function cropBox(width: number, height: number, ratio: number, photo: Photo) {
  const cw = Math.min(width, Math.round(height * ratio));
  const ch = Math.min(height, Math.round(cw / ratio));
  const fx = ((photo.focusX ?? 50) / 100) * width;
  const fy = ((photo.focusY ?? 40) / 100) * height;
  return {
    left: Math.max(0, Math.min(width - cw, Math.round(fx - cw / 2))),
    top: Math.max(0, Math.min(height - ch, Math.round(fy - ch / 2))),
    width: cw,
    height: ch,
  };
}

/**
 * Foto cover → data URI latar (buram) & potret (oval tengah). HANYA dari
 * penyimpanan kita sendiri (bukan URL bebas → tidak bisa dipakai untuk memancing
 * server mengambil alamat lain). null bila tidak ada / gagal → versi teks.
 */
export async function coverPhotoDataUri(photo: Photo | undefined): Promise<OgPhotos | null> {
  if (!photo?.url) return null;
  const key = storage().keyFromUrl(photo.url);
  if (!key) return null;
  try {
    const buf = await storage().get(key);
    if (!buf) return null;
    // rotate(): ikuti orientasi EXIF dulu, baru ukur & potong
    const { data, info } = await sharp(buf, { failOn: "none" })
      .rotate()
      .toBuffer({ resolveWithObject: true });
    const { width, height } = info;
    if (!width || !height) return null;
    const [bg, portrait] = await Promise.all([
      sharp(data)
        .extract(cropBox(width, height, OG_BG.width / OG_BG.height, photo))
        .resize(600, 315) // kecil dulu → buram murah & ringan, diperbesar di gambar akhir
        .blur(6)
        .modulate({ brightness: 0.55, saturation: 0.9 })
        .jpeg({ quality: 70, mozjpeg: true })
        .toBuffer(),
      sharp(data)
        .extract(cropBox(width, height, OG_PORTRAIT.width / OG_PORTRAIT.height, photo))
        .resize(OG_PORTRAIT.width * 2, OG_PORTRAIT.height * 2)
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer(),
    ]);
    const uri = (b: Buffer) => `data:image/jpeg;base64,${b.toString("base64")}`;
    return { bg: uri(bg), portrait: uri(portrait) };
  } catch {
    return null;
  }
}
