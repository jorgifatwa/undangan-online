"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";

import { newPassword } from "@/lib/admin/password";
import { requireCustomer } from "@/lib/auth-guard";
import { claimPhase } from "@/lib/claims/guard";
import { loginMessage } from "@/lib/claims/messages";
import { db } from "@/lib/db";
import { emailConfigured, sendEmail } from "@/lib/email";
import { plainMessageEmail } from "@/lib/email-templates";
import { publishChecklist } from "@/lib/invitations/publish";
import { systemSlugPrefix } from "@/lib/invitations/reserved";
import { isValidSlug, RESERVED_SLUGS } from "@/lib/invitations/slug";
import { getSettings } from "@/lib/settings";
import { invitationUrl } from "@/lib/site";

/**
 * Aksi pembeli di link khusus (sesi CUSTOMER dibuat saat link dibuka).
 * Semua memeriksa: login CUSTOMER + pemilik undangan + link masih OPEN.
 */
type R<T = object> = ({ ok: true } & T) | { ok: false; error: string };

async function openClaim(invitationId: string) {
  const user = await requireCustomer();
  const inv = await db.invitation.findFirst({
    where: { id: String(invitationId), userId: user.id },
    include: { claim: true },
  });
  if (!inv?.claim) return null;
  if (claimPhase(inv.claim, inv) !== "open") return null;
  return { user, inv, claim: inv.claim };
}

const CLOSED = "Link ini sudah tidak bisa dipakai untuk mengisi. Hubungi admin.";

/** Simpan posisi langkah (dibuka lagi nanti → lanjut dari langkah ini). */
export async function saveClaimStepAction(invitationId: string, step: number): Promise<R> {
  const c = await openClaim(invitationId);
  if (!c) return { ok: false, error: CLOSED };
  const n = Math.max(0, Math.min(50, Math.trunc(Number(step) || 0)));
  await db.claimLink.update({
    where: { id: c.claim.id },
    data: { step: n, lastUsedAt: new Date() },
  });
  return { ok: true };
}

function slugProblem(slug: string): string | null {
  const prefix = systemSlugPrefix(slug);
  if (prefix) return `Alamat tidak boleh diawali “${prefix}”.`;
  if (RESERVED_SLUGS.has(slug)) return "Alamat ini dicadangkan sistem. Pilih yang lain.";
  if (!isValidSlug(slug))
    return "3–40 karakter: huruf kecil, angka, dan tanda hubung (tidak di awal/akhir, tidak dobel).";
  return null;
}

/** Cek ketersediaan alamat domain/{slug}. */
export async function checkSlugAction(
  invitationId: string,
  raw: string,
): Promise<R<{ slug: string; available: boolean; message?: string }>> {
  const c = await openClaim(invitationId);
  if (!c) return { ok: false, error: CLOSED };
  const slug = String(raw ?? "")
    .trim()
    .toLowerCase();
  const problem = slugProblem(slug);
  if (problem) return { ok: true, slug, available: false, message: problem };
  const taken = await db.invitation.findFirst({
    where: { slug, NOT: { id: c.inv.id } },
    select: { id: true },
  });
  return taken
    ? { ok: true, slug, available: false, message: "Alamat ini sudah dipakai. Coba yang lain." }
    : { ok: true, slug, available: true };
}

const EMAIL_TAKEN = "Email ini sudah dipakai akun lain. Pakai email lain.";

/**
 * KONFIRMASI: pasang alamat pilihan, tayangkan undangan, kunci tema, mulai
 * masa aktif (pengaturan global). Tidak bisa dibatalkan pembeli.
 * Pembeli yang belum punya login (link marketplace) wajib mengisi email →
 * akun dibuat sekaligus; kata sandi dikembalikan SEKALI untuk ditampilkan
 * di layar dan dikirim ke email tersebut.
 */
export async function confirmClaimAction(
  invitationId: string,
  raw: string,
  rawEmail?: string,
): Promise<
  R<{ url: string; login: { email: string; password: string; emailSent: boolean } | null }>
> {
  const c = await openClaim(invitationId);
  if (!c) return { ok: false, error: CLOSED };
  const slug = String(raw ?? "")
    .trim()
    .toLowerCase();
  const problem = slugProblem(slug);
  if (problem) return { ok: false, error: problem };

  // akun login: hanya bila pembeli belum punya (pesanan website sudah dibuat saat lunas)
  let login: { email: string; password: string; hash: string } | null = null;
  const owner = await db.user.findUnique({ where: { id: c.user.id }, select: { email: true } });
  if (!owner?.email) {
    const e = z.email("Email tidak valid").safeParse(
      String(rawEmail ?? "")
        .trim()
        .toLowerCase(),
    );
    if (!e.success) return { ok: false, error: "Isi email yang valid untuk akun login Anda." };
    const taken = await db.user.findUnique({ where: { email: e.data }, select: { id: true } });
    if (taken && taken.id !== c.user.id) return { ok: false, error: EMAIL_TAKEN };
    const password = newPassword();
    login = { email: e.data, password, hash: await bcrypt.hash(password, 10) };
  }

  const failed = publishChecklist({ ...c.inv, slug }).filter(
    (i) => i.severity === "error" && !i.ok,
  );
  if (failed.length) return { ok: false, error: failed[0].message ?? failed[0].label };

  const now = new Date();
  const { invitationActiveDays } = await getSettings();
  try {
    await db.$transaction(async (tx) => {
      // status OPEN di WHERE: dua klik konfirmasi bersamaan → hanya satu yang lolos
      const r = await tx.claimLink.updateMany({
        where: { id: c.claim.id, status: "OPEN", expiresAt: { gt: now } },
        data: { status: "CONFIRMED", confirmedAt: now, lastUsedAt: now },
      });
      if (r.count === 0) throw new Error("CLOSED");
      if (login) {
        await tx.user.update({
          where: { id: c.user.id },
          data: { email: login.email, passwordHash: login.hash },
        });
        await tx.claimLink.update({
          where: { id: c.claim.id },
          data: { customerEmail: login.email },
        });
      }
      await tx.invitation.update({
        where: { id: c.inv.id },
        data: {
          slug,
          status: "PUBLISHED",
          publishedAt: c.inv.publishedAt ?? now,
          activeUntil: new Date(now.getTime() + invitationActiveDays * 86400_000),
          // tema terkunci: hanya tema yang sedang dipakai yang dimiliki
          ownedThemeIds: [c.inv.themeId],
          lastEditedAt: now,
        },
      });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return String(e.meta?.target ?? "").includes("email")
        ? { ok: false, error: EMAIL_TAKEN }
        : { ok: false, error: "Alamat ini baru saja dipakai undangan lain. Pilih yang lain." };
    if (e instanceof Error && e.message === "CLOSED") return { ok: false, error: CLOSED };
    throw e;
  }
  const url = invitationUrl(slug);
  if (!login) return { ok: true, url, login: null };

  let emailSent = false;
  if (emailConfigured()) {
    const message = loginMessage({
      customerName: c.claim.customerName,
      email: login.email,
      password: login.password,
      invitationUrl: url,
    });
    const r = await sendEmail({
      to: login.email,
      ...plainMessageEmail({
        subject: "Undangan Anda sudah tayang — data login akun",
        heading: "Undangan sudah tayang",
        message,
      }),
    }).catch((err) => {
      console.error("[claim] email data login gagal", err);
      return { ok: false as const };
    });
    emailSent = r.ok;
  }
  return {
    ok: true,
    url,
    login: { email: login.email, password: login.password, emailSent },
  };
}
