/**
 * Uji VOUCHER pesanan website (Bagian 6 — afiliasi / mitra WO):
 *
 *   pnpm dev   (tanpa MIDTRANS_SERVER_KEY)
 *   pnpm e2e:voucher [base-url] [--shots=.reference/report/voucher]
 *
 *  1. aturan potongan: persen (+ batas maks.), nominal, sisa bayar ≥ Rp1.000,
 *     kuota / masa berlaku / harga minimal / nonaktif → ditolak
 *  2. link mitra (?voucher=KODE) → kode diingat browser → terpasang otomatis
 *     di langkah "Pesan & bayar" (potongan + total), kode salah → pesan galat
 *  3. pesanan menyimpan harga tema, potongan, kode; nominal = harga − potongan
 *  4. lunas (dua kali, mis. webhook ganda) → kuota terpakai naik SEKALI
 *  5. kuota habis → server menolak voucher walau browser masih menyimpannya
 *  6. admin /dashboard/voucher: rekap lunas & komisi mitra, buat voucher lewat dialog
 * Hanya ke database lokal (assertSafeDatabase); data uji dibersihkan di akhir.
 */
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";
import type { Page } from "puppeteer-core";

import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const db = new PrismaClient();
const EMAIL = "pemesan-voucher@example.com";
const CODE = "UJIMITRA10";
const FIXED = "UJIPOTONG5K";
const NEW = "UJIBARU-WO";
const ADMIN = "admin-voucher@example.com";
const COOKIE = base.startsWith("https") ? "__Secure-authjs.session-token" : "authjs.session-token";

let failed = 0;
function check(ok: unknown, label: string) {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}`);
  if (!ok) failed++;
}
async function shot(page: Page, name: string) {
  if (!shots) return;
  const fs = await import("node:fs");
  fs.mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png` });
}
const waitText = (page: Page, text: string, timeout = 20000) =>
  page.waitForFunction((t) => document.body.innerText.includes(t), { timeout }, text);
const textOf = (page: Page, sel: string) =>
  page.$eval(sel, (e) => (e as HTMLElement).innerText).catch(() => "");

async function cleanup() {
  const orders = await db.webOrder.findMany({ where: { buyerEmail: EMAIL } });
  const claimIds = orders.map((o) => o.claimId).filter(Boolean) as string[];
  const claims = await db.claimLink.findMany({
    where: { id: { in: claimIds } },
    include: { invitation: { select: { userId: true } } },
  });
  await db.invitation.deleteMany({ where: { id: { in: claims.map((c) => c.invitationId) } } });
  await db.user.deleteMany({
    where: { id: { in: claims.map((c) => c.invitation.userId) }, role: "CUSTOMER" },
  });
  await db.webOrder.deleteMany({ where: { buyerEmail: EMAIL } });
  await db.voucher.deleteMany({ where: { code: { in: [CODE, FIXED, NEW] } } });
  await db.adminAudit.deleteMany({ where: { actor: ADMIN } });
  await db.user.deleteMany({ where: { email: ADMIN } });
}

async function rules() {
  console.log("1. Aturan potongan");
  const { voucherDiscount, checkVoucher, commissionOf } = await import("../src/lib/vouchers");
  const P = { kind: "PERCENT" as const, maxDiscount: null };
  check(voucherDiscount({ ...P, value: 10 }, 50_000) === 5_000, "10% dari Rp50.000 = Rp5.000");
  check(
    voucherDiscount({ ...P, value: 50, maxDiscount: 10_000 }, 50_000) === 10_000,
    "50% dibatasi maks. Rp10.000",
  );
  check(voucherDiscount({ ...P, value: 99 }, 50_000) === 45_000, "persen dibatasi 90%");
  check(
    voucherDiscount({ kind: "AMOUNT", value: 30_000, maxDiscount: null }, 25_000) === 24_000,
    "potongan nominal > harga → sisa bayar Rp1.000",
  );
  check(commissionOf(45_000, 5) === 2_250 && commissionOf(45_000, null) === 0, "komisi mitra 5%");
  const v = {
    id: "x",
    code: "X",
    kind: "PERCENT" as const,
    value: 10,
    maxDiscount: null,
    minAmount: null,
    quota: null,
    usedCount: 0,
    validFrom: null,
    validUntil: null,
    active: true,
    partnerName: null,
    partnerContact: null,
    commissionPercent: null,
    note: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const err = (r: ReturnType<typeof checkVoucher>) => (r.ok ? "" : r.error);
  check(checkVoucher(v, 50_000).ok, "voucher aktif diterima");
  check(err(checkVoucher({ ...v, active: false }, 50_000)).includes("tidak aktif"), "nonaktif");
  check(err(checkVoucher(null, 50_000)).includes("tidak ditemukan"), "kode tidak ada");
  check(
    err(checkVoucher({ ...v, validUntil: new Date(Date.now() - 1000) }, 50_000)).includes("habis"),
    "masa berlaku habis",
  );
  check(
    err(checkVoucher({ ...v, validFrom: new Date(Date.now() + 86400_000) }, 50_000)).includes(
      "belum berlaku",
    ),
    "belum berlaku",
  );
  check(err(checkVoucher({ ...v, quota: 2, usedCount: 2 }, 50_000)).includes("Kuota"), "kuota");
  check(
    err(checkVoucher({ ...v, minAmount: 50_000 }, 25_000)).includes("minimal"),
    "harga tema minimal",
  );
}

async function main() {
  assertSafeDatabase("e2e-voucher");
  await cleanup();
  await rules();
  await db.voucher.create({
    data: {
      code: CODE,
      kind: "PERCENT",
      value: 10,
      quota: 1,
      partnerName: "WO Uji Melati",
      commissionPercent: 5,
    },
  });
  await db.voucher.create({ data: { code: FIXED, kind: "AMOUNT", value: 5_000 } });

  const browser = await launchBrowser();
  try {
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 1280, height: 900 });

    console.log("2. Link mitra → voucher terpasang di checkout");
    await page.goto(`${base}/?voucher=${CODE.toLowerCase()}`, { waitUntil: "networkidle0" });
    const saved = await page.evaluate(() => localStorage.getItem("undangku:voucher"));
    check(saved?.includes(CODE), "kode dari link diingat browser");
    await page.goto(`${base}/pesan/lili`, { waitUntil: "networkidle0" });
    await waitText(page, "Langkah 1/");
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("ol[aria-label='Langkah pengisian'] button")]
        .find((b) => b.textContent?.includes("Pesan & bayar"))
        ?.click(),
    );
    await page.waitForSelector("[data-testid=order-discount]", { timeout: 20000 });
    check(
      (await textOf(page, "[data-testid=order-discount]")).includes("5.000"),
      "potongan 10% = Rp5.000 tampil",
    );
    check(
      (await textOf(page, "[data-testid=order-total]")).includes("45.000"),
      "total bayar Rp45.000",
    );
    check(
      (await textOf(page, "[data-testid=order-submit]")).includes("45.000"),
      "tombol bayar memakai total setelah potongan",
    );
    await shot(page, "01-voucher-terpasang");

    // ganti ke kode salah → pesan galat, lalu kode nominal
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-voucher] button")]
        .find((b) => b.textContent?.includes("Hapus"))
        ?.click(),
    );
    await page.type("#voucher-code", "TIDAKADA");
    await page.keyboard.press("Enter");
    await waitText(page, "tidak ditemukan");
    check(!(await page.$("[data-testid=order-discount]")), "kode salah → tanpa potongan + galat");
    await shot(page, "02-kode-salah");
    await page.$eval("#voucher-code", (e) => ((e as HTMLInputElement).value = ""));
    await page.click("#voucher-code", { count: 3 });
    await page.keyboard.press("Backspace");
    await page.type("#voucher-code", CODE);
    await page.keyboard.press("Enter");
    await page.waitForSelector("[data-testid=order-discount]");

    console.log("3. Pesanan dengan voucher");
    await page.type("input[name=name]", "Pemesan Voucher");
    await page.type("input[name=email]", EMAIL);
    await page.type("input[name=phone]", "0813 7777 6666");
    await page.click("[data-testid=order-submit]");
    await page.waitForFunction(() => location.pathname === "/pesan/selesai", { timeout: 30000 });
    const order = await db.webOrder.findFirstOrThrow({ where: { buyerEmail: EMAIL } });
    check(
      order.amount === 45_000 &&
        order.listPrice === 50_000 &&
        order.discount === 5_000 &&
        order.voucherCode === CODE,
      `pesanan Rp45.000 (harga Rp50.000 − Rp5.000, ${order.voucherCode})`,
    );

    console.log("4. Lunas → kuota terpakai naik sekali");
    const { applyPaymentOutcome, createWebOrder, WebOrderError } =
      await import("../src/lib/web-orders/service");
    await applyPaymentOutcome(order.midtransOrderId, "paid");
    await applyPaymentOutcome(order.midtransOrderId, "paid");
    const v = await db.voucher.findUniqueOrThrow({ where: { code: CODE } });
    check(v.usedCount === 1, `usedCount = ${v.usedCount} setelah notifikasi lunas ganda`);

    console.log("5. Server menghitung ulang");
    const input = {
      themeId: "lili",
      colorVariant: null,
      eventType: "WEDDING" as const,
      data: order.data,
      buyerName: "Pemesan Voucher",
      buyerEmail: EMAIL,
    };
    const quota = await createWebOrder({ ...input, voucherCode: CODE }).catch((e) =>
      e instanceof WebOrderError ? e.message : String(e),
    );
    check(
      typeof quota === "string" && quota.includes("Kuota"),
      `kuota habis → ditolak server (${quota})`,
    );
    const fixed = await createWebOrder({ ...input, voucherCode: ` ${FIXED.toLowerCase()} ` });
    check(
      fixed.order.amount === 45_000 && fixed.order.voucherCode === FIXED,
      "kode nominal (huruf kecil + spasi dinormalisasi) → Rp45.000",
    );
    const plain = await createWebOrder({ ...input, voucherCode: null });
    check(plain.order.amount === 50_000 && plain.order.discount === 0, "tanpa voucher → Rp50.000");

    console.log("6. Admin voucher & mitra");
    const admin = await db.user.create({
      data: { email: ADMIN, name: "Admin Voucher", role: "ADMIN" },
    });
    const token = await encode({
      token: { sub: admin.id, id: admin.id, name: admin.name, email: admin.email, role: "ADMIN" },
      secret: process.env.AUTH_SECRET!,
      salt: COOKIE,
    });
    const ap = await (await browser.createBrowserContext()).newPage();
    await ap.setViewport({ width: 1280, height: 900 });
    await ap.setCookie({ name: COOKIE, value: token, url: base });
    await ap.goto(`${base}/dashboard/voucher?q=UJI`, { waitUntil: "networkidle0" });
    const row = await textOf(ap, `[data-voucher-row="${CODE}"]`);
    check(
      row.includes("WO Uji Melati") && row.includes("45.000") && row.includes("2.250"),
      "baris mitra: 1 lunas Rp45.000, komisi 5% = Rp2.250",
    );
    check(row.includes("Kuota habis"), "status kuota habis tampil");
    await shot(ap, "03-admin-voucher");
    await ap.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("button")]
        .find((b) => b.textContent?.includes("Voucher baru"))
        ?.click(),
    );
    await ap.waitForSelector("#v-code");
    await ap.type("#v-code", NEW.toLowerCase());
    await ap.type("#v-value", "15");
    await ap.type("#v-max", "7500");
    await ap.type("#v-partner", "WO Uji Baru");
    await ap.type("#v-commission", "8");
    await shot(ap, "04-admin-dialog");
    await ap.click("button[form=voucher-form]");
    await waitText(ap, `Voucher ${NEW} dibuat`);
    const nv = await db.voucher.findUnique({ where: { code: NEW } });
    check(
      nv?.kind === "PERCENT" &&
        nv.value === 15 &&
        nv.maxDiscount === 7_500 &&
        nv.partnerName === "WO Uji Baru" &&
        nv.commissionPercent === 8,
      "dialog: voucher mitra baru tersimpan (kode dinormalisasi)",
    );
    check(
      (await db.adminAudit.count({ where: { actor: ADMIN, action: "voucher.create" } })) === 1,
      "pembuatan voucher tercatat di audit admin",
    );
  } finally {
    await browser.close();
    await cleanup();
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} cek gagal` : "\n✓ semua cek voucher lolos");
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await cleanup().catch(() => {});
  process.exit(1);
});
