import "server-only";

import type { Prisma } from "@prisma/client";

import { placeholderData } from "@/lib/claims/service";
import { eventEnd } from "@/lib/datetime";
import { db } from "@/lib/db";
import { deleteMediaFiles } from "@/lib/media/delete";

import { ENDED_SLUG_PREFIX } from "./ended";
import { parseInvitationData } from "@/schemas";

/**
 * UNDANGAN BERAKHIR: 1 hari setelah masa aktif (`activeUntil`) habis, undangan
 * dihapus — kecuali acaranya belum lewat (ditunda sampai acara selesai).
 *
 * Yang dihapus permanen: file foto & musik (langsung dari penyimpanan), tamu,
 * RSVP, ucapan, statistik kunjungan, link pratinjau & pemilik, isi undangan
 * (diganti data contoh), data login & kontak pembeli. Alamat dilepas (link lama
 * 404, alamat bisa dipakai lagi) dan link khusus tidak bisa dibuka lagi.
 *
 * Yang DISIMPAN hanya catatan transaksi (link khusus / pesanan: kode, tema,
 * nominal, tanggal, nama pembeli) agar laporan pendapatan tidak berubah —
 * karena itu baris undangan & link khusus tidak dihapus (cascade).
 */
export const ENDED_GRACE_DAYS = 1;

export async function purgeEndedInvitations(now = new Date()) {
  const cutoff = new Date(now.getTime() - ENDED_GRACE_DAYS * 86400_000);
  const due = await db.invitation.findMany({
    where: { activeUntil: { lt: cutoff }, NOT: { slug: { startsWith: ENDED_SLUG_PREFIX } } },
    select: {
      id: true,
      eventType: true,
      themeId: true,
      data: true,
      userId: true,
      user: { select: { role: true } },
      claim: { select: { id: true } },
    },
    take: 200,
  });
  const report = { purged: 0, waitingForEvent: 0, files: 0 };

  for (const inv of due) {
    // Pengaman: acara belum selesai (mis. masa aktif diatur pendek) → tunda.
    const parsed = parseInvitationData(inv.eventType, inv.data);
    if (parsed.ok && parsed.value.data.events.some((e) => eventEnd(e) > now)) {
      report.waitingForEvent++;
      continue;
    }

    report.files += await deleteMediaFiles({ invitationId: inv.id });
    // Isi diganti data contoh (tanpa data pribadi); jenis acara lain → kosong
    // (ringkasan dashboard menandainya "rusak" dengan aman).
    const blank =
      inv.eventType === "WEDDING" || inv.eventType === "BIRTHDAY"
        ? placeholderData(inv.eventType, inv.themeId, "Undangan", now).data
        : {};
    await db.$transaction([
      db.rsvp.deleteMany({ where: { invitationId: inv.id } }),
      db.wish.deleteMany({ where: { invitationId: inv.id } }),
      db.invitationView.deleteMany({ where: { invitationId: inv.id } }),
      db.guest.deleteMany({ where: { invitationId: inv.id } }),
      db.previewLink.deleteMany({ where: { invitationId: inv.id } }),
      db.ownerLink.deleteMany({ where: { invitationId: inv.id } }),
      db.invitation.update({
        where: { id: inv.id },
        data: {
          status: "DRAFT",
          slug: `${ENDED_SLUG_PREFIX}${inv.id}`,
          data: blank as Prisma.InputJsonValue,
          shareTemplate: null,
        },
      }),
      // kontak pembeli tidak diperlukan lagi; nama & nominal tetap untuk laporan
      db.claimLink.updateMany({
        where: { invitationId: inv.id },
        data: { customerPhone: null, customerEmail: null },
      }),
      ...(inv.claim
        ? [
            db.webOrder.updateMany({
              where: { claimId: inv.claim.id },
              data: { data: {}, buyerPhone: null },
            }),
          ]
        : []),
    ]);

    // Akun pembeli: hapus data login (undangan admin sendiri tidak disentuh).
    if (inv.user.role === "CUSTOMER") {
      const others = await db.invitation.count({
        where: {
          userId: inv.userId,
          id: { not: inv.id },
          NOT: { slug: { startsWith: ENDED_SLUG_PREFIX } },
        },
      });
      if (others === 0)
        await db.$transaction([
          db.session.deleteMany({ where: { userId: inv.userId } }),
          db.account.deleteMany({ where: { userId: inv.userId } }),
          db.user.update({
            where: { id: inv.userId },
            data: { email: null, passwordHash: null, image: null },
          }),
        ]);
    }
    report.purged++;
  }
  return report;
}
