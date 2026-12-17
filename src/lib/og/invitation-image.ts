import "server-only";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import type { getPublicInvitation } from "@/lib/invitations/public";
import { shareInfo } from "@/lib/invitations/share";
import { parseInvitationData } from "@/schemas";
import { getManifest } from "@/themes/registry";

import { coverPhotoDataUri } from "./photo";
import { genericOg, invitationOg, OG_SIZE } from "./render";

type PublicInvitation = NonNullable<Awaited<ReturnType<typeof getPublicInvitation>>>;

/**
 * Gambar pratinjau link undangan (JPEG) + SIMPANAN di memori proses.
 *
 * Membuat gambar butuh ±0,5–2 dtk (database, unduh foto sampul, Satori, sharp).
 * WhatsApp membuat pratinjau di HP PENGIRIM: bila gambar lambat & pengirim
 * keburu menekan kirim, yang terkirim kotak kecil / tanpa gambar. Di Vercel
 * hasilnya disimpan CDN; di server sendiri (Docker) tidak ada CDN — maka
 * hasilnya disimpan di sini dengan kunci slug + waktu ubah terakhir (versi
 * yang sama dengan ?v= di og:image), dan pembuatannya DIMULAI saat halaman
 * undangan diminta (WhatsApp selalu mengambil halaman dulu, baru gambarnya),
 * sehingga permintaan gambar tinggal menunggu / langsung mendapat hasil.
 * Permintaan bersamaan untuk versi yang sama berbagi satu proses pembuatan.
 */

/** Batas simpanan: ±70–150 KB per gambar → maks. ±30 MB. */
const MAX_ENTRIES = 200;
// Di globalThis: halaman undangan & route /og dibundel terpisah oleh Next.js
// (masing-masing punya salinan modul ini) — simpanan harus satu per proses.
const g = globalThis as typeof globalThis & { __invOgStore?: Map<string, Promise<Buffer>> };
const store = (g.__invOgStore ??= new Map());

const keyOf = (inv: PublicInvitation) => `${inv.slug}:${inv.updatedAt.getTime()}`;

async function render(inv: PublicInvitation): Promise<Buffer> {
  const parsed = parseInvitationData(inv.eventType, inv.data);
  const manifest = getManifest(inv.themeId);
  // Pengaturan pemilik: foto sampul (bawaan) / foto khusus / tanpa foto (teks)
  const sp = parsed.ok ? parsed.value.data.sharePreview : undefined;
  const cover =
    parsed.ok && manifest && sp?.image !== "none"
      ? sp?.image === "custom" && sp.photo
        ? sp.photo
        : parsed.value.eventType === "WEDDING"
          ? parsed.value.data.photos.cover
          : parsed.value.data.celebrant.photo
      : undefined;
  const { node, fonts } =
    parsed.ok && manifest
      ? await invitationOg(
          shareInfo(parsed.value),
          {
            id: manifest.id,
            background: manifest.thumbnail.background,
            foreground: manifest.thumbnail.foreground,
          },
          await coverPhotoDataUri(cover),
        )
      : await genericOg();
  const png = Buffer.from(await new ImageResponse(node, { ...OG_SIZE, fonts }).arrayBuffer());
  return sharp(png).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

/** Gambar pratinjau versi terbaru undangan ini (dari simpanan bila ada). */
export function invitationOgJpeg(inv: PublicInvitation): Promise<Buffer> {
  const key = keyOf(inv);
  const hit = store.get(key);
  if (hit) {
    // LRU: pindahkan ke paling baru
    store.delete(key);
    store.set(key, hit);
    return hit;
  }
  // versi lama undangan yang sama tidak dipakai lagi
  for (const k of store.keys()) if (k.startsWith(`${inv.slug}:`)) store.delete(k);
  const job = render(inv);
  store.set(key, job);
  // gagal → jangan simpan (permintaan berikutnya mencoba lagi)
  job.catch(() => store.get(key) === job && store.delete(key));
  while (store.size > MAX_ENTRIES) store.delete(store.keys().next().value!);
  return job;
}

/**
 * Mulai membuat gambar di latar (halaman undangan diminta) — galat diabaikan.
 * Hanya di server sendiri: di Vercel memori tidak berbagi antar-instance (tiap
 * kunjungan tamu bisa membuat gambar ulang = CPU terbuang) dan CDN sudah
 * menyimpan gambarnya.
 */
export function warmInvitationOg(inv: PublicInvitation) {
  if (process.env.VERCEL) return;
  invitationOgJpeg(inv).catch(() => {});
}
