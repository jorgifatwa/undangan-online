"use client";

import {
  finalizePhotoAction,
  markAudioUploadedAction,
  requestUploadAction,
} from "@/app/(dashboard)/dashboard/undangan/[id]/edit/media-actions";
import { MAX_AUDIO_BYTES, MAX_GIF_BYTES, MAX_PHOTO_BYTES, mb } from "@/lib/media/limits";

/**
 * Upload dari browser: foto disiapkan (HEIC → JPEG, crop) di sini, lalu
 * file mentah di-PUT langsung ke penyimpanan (R2 presigned / route lokal)
 * dengan progres, kemudian server memvalidasi & mengompres (finalize).
 */
export class ClientUploadError extends Error {
  constructor(
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

/**
 * Pesan untuk error unggah yang BUKAN ClientUploadError. Paling sering: situs
 * baru di-deploy ulang saat halaman masih terbuka → ID server action lama tidak
 * ada lagi ("Server Action … was not found" / "unexpected response").
 */
export function uploadErrorMessage(e: unknown): { message: string; code?: string } {
  if (e instanceof ClientUploadError) return { message: e.message, code: e.code };
  console.error("[unggah]", e);
  const msg = e instanceof Error ? e.message : String(e);
  if (/server action|unexpected response|failed to find/i.test(msg))
    return {
      message:
        "Situs baru saja diperbarui. Muat ulang halaman (isian sudah tersimpan), lalu unggah lagi.",
      code: "STALE_PAGE",
    };
  if (e instanceof TypeError)
    return { message: "Koneksi terputus. Periksa internet lalu coba lagi." };
  return { message: "Unggahan gagal. Coba lagi." };
}

/** GIF dari isi file (magic bytes "GIF87a"/"GIF89a"). */
export async function isGif(file: Blob): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 6).arrayBuffer());
  const s = String.fromCharCode(...head);
  return s === "GIF87a" || s === "GIF89a";
}

/** HEIC/HEIF dari isi file (iPhone), bukan dari nama/tipe yang sering kosong. */
export async function isHeic(file: Blob): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const s = String.fromCharCode(...head);
  return (
    s.slice(4, 8) === "ftyp" && /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(s.slice(8, 12))
  );
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("canvas kosong"))),
      "image/jpeg",
      quality,
    ),
  );
}

/**
 * HEIC → JPEG di browser (server tidak bisa men-decode HEVC):
 *  1. Safari 17+ (iPhone/Mac) bisa men-decode HEIC sendiri → createImageBitmap
 *  2. browser lain → heic2any (±1 MB, dimuat HANYA saat dibutuhkan)
 */
export async function heicToJpeg(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext("2d")!.drawImage(bmp, 0, 0);
    bmp.close();
    return await canvasToJpeg(c);
  } catch {
    const heic2any = (await import("heic2any")).default;
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    return Array.isArray(out) ? out[0] : out;
  }
}

/** Batas file asli yang mau diproses di perangkat (foto editan fotografer bisa 20–40 MB). */
const PREP_MAX_INPUT_BYTES = 50 * 1024 * 1024;
/**
 * Sisi terpanjang setelah dikecilkan di perangkat. Server mengecilkan lagi ke
 * ukuran tampil (PHOTO_MAX_SIDE, maks. 1600 px) — 3200 px = 2× ukuran akhir,
 * jadi hasil akhirnya sama tajamnya dengan file asli, unggahan jauh lebih kecil.
 */
const PREP_MAX_SIDE = 3200;
/** File lebih kecil dari ini & sisi ≤ PREP_MAX_SIDE dikirim apa adanya. */
const PREP_PASS_BYTES = 4 * 1024 * 1024;
const PREP_MAX_PIXELS = 64_000_000;

/**
 * Kecilkan foto besar di perangkat (orientasi EXIF diterapkan), JPEG 92% —
 * PNG/WebP transparan tetap transparan (WebP). Foto kecil dikirim apa adanya.
 */
async function downscalePhoto(blob: Blob): Promise<Blob> {
  // createImageBitmap dulu (orientasi EXIF); sebagian browser Android menolak
  // opsinya / formatnya → cadangan <img> (orientasi EXIF juga diterapkan).
  let src: ImageBitmap | HTMLImageElement;
  let release = () => {};
  try {
    const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
    src = bmp;
    release = () => bmp.close();
  } catch {
    const url = URL.createObjectURL(blob);
    try {
      src = await loadImage(url);
    } catch {
      throw new ClientUploadError(
        blob.size > 25 * 1024 * 1024
          ? "Foto terlalu besar untuk dibuka di perangkat ini. Coba dari laptop, atau kecilkan fotonya dulu."
          : "File ini bukan foto yang bisa dibuka (JPG, PNG, WebP, atau HEIC).",
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const w = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
  const h = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
  try {
    if (w * h > PREP_MAX_PIXELS)
      throw new ClientUploadError(
        "Foto terlalu besar (lebih dari 64 megapiksel). Kecilkan dulu fotonya.",
      );
    const long = Math.max(w, h);
    if (long <= PREP_MAX_SIDE && blob.size <= PREP_PASS_BYTES) return blob;
    // HP bermemori kecil bisa gagal membuat kanvas besar → coba ukuran lebih kecil
    for (const side of [PREP_MAX_SIDE, 2000, 1400]) {
      try {
        return await drawScaled(src, w, h, side);
      } catch {
        /* coba ukuran berikutnya */
      }
    }
    // kanvas gagal total: foto yang sudah cukup kecil dikirim apa adanya (server mengompres)
    if (blob.size <= MAX_PHOTO_BYTES) return blob;
    throw new ClientUploadError(
      "Foto tidak bisa diproses di perangkat ini. Coba foto lain, atau unggah dari laptop.",
    );
  } finally {
    release();
  }
}

async function drawScaled(
  src: CanvasImageSource,
  w: number,
  h: number,
  maxSide: number,
): Promise<Blob> {
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("kanvas tidak tersedia");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, c.width, c.height);
  if (hasTransparency(c)) return canvasToAlphaBlob(c);
  let out = await canvasToJpeg(c, 0.92);
  if (out.size > MAX_PHOTO_BYTES) out = await canvasToJpeg(c, 0.85);
  return out;
}

/**
 * Siapkan foto sebelum diunggah: HEIC dikonversi, foto besar (mis. hasil edit
 * fotografer) dikecilkan otomatis tanpa pecah — lihat downscalePhoto.
 */
export async function preparePhoto(input: File): Promise<Blob> {
  if (input.size > PREP_MAX_INPUT_BYTES)
    throw new ClientUploadError(`Foto terlalu besar (maks. ${mb(PREP_MAX_INPUT_BYTES)}).`);
  // Baca sekali ke memori: foto dari Google Foto / penyimpanan cloud di Android
  // kadang tidak bisa dibaca (NotReadableError) — beri pesan yang jelas.
  // Gagal pertama sering sementara (file masih diunduh dari cloud) → coba lagi sekali.
  let file: Blob;
  try {
    file = new Blob([await input.arrayBuffer()], { type: input.type });
  } catch {
    await new Promise((r) => setTimeout(r, 1200));
    try {
      file = new Blob([await input.arrayBuffer()], { type: input.type });
    } catch {
      throw new ClientUploadError(
        "Foto tidak bisa dibaca dari galeri. Jika foto tersimpan di Google Foto/cloud, unduh dulu ke HP lalu pilih lagi.",
      );
    }
  }
  if (await isGif(file)) {
    // GIF bergerak dikirim apa adanya (canvas menghilangkan animasi); server
    // mengubahnya menjadi WebP animasi hitam-putih.
    if (file.size > MAX_GIF_BYTES)
      throw new ClientUploadError(`GIF maksimal ${mb(MAX_GIF_BYTES)}.`);
    return file;
  }
  let src: Blob = file;
  if (await isHeic(file)) {
    try {
      src = await heicToJpeg(file);
    } catch {
      throw new ClientUploadError(
        "Foto HEIC tidak bisa dibuka di browser ini. Ubah ke JPG (Pengaturan iPhone → Kamera → Format → Paling Kompatibel) lalu coba lagi.",
      );
    }
  }
  return downscalePhoto(src);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ClientUploadError("Foto tidak bisa dibuka."));
    img.src = src;
  });
}

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** true bila kanvas punya piksel (semi)transparan — dicek pada salinan kecil 64 px. */
export function hasTransparency(c: HTMLCanvasElement): boolean {
  const s = document.createElement("canvas");
  s.width = Math.min(64, c.width);
  s.height = Math.min(64, c.height);
  const ctx = s.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(c, 0, 0, s.width, s.height);
  const d = ctx.getImageData(0, 0, s.width, s.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
  return false;
}

/**
 * Kanvas beralpha → WebP (Safari yang belum bisa meng-encode WebP otomatis
 * memberi PNG); keduanya mempertahankan transparansi, lalu server mengompres
 * ke WebP beralpha. Foto biasa tetap JPEG (lebih kecil).
 */
function canvasToAlphaBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas kosong"))), "image/webp", 0.92),
  );
}

/**
 * Potong (hasil react-easy-crop, piksel), sisi terpanjang ≤ maxSide.
 * Foto tanpa latar (PNG/WebP transparan, untuk efek stiker) tetap transparan.
 */
export async function cropToBlob(src: string, area: Area, maxSide = 2400): Promise<Blob> {
  const img = await loadImage(src);
  // HP bermemori kecil bisa gagal membuat kanvas besar → coba ukuran lebih kecil
  for (const side of [maxSide, 1600, 1200]) {
    try {
      const scale = Math.min(1, side / Math.max(area.width, area.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(area.width * scale));
      c.height = Math.max(1, Math.round(area.height * scale));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("kanvas tidak tersedia");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, c.width, c.height);
      return await (hasTransparency(c) ? canvasToAlphaBlob(c) : canvasToJpeg(c));
    } catch {
      /* coba ukuran berikutnya */
    }
  }
  throw new ClientUploadError("Foto tidak bisa dipotong di perangkat ini. Coba foto lain.");
}

function put(
  url: string,
  headers: Record<string, string>,
  body: Blob,
  onProgress?: (p: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new ClientUploadError(
              xhr.status === 413 ? "File terlalu besar." : "Unggahan gagal. Coba lagi.",
            ),
          );
    xhr.onerror = () => reject(new ClientUploadError("Koneksi terputus saat mengunggah."));
    xhr.send(body);
  });
}

/**
 * Tipe file untuk tanda tangan upload. Browser kadang mengosongkan tipe musik
 * (.m4a/.flac) → tebak dari ekstensi. Server tetap memeriksa isi file.
 */
const EXT_TYPES: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  mp4: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  flac: "audio/flac",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
  gif: "image/gif",
};
function guessContentType(kind: "PHOTO" | "AUDIO", blob: Blob): string {
  const prefix = kind === "PHOTO" ? "image/" : "audio/";
  if (blob.type.startsWith(prefix)) return blob.type;
  const name = "name" in blob ? String((blob as File).name) : "";
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const t = EXT_TYPES[ext];
  return t?.startsWith(prefix) ? t : blob.type || "application/octet-stream";
}

async function upload(
  invitationId: string,
  kind: "PHOTO" | "AUDIO",
  slot: string,
  blob: Blob,
  onProgress?: (p: number) => void,
  rightsAccepted?: boolean,
  replace?: boolean,
) {
  const contentType = guessContentType(kind, blob);
  const req = await requestUploadAction(invitationId, {
    kind,
    slot,
    contentType,
    size: blob.size,
    rightsAccepted,
    replace,
  });
  if (!req.ok) throw new ClientUploadError(req.error, req.code);
  await put(req.target.url, req.target.headers, blob, onProgress);
  return req.mediaId;
}

/** Foto: upload + kompres WebP di server. Progres 0–0.9 = unggah, 1 = selesai. */
export async function uploadPhoto(
  invitationId: string,
  slot: string,
  blob: Blob,
  onProgress?: (p: number) => void,
) {
  const mediaId = await upload(invitationId, "PHOTO", slot, blob, (p) => onProgress?.(p * 0.9));
  const fin = await finalizePhotoAction(mediaId);
  if (!fin.ok) throw new ClientUploadError(fin.error, fin.code);
  onProgress?.(1);
  return fin;
}

/** Musik: upload + tandai siap diproses + picu proses asinkron (tidak ditunggu). */
export async function uploadMusic(
  invitationId: string,
  file: File,
  rightsAccepted: boolean,
  onProgress?: (p: number) => void,
  /** Mengganti lagu unggahan yang sudah ada (lihat UploadRequest.replace). */
  replace = false,
) {
  if (file.size > MAX_AUDIO_BYTES)
    throw new ClientUploadError(`Musik maksimal ${mb(MAX_AUDIO_BYTES)}.`);
  const mediaId = await upload(
    invitationId,
    "AUDIO",
    "music",
    file,
    onProgress,
    rightsAccepted,
    replace,
  );
  const mark = await markAudioUploadedAction(mediaId);
  if (!mark.ok) throw new ClientUploadError(mark.error, mark.code);
  // Kompresi berjalan di route terpisah (maxDuration panjang); status dipantau lewat polling.
  void fetch(`/api/media/${mediaId}/process`, { method: "POST" }).catch(() => undefined);
  return mediaId;
}
