/**
 * Uji penghapusan undangan berakhir & file sampah (tanpa browser):
 *   pnpm e2e:ended
 * - masa aktif habis > 1 hari & acara sudah lewat → isi undangan, tamu, RSVP,
 *   ucapan, file foto (di penyimpanan) & data login dihapus; catatan transaksi
 *   (link khusus: kode, nama, nominal) tetap; link khusus berstatus "ended";
 *   alamat dilepas
 * - masa aktif habis < 1 hari → belum dihapus
 * - masa aktif habis tapi acara belum lewat → ditunda
 * - link khusus kedaluwarsa (belum dikonfirmasi) → file foto ikut terhapus
 *   dari penyimpanan (dulu tertinggal karena akun dihapus lebih dulu)
 * Hanya ke database lokal (assertSafeDatabase); data uji dibersihkan di akhir.
 */
import { PrismaClient, type Prisma } from "@prisma/client";

import {
  createClaim,
  findClaimByToken,
  placeholderData,
  purgeExpiredClaims,
} from "../src/lib/claims/service";
import { isEndedSlug } from "../src/lib/invitations/ended";
import { purgeEndedInvitations } from "../src/lib/invitations/expiry";
import { storage } from "../src/lib/storage";
import { assertSafeDatabase } from "./lib/guard";

const db = new PrismaClient();
let failed = 0;
const check = (ok: unknown, label: string) => {
  console.log(`${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failed++;
};
const DAY = 86400_000;

/** Undangan tayang lewat link khusus dengan masa aktif & tanggal acara tertentu. */
async function liveInvitation(opts: {
  name: string;
  activeUntil: Date;
  eventDaysFromNow: number;
  now: Date;
}) {
  const { claim, token } = await createClaim(
    {
      source: "MARKETPLACE",
      themeId: "lili",
      customerName: opts.name,
      customerPhone: "6281234567890",
      marketplace: "Shopee",
      receivedAmount: 88_000,
    },
    opts.now,
  );
  // placeholderData menaruh acara +60 hari dari tanggal acuan
  const data = placeholderData(
    "WEDDING",
    "lili",
    opts.name,
    new Date(opts.now.getTime() + (opts.eventDaysFromNow - 60) * DAY),
  ).data;
  const slug = `uji-${claim.code.toLowerCase()}`;
  await db.claimLink.update({
    where: { id: claim.id },
    data: { status: "CONFIRMED", confirmedAt: opts.now, customerEmail: `${slug}@test.local` },
  });
  const inv = await db.invitation.update({
    where: { id: claim.invitationId },
    data: {
      status: "PUBLISHED",
      slug,
      activeUntil: opts.activeUntil,
      data: data as Prisma.InputJsonValue,
    },
  });
  await db.user.update({
    where: { id: inv.userId },
    data: { email: `${slug}@test.local`, passwordHash: "hash-uji" },
  });
  const guest = await db.guest.create({
    data: { invitationId: inv.id, name: "Tamu Uji", slug: "tamu-uji" },
  });
  await db.rsvp.create({
    data: { invitationId: inv.id, guestId: guest.id, name: "Tamu Uji", status: "HADIR" },
  });
  await db.wish.create({ data: { invitationId: inv.id, name: "Tamu Uji", message: "Selamat" } });
  const key = `test/ended/${inv.id}.webp`;
  await storage().put(key, Buffer.from("foto-uji"), "image/webp");
  await db.media.create({
    data: {
      userId: inv.userId,
      invitationId: inv.id,
      kind: "PHOTO",
      slot: "cover",
      status: "READY",
      key,
    },
  });
  return { claim, token, inv, key };
}

async function main() {
  assertSafeDatabase("e2e-ended");
  const now = new Date();
  const users: string[] = [];
  const keys: string[] = [];
  try {
    // 1) habis 2 hari lalu, acara 30 hari lalu → dihapus
    const a = await liveInvitation({
      name: "Pembeli Berakhir",
      activeUntil: new Date(now.getTime() - 2 * DAY),
      eventDaysFromNow: -30,
      now,
    });
    // 2) habis 12 jam lalu → belum (masa tenggang 1 hari)
    const b = await liveInvitation({
      name: "Pembeli Tenggang",
      activeUntil: new Date(now.getTime() - DAY / 2),
      eventDaysFromNow: -30,
      now,
    });
    // 3) habis 2 hari lalu tapi acara 10 hari lagi → ditunda
    const c = await liveInvitation({
      name: "Pembeli Acara Nanti",
      activeUntil: new Date(now.getTime() - 2 * DAY),
      eventDaysFromNow: 10,
      now,
    });
    for (const x of [a, b, c]) {
      users.push(x.inv.userId);
      keys.push(x.key);
    }

    const report = await purgeEndedInvitations(now);
    check(report.purged === 1, `1 undangan dihapus (purged=${report.purged})`);
    check(report.waitingForEvent >= 1, "undangan yang acaranya belum lewat ditunda");

    const invA = await db.invitation.findUniqueOrThrow({ where: { id: a.inv.id } });
    check(invA.status === "DRAFT" && isEndedSlug(invA.slug), `alamat dilepas (${invA.slug})`);
    check(
      !(await db.invitation.findFirst({ where: { slug: a.inv.slug } })),
      "alamat lama bisa dipakai lagi",
    );
    check(!JSON.stringify(invA.data).includes("Pembeli Berakhir"), "isi undangan dihapus");
    const counts = await Promise.all([
      db.guest.count({ where: { invitationId: a.inv.id } }),
      db.rsvp.count({ where: { invitationId: a.inv.id } }),
      db.wish.count({ where: { invitationId: a.inv.id } }),
      db.media.count({ where: { invitationId: a.inv.id } }),
    ]);
    check(
      counts.every((n) => n === 0),
      `tamu, RSVP, ucapan, media dihapus (${counts})`,
    );
    check((await storage().size(a.key)) === null, "file foto dihapus dari penyimpanan");
    const userA = await db.user.findUniqueOrThrow({ where: { id: a.inv.userId } });
    check(!userA.email && !userA.passwordHash, "data login pembeli dihapus");
    const claimA = await db.claimLink.findUniqueOrThrow({ where: { id: a.claim.id } });
    check(
      claimA.customerName === "Pembeli Berakhir" &&
        claimA.receivedAmount === 88_000 &&
        !claimA.customerPhone &&
        !claimA.customerEmail,
      "catatan transaksi tetap (nama & nominal), kontak dihapus",
    );
    check((await findClaimByToken(a.token, now)).state === "ended", 'link khusus → "ended"');

    for (const [x, label] of [
      [b, "masa tenggang 1 hari"],
      [c, "acara belum lewat"],
    ] as const) {
      const inv = await db.invitation.findUniqueOrThrow({ where: { id: x.inv.id } });
      check(
        inv.status === "PUBLISHED" && inv.slug === x.inv.slug && (await storage().size(x.key)),
        `tidak dihapus: ${label}`,
      );
    }

    // 4) link khusus kedaluwarsa & belum dikonfirmasi: file foto ikut terhapus
    const { claim: d } = await createClaim(
      { source: "MARKETPLACE", themeId: "lili", customerName: "Pembeli Kedaluwarsa" },
      new Date(now.getTime() - 400 * DAY),
    );
    const invD = await db.invitation.findUniqueOrThrow({ where: { id: d.invitationId } });
    users.push(invD.userId);
    const keyD = `test/ended/${invD.id}.webp`;
    keys.push(keyD);
    await storage().put(keyD, Buffer.from("foto-uji"), "image/webp");
    await db.media.create({
      data: {
        userId: invD.userId,
        invitationId: invD.id,
        kind: "PHOTO",
        slot: "cover",
        status: "READY",
        key: keyD,
      },
    });
    await purgeExpiredClaims(now);
    check(
      !(await db.invitation.findUnique({ where: { id: invD.id } })),
      "draf kedaluwarsa dihapus",
    );
    check((await storage().size(keyD)) === null, "file foto draf kedaluwarsa ikut terhapus");
    check(!(await db.user.findUnique({ where: { id: invD.userId } })), "akun pembeli dihapus");
  } finally {
    for (const k of keys)
      await storage()
        .delete(k)
        .catch(() => undefined);
    await db.user.deleteMany({ where: { id: { in: users } } });
  }
  console.log(failed ? `\n✗ ${failed} gagal` : "\n✓ semua lulus");
  process.exitCode = failed ? 1 : 0;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
