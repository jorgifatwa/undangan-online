/**
 * Samakan alamat foto & musik yang TERSIMPAN di data undangan dengan alamat
 * publik R2 yang berlaku (src/lib/storage/r2-public.ts):
 *  - R2_PUBLIC_URL masih *.r2.dev → https://pub-….r2.dev/m/… diganti
 *    {APP_URL}/r2/m/… (r2.dev diblokir sebagian ISP Indonesia)
 *  - pindah ke custom domain → {APP_URL}/r2/… diganti domain baru
 *
 *   pnpm media:rebase-urls        (otomatis di scripts/vercel-build.sh)
 *
 * Idempoten: tanpa alamat lama, tidak ada yang diubah. STORAGE_DRIVER selain
 * "r2" → dilewati.
 */
import { PrismaClient } from "@prisma/client";

import { R2_PROXY_PATH, r2Bases } from "../src/lib/storage/r2-public";
import { siteConfig } from "../src/lib/site";

async function main() {
  if (process.env.STORAGE_DRIVER !== "r2" || !process.env.R2_PUBLIC_URL) {
    console.log("media:rebase-urls — STORAGE_DRIVER bukan r2, dilewati");
    return;
  }
  const { origin, publicBase, proxied } = r2Bases();
  const from = `${proxied ? origin : `${siteConfig.appUrl}${R2_PROXY_PATH}`}/`;
  const to = `${publicBase}/`;
  if (from === to) return;

  const db = new PrismaClient();
  try {
    const like = `%${from}%`;
    const inv = await db.$executeRaw`
      UPDATE "Invitation" SET data = replace(data::text, ${from}, ${to})::jsonb
      WHERE data::text LIKE ${like}`;
    const orders = await db.$executeRaw`
      UPDATE "WebOrder" SET data = replace(data::text, ${from}, ${to})::jsonb
      WHERE data::text LIKE ${like}`;
    console.log(
      `✓ media:rebase-urls — ${from} → ${to}: ${inv} undangan, ${orders} pesanan diperbarui`,
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  // jangan gagalkan build: alamat lama tetap dikenali keyFromUrl, hanya belum tampil
  console.error("✗ media:rebase-urls gagal:", e instanceof Error ? e.message : e);
});
