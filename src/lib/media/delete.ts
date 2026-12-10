import "server-only";

import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

/**
 * Hapus file media dari penyimpanan LALU barisnya. Wajib dipakai sebelum
 * menghapus undangan/akun: baris Media ikut terhapus (cascade dari akun) dan
 * file-nya tidak akan pernah dibersihkan job media-cleanup lagi.
 */
export async function deleteMediaFiles(where: Prisma.MediaWhereInput) {
  const files = await db.media.findMany({ where, select: { id: true, key: true, rawKey: true } });
  const s = storage();
  for (const m of files) {
    if (m.key) await s.delete(m.key).catch(() => undefined);
    if (m.rawKey) await s.delete(m.rawKey).catch(() => undefined);
  }
  if (files.length) await db.media.deleteMany({ where: { id: { in: files.map((m) => m.id) } } });
  return files.length;
}
