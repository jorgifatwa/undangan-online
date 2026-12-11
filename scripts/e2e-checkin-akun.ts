/**
 * Uji Buku Tamu Digital di akun pembeli & dashboard admin (development).
 *
 *   pnpm dev -p 3001
 *   pnpm e2e:checkin-akun [base-url] [--shots=.reference/report/checkin]
 *
 *  - pembeli: tab Check-in → tawaran add-on → aktifkan (simulasi bayar di
 *    development) → atur PIN → link panitia → rekap kedatangan (cari, filter)
 *  - pemilik membuka halaman panitia → langsung masuk tanpa PIN
 *  - admin: link khusus → "Aktifkan Buku Tamu Digital" → pesanan manual + audit
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";

import { PrismaClient, type Prisma } from "@prisma/client";
import { encode } from "next-auth/jwt";
import type { Browser, Page } from "puppeteer-core";

import { dummyFor } from "../src/themes/_shared/dummy";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";
import { purchased } from "./lib/purchase";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const db = new PrismaClient();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// bukan @test.local: di development email itu otomatis dianggap admin
const OWNER = "e2e-checkin-akun@example.com";
const ADMIN =
  (process.env.ADMIN_EMAILS ?? "").split(",")[0]?.trim() || "e2e-checkin-admin@test.local";

const issues: string[] = [];
let passed = 0;
function check(ok: unknown, label: string) {
  if (ok) passed++;
  else issues.push(label);
  console.log(`  ${ok ? "✓" : "✗"} ${label}`);
}

const sessionToken = (id: string, email: string, role: "CUSTOMER" | "ADMIN") =>
  encode({
    token: { sub: id, id, name: "Uji", email, role },
    secret: process.env.AUTH_SECRET!,
    salt: "authjs.session-token",
  });

async function pageAs(browser: Browser, id: string, email: string, role: "CUSTOMER" | "ADMIN") {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  await ctx.setCookie({
    name: "authjs.session-token",
    value: await sessionToken(id, email, role),
    domain: new URL(base).hostname,
    path: "/",
    httpOnly: true,
  });
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push((e as Error).message));
  return { ctx, p, errors };
}

const text = (p: Page, sel: string) =>
  p.evaluate((s) => document.querySelector(s)?.textContent ?? "", sel);
async function clickText(p: Page, re: RegExp, sel = "button, a, [role=menuitem], [role=option]") {
  return p.evaluate(
    (src, s) => {
      const r = new RegExp(src, "i");
      const el = [...document.querySelectorAll<HTMLElement>(s)].find((x) =>
        r.test(x.textContent ?? ""),
      );
      el?.click();
      return !!el;
    },
    re.source,
    sel,
  );
}
async function waitFor(fn: () => Promise<unknown>, ms = 20000) {
  for (let t = 0; t < ms; t += 250) {
    if (await fn()) return true;
    await sleep(250);
  }
  return false;
}

async function makeInvitation(userId: string, slug: string, name: string) {
  await db.invitation.deleteMany({ where: { slug } });
  const inv = await db.invitation.create({
    data: {
      userId,
      slug,
      eventType: "WEDDING",
      themeId: "lili",
      ...purchased("lili"),
      status: "PUBLISHED",
      publishedAt: new Date(),
      activeUntil: new Date(Date.now() + 30 * 86400_000),
      data: dummyFor("WEDDING").data as unknown as Prisma.InputJsonValue,
    },
  });
  await db.claimLink.create({
    data: {
      code: randomBytes(4).toString("hex").toUpperCase(),
      tokenHash: randomBytes(16).toString("hex"),
      source: "MARKETPLACE",
      marketplace: "Shopee",
      customerName: name,
      price: 1000,
      invitationId: inv.id,
      status: "CONFIRMED",
      confirmedAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 86400_000),
    },
  });
  return inv;
}

async function buyer(browser: Browser, ownerId: string) {
  console.log("\n■ Akun pembeli");
  const inv = await makeInvitation(ownerId, "e2e-checkin-akun", "Pembeli Uji");
  await db.guest.create({
    data: { invitationId: inv.id, name: "Budi Santoso", slug: "budi-e2e", kind: "PERSONAL" },
  });
  const grp = await db.guest.create({
    data: { invitationId: inv.id, name: "Alumni SMA", slug: "alumni-e2e", kind: "GROUP" },
  });
  await db.guest.create({
    data: {
      invitationId: inv.id,
      name: "Siti Aminah",
      slug: "siti-e2e",
      kind: "PERSONAL",
      parentId: grp.id,
      group: "Alumni SMA",
      selfAdded: true,
      checkedInAt: new Date(),
    },
  });

  const { ctx, p, errors } = await pageAs(browser, ownerId, OWNER, "CUSTOMER");
  try {
    await p.goto(`${base}/akun/undangan/${inv.id}?tab=checkin`, {
      waitUntil: "networkidle2",
      timeout: 180000,
    });
    check(await p.$("[data-checkin-offer]"), "pembeli: tab Check-in → tawaran add-on");
    check(/Rp\s?49\.000/.test(await text(p, "[data-checkin-offer]")), "pembeli: harga Rp49.000");
    const links = await p.$$eval("[data-checkin-demo-links] a", (as) =>
      as.map((a) => a.getAttribute("href") ?? ""),
    );
    check(
      links.some((h) => h.startsWith("/preview/lili?checkin=1")) &&
        links.some((h) => h.startsWith("/checkin/demo?tema=lili")) &&
        links.includes("/buku-tamu"),
      "pembeli: tautan contoh QR & halaman panitia memakai tema undangan + cara kerja",
    );
    await shot(p, "akun-tawaran");
    await clickText(p, /Aktifkan sekarang/);
    const active = await waitFor(async () => !!(await p.$("[data-checkin-active]")), 60000);
    check(active, "pembeli: aktifkan (simulasi bayar) → menu Check-in aktif");
    const order = await db.order.findFirst({
      where: { invitationId: inv.id, items: { some: { kind: "ADDON", refId: "checkin" } } },
    });
    check(order?.status === "PAID", "pembeli: pesanan add-on lunas tercatat");
    check(
      await db.invitationAddon.findFirst({ where: { invitationId: inv.id, addonId: "checkin" } }),
      "pembeli: add-on terpasang di undangan",
    );
    check(
      (await text(p, "[data-desk-url]")).endsWith(`/checkin/${inv.slug}`),
      "pembeli: link halaman panitia tampil",
    );
    check(
      await waitFor(async () =>
        /1 dari 2 tamu sudah hadir/.test(await text(p, "[data-checkin-summary]")),
      ),
      `pembeli: rekap 1 dari 2 hadir (${await text(p, "[data-checkin-summary]")})`,
    );

    // PIN
    await p.type('input[name="checkin-pin"]', "12345");
    check(
      await p.$eval(
        '[data-checkin-active] form button[type="submit"]',
        (b) => (b as HTMLButtonElement).disabled,
      ),
      "pembeli: PIN 5 angka → tombol simpan nonaktif",
    );
    await p.type('input[name="checkin-pin"]', "6");
    await p.click('[data-checkin-active] form button[type="submit"]');
    const saved = await waitFor(async () =>
      /Sudah diatur/.test(await text(p, "[data-checkin-active]")),
    );
    check(saved, "pembeli: PIN disimpan → status Sudah diatur");
    const st = await db.invitation.findUnique({ where: { id: inv.id } });
    check(
      st?.checkinPinHash && st.checkinPinVersion === 1,
      "pembeli: PIN tersimpan (hash, versi 1)",
    );

    // filter & cari
    await p.click('[aria-label="Filter kedatangan"]');
    await sleep(300);
    await clickText(p, /^Belum hadir$/, "[role=option]");
    await sleep(400);
    const rows = await p.$$eval("[data-checkin-active] tbody tr", (trs) =>
      trs.map((t) => t.textContent ?? ""),
    );
    check(
      rows.length === 1 && /Budi Santoso/.test(rows[0]),
      `pembeli: filter Belum hadir → Budi (${rows.length})`,
    );
    await p.click('[aria-label="Filter kedatangan"]');
    await sleep(300);
    await clickText(p, /^Semua tamu$/, "[role=option]");
    await p.type('[aria-label="Cari tamu"]', "alumni");
    await sleep(400);
    const rows2 = await p.$$eval("[data-checkin-active] tbody tr", (trs) =>
      trs.map((t) => t.textContent ?? ""),
    );
    check(
      rows2.length === 1 && /Siti Aminah.*Hadir/.test(rows2[0]),
      "pembeli: cari grup → Siti, Hadir",
    );
    await shot(p, "akun-checkin");

    // pemilik membuka halaman panitia → langsung masuk
    await p.goto(`${base}/checkin/${inv.slug}`, { waitUntil: "networkidle2" });
    check(
      (await p.$("[data-desk-count]")) && !(await p.$("#desk-pin")),
      "pemilik: halaman panitia tanpa PIN",
    );
    check(!(await clickText(p, /^Keluar$/, "header button")), "pemilik: tanpa tombol Keluar");
    check(
      errors.length === 0,
      `pembeli: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
    );
  } finally {
    await ctx.close();
  }
}

async function admin(browser: Browser, ownerId: string) {
  console.log("\n■ Admin");
  if (!ADMIN) return check(false, "admin: ADMIN_EMAILS kosong");
  const inv = await makeInvitation(ownerId, "e2e-checkin-admin", "Pembeli Marketplace Uji");
  const adminUser = await db.user.upsert({
    where: { email: ADMIN },
    update: {},
    create: { email: ADMIN, name: "Admin", role: "ADMIN" },
  });
  const { ctx, p, errors } = await pageAs(browser, adminUser.id, ADMIN, "ADMIN");
  try {
    await p.goto(`${base}/dashboard/link-khusus?q=e2e-checkin-admin`, {
      waitUntil: "networkidle2",
      timeout: 180000,
    });
    await p.click('[aria-label="Aksi Pembeli Marketplace Uji"]');
    await sleep(400);
    check(
      await clickText(p, /Aktifkan Buku Tamu Digital/, "[role=menuitem]"),
      "admin: menu Aktifkan Buku Tamu Digital",
    );
    await sleep(400);
    await clickText(p, /^Aktifkan$/, "[role=alertdialog] button");
    const ok = await waitFor(
      async () =>
        !!(await db.invitationAddon.findFirst({
          where: { invitationId: inv.id, addonId: "checkin" },
        })),
    );
    check(ok, "admin: add-on aktif");
    const order = await db.order.findFirst({ where: { invitationId: inv.id } });
    check(
      order?.status === "PAID" && order.paymentType === "manual",
      "admin: pesanan lunas manual",
    );
    check(
      await db.adminAudit.findFirst({ where: { invitationId: inv.id, action: "addon.grant" } }),
      "admin: tercatat di audit",
    );
    await waitFor(async () => /Buku Tamu Digital/.test(await text(p, "main")));
    check(
      /\+ Buku Tamu Digital/.test(await text(p, "main")),
      "admin: penanda + Buku Tamu Digital di baris",
    );
    await p.click('[aria-label="Aksi Pembeli Marketplace Uji"]');
    await sleep(400);
    check(
      !(await clickText(p, /Aktifkan Buku Tamu Digital/, "[role=menuitem]")),
      "admin: menu aktivasi hilang setelah aktif",
    );
    check(
      errors.length === 0,
      `admin: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
    );
  } finally {
    await ctx.close();
  }
}

async function shot(p: Page, name: string) {
  if (shots)
    await p.screenshot({ path: `${shots}/${name}.png` as `${string}.png`, fullPage: true });
}

async function main() {
  assertSafeDatabase("e2e-checkin-akun");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const owner = await db.user.upsert({
    where: { email: OWNER },
    update: { role: "CUSTOMER" },
    create: { email: OWNER, name: "Pembeli Uji", role: "CUSTOMER" },
  });
  const browser = await launchBrowser();
  const started = Date.now();
  try {
    await buyer(browser, owner.id);
    await admin(browser, owner.id);
  } finally {
    await browser.close();
    await db.user.deleteMany({
      where: { email: { in: [OWNER, "e2e-checkin-admin@test.local"] } },
    });
    await db.$disconnect();
  }
  console.log(
    `\n${passed} lulus, ${issues.length} masalah (${Math.round((Date.now() - started) / 1000)} dtk)`,
  );
  for (const i of issues) console.log(`  ✗ ${i}`);
  process.exit(issues.length ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await db.$disconnect();
  process.exit(1);
});
