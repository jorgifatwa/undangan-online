"use server";

import { MAX_EVENTS } from "@/schemas/common";

import { Prisma } from "@prisma/client";

import { requireMember } from "@/lib/auth-guard";
import { customerEditError } from "@/lib/claims/guard";
import { db } from "@/lib/db";
import { findOwnedInvitation, type ActionResult } from "@/lib/invitations/access";
import { systemSlugPrefix } from "@/lib/invitations/reserved";
import { isValidSlug, RESERVED_SLUGS } from "@/lib/invitations/slug";
import { formatRupiah } from "@/lib/format";
import { invitationAddons } from "@/lib/orders/service";
import { getEntitlements, isPurchased, quoteTheme } from "@/lib/pricing";
import { parseInvitationData } from "@/schemas";
import { getManifest } from "@/themes/registry";

/** Ambil pesan galat pertama per path dari issue Zod. */
function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = i.path.map(String).join(".");
    if (!(key in out)) out[key] = i.message;
  }
  return out;
}

export type SaveResult =
  | { ok: true; updatedAt: string }
  | { ok: false; conflict?: boolean; error: string; fieldErrors?: Record<string, string> };

/**
 * Autosave editor. Semua dicek ULANG di server (UI bisa diakali):
 *  1. login + pemilik undangan
 *  2. tema ada & mendukung jenis acara; varian milik tema itu
 *  3. data lolos schema Zod jenis acaranya
 *  4. section terkunci tema tetap tampil
 *  5. batas galeri & tema yang sudah dibayar (setelah membeli: tema lebih mahal
 *     dari kredit ditolak sampai selisihnya dibayar)
 *  6. konkurensi optimis: tolak bila undangan sudah diubah di tab/perangkat lain
 */
export async function saveInvitation(
  id: string,
  payload: { data: unknown; themeId: string; colorVariant: string | null },
  baseUpdatedAt: string,
): Promise<SaveResult> {
  const user = await requireMember();
  const inv = await findOwnedInvitation(user.id, id);
  if (!inv) return { ok: false, error: "Undangan tidak ditemukan." };
  const denied = await customerEditError(user.role, inv, payload.themeId);
  if (denied) return { ok: false, error: denied };

  const manifest = getManifest(payload.themeId);
  if (!manifest || !manifest.eventTypes.includes(inv.eventType as never)) {
    return { ok: false, error: "Tema tidak tersedia untuk jenis acara ini." };
  }
  const variant =
    manifest.variants.find((v) => v.id === payload.colorVariant) ?? manifest.variants[0];

  if (isPurchased(inv) && manifest.id !== inv.themeId) {
    const q = quoteTheme(inv, manifest.id);
    if (q?.kind === "upgrade")
      return {
        ok: false,
        error: `Tema ${manifest.name} perlu bayar selisih ${formatRupiah(q.amount)} sebelum dipakai.`,
      };
  }

  // strict: link tak tepercaya DITOLAK dengan pesan (tidak dibuang diam-diam)
  const parsed = parseInvitationData(inv.eventType, payload.data, { strict: true });
  if (!parsed.ok) {
    const issues = "issues" in parsed.error ? parsed.error.issues : [];
    return {
      ok: false,
      error: "Ada isian yang belum valid.",
      fieldErrors: fieldErrors(issues as { path: PropertyKey[]; message: string }[]),
    };
  }
  const data = parsed.value.data;

  // Section terkunci tema baru selalu tampil (editor juga menguncinya).
  const locked = new Set<string>(manifest.lockedSections ?? []);
  data.sections = data.sections.map((s) => (locked.has(s.id) ? { ...s, visible: true } : s));

  // Batas galeri mengikuti tema YANG DISIMPAN (kelas tema + add-on). Pindah ke
  // tema Basic dengan foto lebih banyak tetap boleh disimpan (tamu hanya
  // melihat foto pertama sesuai batas) — yang ditolak hanya MENAMBAH foto.
  const features = getEntitlements(
    { ...inv, themeId: manifest.id },
    await invitationAddons(inv.id),
  );
  const savedGallery = (inv.data as { gallery?: unknown[] } | null)?.gallery?.length ?? 0;
  if (data.gallery.length > Math.max(features.galleryLimit, savedGallery)) {
    return {
      ok: false,
      error: `Galeri maksimal ${features.galleryLimit} foto.`,
      fieldErrors: { gallery: `Maksimal ${features.galleryLimit} foto` },
    };
  }
  if (data.events.length > MAX_EVENTS) {
    return {
      ok: false,
      error: `Maksimal ${MAX_EVENTS} acara. Hapus acara yang tidak diperlukan agar perubahan tersimpan.`,
      fieldErrors: { events: `Maksimal ${MAX_EVENTS} acara` },
    };
  }
  const ids = data.events.map((e) => e.id);
  if (new Set(ids).size !== ids.length) {
    return { ok: false, error: "Id acara ganda.", fieldErrors: { events: "Id acara ganda" } };
  }

  const res = await db.invitation.updateMany({
    where: { id, userId: user.id, updatedAt: new Date(baseUpdatedAt) },
    data: {
      data: data as unknown as Prisma.InputJsonValue,
      themeId: manifest.id,
      colorVariant: variant.id,
      // Aksi pengguna → hitungan retensi draf 90 hari dimulai ulang.
      lastEditedAt: new Date(),
    },
  });
  if (res.count === 0) {
    return {
      ok: false,
      conflict: true,
      error: "Undangan ini baru saja diubah di tab atau perangkat lain.",
    };
  }
  const fresh = await db.invitation.findUnique({ where: { id }, select: { updatedAt: true } });
  return { ok: true, updatedAt: fresh!.updatedAt.toISOString() };
}

/** Ubah alamat undangan (slug → domain/{slug}). Unik, format aman, bukan nama rute website. */
export async function updateSlug(
  id: string,
  raw: string,
): Promise<ActionResult<{ slug: string; updatedAt: string }>> {
  const user = await requireMember();
  const inv = await findOwnedInvitation(user.id, id);
  if (!inv) return { ok: false, error: "Undangan tidak ditemukan." };
  const denied = await customerEditError(user.role, inv);
  if (denied) return { ok: false, error: denied };

  const slug = String(raw ?? "")
    .trim()
    .toLowerCase();
  if (slug === inv.slug)
    return { ok: true, value: { slug, updatedAt: inv.updatedAt.toISOString() } };
  if (RESERVED_SLUGS.has(slug))
    return { ok: false, error: "Alamat ini dicadangkan sistem. Pilih yang lain." };
  const prefix = systemSlugPrefix(slug);
  if (prefix) return { ok: false, error: `Alamat tidak boleh diawali “${prefix}”.` };
  if (!isValidSlug(slug)) {
    return {
      ok: false,
      error:
        "3–40 karakter: huruf kecil, angka, dan tanda hubung (tidak di awal/akhir, tidak dobel).",
    };
  }
  let updatedAt: Date;
  try {
    ({ updatedAt } = await db.invitation.update({
      where: { id: inv.id },
      data: { slug, lastEditedAt: new Date() },
      select: { updatedAt: true },
    }));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, error: "Alamat ini sudah dipakai undangan lain." };
    }
    throw e;
  }
  return { ok: true, value: { slug, updatedAt: updatedAt.toISOString() } };
}
