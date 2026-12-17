import { r2Stream } from "@/lib/storage/r2";

/**
 * Foto & musik pembeli lewat domain situs sendiri: {APP_URL}/r2/{key}.
 *
 * Bila R2_PUBLIC_URL berupa *.r2.dev saat BUILD, next.config.ts memasang
 * rewrite /r2/… → r2.dev yang didahulukan sebelum route ini (Vercel). Route ini
 * CADANGAN untuk server sendiri (Docker): build tanpa build arg R2_PUBLIC_URL →
 * rewrite tidak ada → dulu 404 (foto abu-abu). Di sini objek diambil lewat API
 * S3 R2 (r2.cloudflarestorage.com, kunci di env saat jalan) — tidak bergantung
 * build arg dan tidak terkena blokir r2.dev di sebagian ISP Indonesia.
 *
 * Hanya key "m/…" (file final yang memang publik); file mentah "raw/…" tidak.
 */
export const runtime = "nodejs";

const KEY_RE = /^m\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.[a-z0-9]{2,5}$/;

async function serve(req: Request, params: Promise<{ key: string[] }>, head: boolean) {
  const key = (await params).key.join("/");
  if (process.env.STORAGE_DRIVER !== "r2" || !KEY_RE.test(key))
    return new Response("Tidak ditemukan", { status: 404 });
  const range = req.headers.get("range");
  const obj = await r2Stream(key, range);
  if ("missing" in obj)
    return new Response(obj.status === 416 ? "Rentang tidak valid" : "Tidak ditemukan", {
      status: obj.status,
      headers: { "Cache-Control": "no-store" },
    });
  const headers = new Headers({
    "Content-Type": obj.contentType,
    // key unik per file (id media) → aman disimpan selamanya
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    "X-Robots-Tag": "noindex",
  });
  if (obj.contentLength != null) headers.set("Content-Length", String(obj.contentLength));
  if (obj.contentRange) headers.set("Content-Range", obj.contentRange);
  if (obj.etag) headers.set("ETag", obj.etag);
  if (obj.lastModified) headers.set("Last-Modified", obj.lastModified.toUTCString());
  if (head) await obj.body.cancel();
  return new Response(head ? null : obj.body, {
    status: range && obj.contentRange ? 206 : 200,
    headers,
  });
}

export function GET(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  return serve(req, ctx.params, false);
}

export function HEAD(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  return serve(req, ctx.params, true);
}
