"use server";

import type { Prisma } from "@prisma/client";

import { requireMember } from "@/lib/auth-guard";
import { customerEditErrorById } from "@/lib/claims/guard";
import { db } from "@/lib/db";
import { MAX_TEMPLATE } from "@/lib/invitations/share";
import { storage } from "@/lib/storage";
import { sharePreviewSchema } from "@/schemas/common";

/**
 * Simpan template pesan WhatsApp. null / kosong = kembali ke template bawaan.
 * Disimpan di kolom terpisah (bukan `data`) sehingga tidak bentrok dengan autosave.
 */
export async function saveShareTemplateAction(
  invitationId: string,
  template: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireMember();
  const value = template?.replace(/\r\n/g, "\n").trim() || null;
  if (value && value.length > MAX_TEMPLATE)
    return { ok: false, error: `Template maksimal ${MAX_TEMPLATE} karakter.` };
  const inv = await db.invitation.findFirst({
    where: { id: invitationId, userId: user.id },
    select: { id: true, updatedAt: true },
  });
  if (!inv) return { ok: false, error: "Undangan tidak ditemukan." };
  await db.invitation.update({
    where: { id: inv.id },
    // updatedAt dipertahankan: Prisma otomatis memperbaruinya, padahal editor
    // memakainya untuk deteksi konflik autosave (dan versi gambar pratinjau link).
    data: { shareTemplate: value, updatedAt: inv.updatedAt, lastEditedAt: new Date() },
  });
  return { ok: true };
}

/**
 * Pengaturan pratinjau link (gambar / judul / deskripsi). Pembeli hanya selama
 * masa ubah data (sama seperti mengubah isi undangan). Waktu ubah ikut
 * diperbarui → URL gambar pratinjau berganti versi, link yang dibagikan
 * sesudahnya memakai pratinjau baru. Mengembalikan versi baru gambar.
 */
export async function saveSharePreviewAction(
  invitationId: string,
  value: unknown,
): Promise<{ ok: true; version: string } | { ok: false; error: string }> {
  const user = await requireMember();
  const parsed = sharePreviewSchema.safeParse(value ?? {});
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const sp = parsed.data;
  // foto khusus hanya dari penyimpanan kita sendiri
  if (sp.photo && !storage().keyFromUrl(sp.photo.url))
    return { ok: false, error: "Foto pratinjau tidak valid." };
  const inv = await db.invitation.findFirst({
    where: { id: String(invitationId), userId: user.id },
    select: { id: true, data: true },
  });
  if (!inv) return { ok: false, error: "Undangan tidak ditemukan." };
  const denied = await customerEditErrorById(user.role, inv.id);
  if (denied) return { ok: false, error: denied };
  const isDefault = sp.image === "cover" && !sp.title && !sp.description && !sp.photo;
  const data = { ...(inv.data as Record<string, unknown>) };
  if (isDefault) delete data.sharePreview;
  else data.sharePreview = sp;
  const saved = await db.invitation.update({
    where: { id: inv.id },
    data: { data: data as Prisma.InputJsonValue, lastEditedAt: new Date() },
    select: { updatedAt: true },
  });
  return { ok: true, version: saved.updatedAt.getTime().toString(36) };
}
