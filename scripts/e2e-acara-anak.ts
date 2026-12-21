/**
 * Uji JENIS ACARA ANAK islami (Aqiqah & Khitanan):
 *
 *   pnpm dev
 *   pnpm e2e:acara-anak [base-url] [--shots=.reference/report/aqiqah]
 *
 *  1. data awal wizard: nama acara, salam islami, kutipan hadis, slug, jenis kelamin
 *  2. pratinjau tiap tema yang mendukung × aqiqah/khitanan: kicker sampul, teks
 *     tanpa "ulang tahun/mempelai/pernikahan", penutup ditandatangani orang tua,
 *     "putra" sesuai jenis kelamin, tanpa error JS
 *  3. katalog /tema?acara=aqiqah hanya tema yang mendukung + link pesan membawa ?acara
 *  4. /pesan?acara=aqiqah → pesanan AQIQAH → lunas → undangan AQIQAH
 *  5. link khusus (admin) dengan jenis acara KHITANAN → undangan KHITANAN
 * Hanya ke database lokal (assertSafeDatabase); data uji dibersihkan di akhir.
 */
import { PrismaClient } from "@prisma/client";
import type { Page } from "puppeteer-core";

import { launchBrowser, MOBILE_VIEWPORT } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const db = new PrismaClient();
const EMAIL = "pemesan-aqiqah@example.com";
const CLAIM_NAME = "Pembeli Khitanan Uji";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let failed = 0;
function check(ok: unknown, label: string) {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}`);
  if (!ok) failed++;
}
async function shot(page: Page, name: string, fullPage = false) {
  if (!shots) return;
  const fs = await import("node:fs");
  fs.mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage });
}
const bodyText = (page: Page) => page.evaluate(() => document.body.innerText);

async function cleanup() {
  const orders = await db.webOrder.findMany({ where: { buyerEmail: EMAIL } });
  const claims = await db.claimLink.findMany({
    where: {
      OR: [{ id: { in: orders.map((o) => o.claimId ?? "-") } }, { customerName: CLAIM_NAME }],
    },
    include: { invitation: { select: { userId: true } } },
  });
  await db.invitation.deleteMany({ where: { id: { in: claims.map((c) => c.invitationId) } } });
  await db.user.deleteMany({
    where: { id: { in: claims.map((c) => c.invitation.userId) }, role: "CUSTOMER" },
  });
  await db.webOrder.deleteMany({ where: { buyerEmail: EMAIL } });
}

async function initialData() {
  console.log("1. Data awal wizard");
  const { buildInitialData, slugBase, wizardSchema } =
    await import("../src/lib/invitations/initial-data");
  const { defaultQuoteId } = await import("../src/lib/quotes");
  const v = wizardSchema.parse({
    eventType: "AQIQAH",
    name: "Hana Salsabila",
    nickname: "Hana",
    gender: "P",
    birthDate: "2026-12-01",
    date: "2027-01-10",
    timezone: "WIB",
    city: "Bandung",
    quoteId: defaultQuoteId("AQIQAH"),
    themeId: "untai-kelopak",
  });
  const inv = buildInitialData(v);
  check(inv.eventType === "AQIQAH", "jenis acara AQIQAH");
  if (inv.eventType === "AQIQAH") {
    check(inv.data.events[0].name === "Tasyakuran Aqiqah", "nama acara bawaan Tasyakuran Aqiqah");
    check(inv.data.greeting?.style === "islami", "salam islami bawaan");
    check(inv.data.quote?.source?.includes("Abu Dawud"), "kutipan bawaan hadis aqiqah");
    check(
      inv.data.celebrant.gender === "P" && inv.data.celebrant.birthDate === "2026-12-01",
      "jenis kelamin & tanggal lahir tersimpan",
    );
  }
  check(slugBase(v) === "Hana aqiqah", `slug dasar "${slugBase(v)}"`);
  const k = buildInitialData(
    wizardSchema.parse({
      ...v,
      eventType: "KHITANAN",
      age: "8",
      quoteId: defaultQuoteId("KHITANAN"),
    }),
  );
  check(
    k.eventType === "KHITANAN" &&
      k.data.events[0].name === "Walimatul Khitan" &&
      k.data.celebrant.age === 8,
    "khitanan: Walimatul Khitan + usia",
  );
  check(
    k.eventType === "KHITANAN" && k.data.celebrant.birthDate === undefined,
    "khitanan tidak menyimpan tanggal lahir",
  );
}

async function main() {
  assertSafeDatabase("e2e-acara-anak");
  await cleanup();
  await initialData();
  const { THEME_MANIFESTS } = await import("../src/themes/registry");
  const childThemes = THEME_MANIFESTS.filter((m) =>
    (m.eventTypes as readonly string[]).includes("AQIQAH"),
  );
  check(
    childThemes.length >= 2,
    `tema aqiqah/khitanan: ${childThemes.map((t) => t.id).join(", ")}`,
  );

  const browser = await launchBrowser();
  try {
    console.log("2. Pratinjau tema");
    for (const t of childThemes)
      for (const acara of ["aqiqah", "khitanan"]) {
        const p = await browser.newPage();
        const errs: string[] = [];
        p.on("pageerror", (e) => errs.push(String(e)));
        await p.setViewport(MOBILE_VIEWPORT);
        await p.goto(`${base}/preview/${t.id}?acara=${acara}&bare=1`, {
          waitUntil: "networkidle0",
          timeout: 120000,
        });
        const cover = await bodyText(p);
        const kicker = acara === "aqiqah" ? /tasyakuran aqiqah/i : /walimatul khitan/i;
        check(kicker.test(cover), `${t.id} ${acara}: kicker sampul`);
        await shot(p, `${t.id}-${acara}-sampul`);
        await p.goto(`${base}/preview/${t.id}?acara=${acara}&bare=1&open=1`, {
          waitUntil: "networkidle0",
          timeout: 120000,
        });
        for (let i = 0; i < 14; i++) {
          await p.evaluate(() => scrollBy(0, innerHeight));
          await sleep(250);
        }
        await sleep(600);
        const text = await bodyText(p);
        // innerText melewatkan section yang tergulir keluar (content-visibility) → baca teks section
        const sections = await p.evaluate(() =>
          [...document.querySelectorAll("[data-inv-section]")].map((s) => s.textContent).join(" "),
        );
        const wrong = text.match(/.{0,25}(ulang tahun|mempelai|pernikahan|pesta).{0,25}/i)?.[0];
        check(!wrong, `${t.id} ${acara}: tanpa teks acara lain${wrong ? ` ("${wrong}")` : ""}`);
        check(
          /Putra dari/.test(sections) && /putra kami/i.test(sections),
          `${t.id} ${acara}: "putra" sesuai jenis kelamin`,
        );
        check(
          /beserta keluarga besar/i.test(text) && /Bapak .+/.test(text),
          `${t.id} ${acara}: penutup ditandatangani orang tua`,
        );
        check(errs.length === 0, `${t.id} ${acara}: tanpa error JS ${errs.join(" | ")}`);
        await p.close();
      }

    console.log("3. Katalog");
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`${base}/tema?acara=aqiqah`, { waitUntil: "networkidle0", timeout: 120000 });
    const hrefs = await page.$$eval("a[href^='/pesan/']", (a) =>
      a.map((x) => x.getAttribute("href") ?? ""),
    );
    check(
      hrefs.length === childThemes.length && hrefs.every((h) => h.endsWith("?acara=aqiqah")),
      `/tema?acara=aqiqah: ${hrefs.length} tema, link pesan membawa ?acara=aqiqah`,
    );
    check(
      (await bodyText(page)).includes("Khitanan"),
      "filter jenis acara menampilkan Aqiqah & Khitanan",
    );

    console.log("4. Pesan Aqiqah lewat website");
    await page.goto(`${base}/pesan/untai-kelopak?acara=aqiqah`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await page.waitForFunction(() => document.body.innerText.includes("Langkah 1/"), {
      timeout: 30000,
    });
    check(!!(await page.$("[data-testid=event-switch]")), "pilihan jenis acara di langkah tema");
    const steps = await page.$$eval("ol[aria-label='Langkah pengisian'] button", (b) =>
      b.map((x) => x.textContent ?? ""),
    );
    check(
      steps.some((s) => s.includes("Ananda")),
      `langkah profil "Ananda" (${steps.join(" · ")})`,
    );
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("ol[aria-label='Langkah pengisian'] button")]
        .find((b) => b.textContent?.includes("Ananda"))
        ?.click(),
    );
    await page.waitForSelector("input[name='celebrant.birthDate']", { timeout: 15000 });
    check(
      !!(await page.$("select[name='celebrant.gender'], [id='f-celebrant.gender']")) ||
        (await bodyText(page)).includes("Jenis kelamin"),
      "form anak: tanggal lahir & jenis kelamin",
    );
    await shot(page, "pesan-ananda");
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("ol[aria-label='Langkah pengisian'] button")]
        .find((b) => b.textContent?.includes("Pesan & bayar"))
        ?.click(),
    );
    await page.waitForSelector("[data-testid=order-price]");
    check(
      (await page.$eval("[data-testid=order-price]", (e) => e.textContent ?? "")).includes(
        "25.000",
      ),
      "harga tema Basic Rp25.000",
    );
    await page.type("input[name=name]", "Pemesan Aqiqah");
    await page.type("input[name=email]", EMAIL);
    await page.click("[data-testid=order-submit]");
    await page.waitForFunction(() => location.pathname === "/pesan/selesai", { timeout: 30000 });
    const order = await db.webOrder.findFirstOrThrow({ where: { buyerEmail: EMAIL } });
    check(order.eventType === "AQIQAH", `pesanan jenis ${order.eventType}`);
    const { applyPaymentOutcome } = await import("../src/lib/web-orders/service");
    await applyPaymentOutcome(order.midtransOrderId, "paid");
    const paid = await db.webOrder.findUniqueOrThrow({ where: { id: order.id } });
    const claim = paid.claimId
      ? await db.claimLink.findUnique({
          where: { id: paid.claimId },
          include: { invitation: true },
        })
      : null;
    check(claim?.invitation.eventType === "AQIQAH", "lunas → undangan AQIQAH");

    console.log("5. Link khusus Khitanan");
    const { createClaim } = await import("../src/lib/claims/service");
    const { claim: c } = await createClaim({
      source: "MARKETPLACE",
      themeId: "rona-cat-air",
      customerName: CLAIM_NAME,
      marketplace: "Shopee",
      eventType: "KHITANAN",
    });
    const inv = await db.invitation.findUniqueOrThrow({ where: { id: c.invitationId } });
    const data = inv.data as { events?: { name?: string }[]; greeting?: { style?: string } };
    check(
      inv.eventType === "KHITANAN" &&
        data.events?.[0]?.name === "Walimatul Khitan" &&
        data.greeting?.style === "islami",
      "undangan KHITANAN: Walimatul Khitan, salam islami",
    );
    const { claim: c2 } = await createClaim({
      source: "MARKETPLACE",
      themeId: "pita-krayon",
      customerName: CLAIM_NAME,
      eventType: "AQIQAH",
    });
    const inv2 = await db.invitation.findUniqueOrThrow({ where: { id: c2.invitationId } });
    check(inv2.eventType === "BIRTHDAY", "tema tanpa aqiqah → jenis acara pertama tema");
  } finally {
    await browser.close();
    await cleanup();
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} cek gagal` : "\n✓ semua cek acara anak lolos");
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await cleanup().catch(() => {});
  process.exit(1);
});
