/**
 * Pesanan website lunas → akun login pembeli otomatis dibuat (email pemesan +
 * kata sandi acak yang dikirim di email pembayaran). Email yang sudah dipakai
 * akun lain dilewati. Jalankan: pnpm e2e:web-login (butuh DB).
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

import { placeholderData } from "../src/lib/claims/service";
import { claimLinkEmail } from "../src/lib/email-templates";
import { applyPaymentOutcome } from "../src/lib/web-orders/service";

const db = new PrismaClient();
const A = "e2e-web-login-a@example.com";
const B = "e2e-web-login-b@example.com";
let failed = 0;
function check(ok: unknown, label: string) {
  console.log(`${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failed++;
}

async function cleanup() {
  const orders = await db.webOrder.findMany({ where: { buyerEmail: { in: [A, B] } } });
  const claims = await db.claimLink.findMany({
    where: { id: { in: orders.flatMap((o) => (o.claimId ? [o.claimId] : [])) } },
  });
  const invs = await db.invitation.findMany({
    where: { id: { in: claims.map((c) => c.invitationId) } },
  });
  await db.invitation.deleteMany({ where: { id: { in: invs.map((i) => i.id) } } });
  await db.user.deleteMany({
    where: {
      OR: [{ email: { in: [A, B] } }, { id: { in: invs.map((i) => i.userId) } }],
      role: "CUSTOMER",
    },
  });
  await db.webOrder.deleteMany({ where: { buyerEmail: { in: [A, B] } } });
}

async function order(email: string) {
  const id = `WEB-E2E${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
  await db.webOrder.create({
    data: {
      midtransOrderId: id,
      themeId: "lili",
      eventType: "WEDDING",
      data: placeholderData("WEDDING", "lili", "Uji Login") as object,
      buyerName: "Uji Login",
      buyerEmail: email,
      amount: 1000,
      viewKeyHash: "x".repeat(64),
    },
  });
  await applyPaymentOutcome(id, "paid");
  const o = await db.webOrder.findUniqueOrThrow({ where: { midtransOrderId: id } });
  const claim = await db.claimLink.findUniqueOrThrow({ where: { id: o.claimId! } });
  const inv = await db.invitation.findUniqueOrThrow({
    where: { id: claim.invitationId },
    include: { user: true },
  });
  return inv.user;
}

async function main() {
  await cleanup();
  try {
    const u = await order(A);
    check(u.role === "CUSTOMER", "pemilik undangan akun CUSTOMER");
    check(u.email === A, "email login = email pemesan");
    check(!!u.passwordHash, "kata sandi dibuat");

    // pesanan kedua dengan email sama → tidak bentrok, pesanan tetap terpenuhi
    const u2 = await order(A);
    check(u2.id !== u.id && u2.email === null, "email sudah dipakai → akun kedua tanpa login");

    const u3 = await order(B);
    check(u3.email === B && !!u3.passwordHash, "pesanan lain dapat akun sendiri");

    const mail = claimLinkEmail({
      customerName: "Uji",
      themeId: "lili",
      themeName: "Lili",
      url: "https://x/isi/abc",
      expiresAt: new Date(),
      paid: true,
      login: { email: A, password: "Abc123xyz", url: "https://x/masuk" },
    });
    check(
      mail.html.includes("Abc123xyz") && mail.text.includes("Kata sandi: Abc123xyz"),
      "email pembayaran memuat email & kata sandi",
    );
    const resend = claimLinkEmail({
      customerName: "Uji",
      themeId: "lili",
      themeName: "Lili",
      url: "https://x/isi/abc",
      expiresAt: new Date(),
      paid: true,
      login: { email: A, password: null, url: "https://x/masuk" },
    });
    check(
      !resend.text.includes("Abc123xyz") && resend.text.includes("email pembayaran pertama"),
      "kirim ulang tidak memuat kata sandi",
    );
    check(await bcrypt.compare("salah", u.passwordHash!).then((r) => !r), "hash bcrypt valid");
  } finally {
    await cleanup();
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} gagal` : "\n✓ semua lulus");
  process.exit(failed ? 1 : 0);
}
main();
