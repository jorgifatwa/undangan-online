/**
 * Uji JENIS ACARA Lamaran & Syukuran:
 *
 *   pnpm dev
 *   pnpm e2e:lamaran-syukuran [base-url] [--shots=.reference/report/lamaran-syukuran]
 *
 *  1. data awal wizard: nama acara, kutipan per jenis syukuran, salam, slug
 *  2. pratinjau tiap tema yang mendukung × lamaran/syukuran: kicker sampul, teks
 *     tanpa jenis acara lain, judul profil, teks pembuka, tanpa error JS
 *  3. katalog /tema?acara=lamaran & ?acara=syukuran hanya tema yang mendukung
 *  4. /pesan?acara=syukuran → pilih "Wisuda" → pesanan SYUKURAN → lunas →
 *     undangan SYUKURAN (occasion wisuda); langkah "Calon mempelai" untuk lamaran
 *  5. link khusus (admin) LAMARAN & SYUKURAN, dan tema tanpa lamaran → jenis pertama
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
const EMAIL = "pemesan-syukuran@example.com";
const CLAIM_NAME = "Pembeli Lamaran Uji";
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
const clickStep = (page: Page, label: string) =>
  page.evaluate(
    (l) =>
      [...document.querySelectorAll<HTMLElement>("ol[aria-label='Langkah pengisian'] button")]
        .find((b) => b.textContent?.includes(l))
        ?.click(),
    label,
  );
const stepLabels = (page: Page) =>
  page.$$eval("ol[aria-label='Langkah pengisian'] button", (b) =>
    b.map((x) => x.textContent ?? ""),
  );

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

  const lv = wizardSchema.parse({
    eventType: "LAMARAN",
    brideName: "Sekar Ayu Larasati",
    brideNickname: "Sekar",
    groomName: "Raka Aditya Pradipta",
    groomNickname: "Raka",
    date: "2027-01-22",
    timezone: "WIB",
    city: "Bandung",
    greeting: "islami",
    quoteId: defaultQuoteId("LAMARAN", "islami"),
    themeId: "ranting-teduh",
  });
  const l = buildInitialData(lv);
  check(l.eventType === "LAMARAN", "jenis acara LAMARAN");
  if (l.eventType === "LAMARAN") {
    check(
      l.data.events.length === 1 && l.data.events[0].name === "Acara Lamaran",
      "lamaran: satu acara bernama Acara Lamaran",
    );
    check(
      l.data.bride.fullName === "Sekar Ayu Larasati" && l.data.groom.nickname === "Raka",
      "data kedua calon tersimpan",
    );
    check(l.data.greeting?.style === "islami", "lamaran: salam islami");
  }
  check(slugBase(lv) === "Sekar Raka lamaran", `slug dasar "${slugBase(lv)}"`);

  const expected = {
    rumahBaru: ["Syukuran Rumah Baru", "Al-Mu'minun: 29"],
    wisuda: ["Syukuran Wisuda", "Al-Mujadilah: 11"],
    purnabakti: ["Tasyakuran Purnabakti", "Ibrahim: 7"],
    walimatussafar: ["Walimatussafar", "Al-Baqarah: 197"],
    umum: ["Tasyakuran", "Ibrahim: 7"],
  } as const;
  for (const [occasion, [eventName, source]] of Object.entries(expected)) {
    const sv = wizardSchema.parse({
      eventType: "SYUKURAN",
      name: "Keluarga Bapak Ahmad Fauzi",
      nickname: "Keluarga Ahmad Fauzi",
      occasion,
      date: "2027-01-02",
      timezone: "WIB",
      city: "Cimahi",
      quoteId: defaultQuoteId("SYUKURAN", "islami", occasion as keyof typeof expected),
      themeId: "ranting-teduh",
    });
    const s = buildInitialData(sv);
    check(
      s.eventType === "SYUKURAN" &&
        s.data.occasion === occasion &&
        s.data.events[0].name === eventName &&
        s.data.quote?.source?.includes(source) &&
        s.data.greeting?.style === "islami",
      `syukuran ${occasion}: acara "${eventName}", ${source}, salam islami`,
    );
    if (occasion === "wisuda")
      check(
        s.eventType === "SYUKURAN" && s.data.celebrant.age === undefined,
        "syukuran tidak menyimpan usia",
      );
  }
  const su = buildInitialData(
    wizardSchema.parse({
      eventType: "SYUKURAN",
      name: "Keluarga Wijaya",
      occasion: "",
      greeting: "umum",
      date: "2027-01-02",
      timezone: "WIB",
      city: "Jakarta",
      quoteId: defaultQuoteId("SYUKURAN", "umum"),
      themeId: "ranting-teduh",
    }),
  );
  check(
    su.eventType === "SYUKURAN" &&
      su.data.greeting?.style === "umum" &&
      defaultQuoteId("SYUKURAN", "umum") === "syukur-umum",
    "syukuran salam umum → kutipan umum",
  );
}

async function main() {
  assertSafeDatabase("e2e-lamaran-syukuran");
  await cleanup();
  await initialData();
  const { THEME_MANIFESTS } = await import("../src/themes/registry");
  const supports = (t: string) =>
    THEME_MANIFESTS.filter((m) => (m.eventTypes as readonly string[]).includes(t));
  const lamaranThemes = supports("LAMARAN");
  const syukuranThemes = supports("SYUKURAN");
  check(
    lamaranThemes.some((t) => t.id === "ranting-teduh") && lamaranThemes.length >= 3,
    `tema lamaran: ${lamaranThemes.map((t) => t.id).join(", ")}`,
  );
  check(
    syukuranThemes.some((t) => t.id === "ranting-teduh") && syukuranThemes.length >= 3,
    `tema syukuran: ${syukuranThemes.map((t) => t.id).join(", ")}`,
  );

  const browser = await launchBrowser();
  try {
    console.log("2. Pratinjau tema");
    const cases = [
      ...lamaranThemes.map((t) => [t.id, "lamaran", t.tier] as const),
      ...syukuranThemes.map((t) => [t.id, "syukuran", t.tier] as const),
    ];
    for (const [id, acara, tier] of cases) {
      // tema Basic memakai label baku; tema lain boleh berlabel sesuai desainnya
      const basic = tier === "basic";
      const p = await browser.newPage();
      const errs: string[] = [];
      p.on("pageerror", (e) => errs.push(String(e)));
      await p.setViewport(MOBILE_VIEWPORT);
      await p.goto(`${base}/preview/${id}?acara=${acara}&bare=1`, {
        waitUntil: "networkidle0",
        timeout: 120000,
      });
      const cover = await bodyText(p);
      const kicker =
        acara === "lamaran"
          ? basic
            ? /the engagement of/i
            : /engage|lamaran|maminang|peningsetan/i
          : /syukuran rumah baru/i;
      // tema non-Basic boleh menaruh label lamaran di hero setelah sampul dibuka (diperiksa di bawah)
      if (basic || acara !== "lamaran") check(kicker.test(cover), `${id} ${acara}: kicker sampul`);
      await shot(p, `${id}-${acara}-sampul`);
      await p.goto(`${base}/preview/${id}?acara=${acara}&bare=1&open=1`, {
        waitUntil: "networkidle0",
        timeout: 120000,
      });
      for (let i = 0; i < 14; i++) {
        await p.evaluate(() => scrollBy(0, innerHeight));
        await sleep(250);
      }
      await sleep(600);
      // innerText melewatkan section yang tergulir keluar (content-visibility) → baca teks section
      const sections = await p.evaluate(() =>
        [...document.querySelectorAll("[data-inv-section]")].map((s) => s.textContent).join(" "),
      );
      // ucapan contoh lamaran menyebut "hari pernikahan" — bagian ucapan dikecualikan
      const own = await p.evaluate(() =>
        [...document.querySelectorAll("[data-inv-section]")]
          .filter((s) => !/ucapan|wishes/i.test(s.getAttribute("data-inv-section") ?? ""))
          .map((s) => s.textContent)
          .join(" "),
      );
      const bad =
        acara === "lamaran"
          ? /.{0,25}(pernikahan|ulang tahun|ananda|akad nikah|resepsi).{0,25}/i
          : /.{0,25}(mempelai|pernikahan|ulang tahun|ananda|lamaran).{0,25}/i;
      const wrong = own.match(bad)?.[0];
      check(!wrong, `${id} ${acara}: tanpa teks acara lain${wrong ? ` ("${wrong}")` : ""}`);
      if (acara === "lamaran") {
        if (!basic)
          check(kicker.test(`${cover} ${sections}`), `${id} lamaran: label lamaran (sampul/hero)`);
        check(
          (basic ? /calon mempelai/i : /calon|engage/i).test(sections),
          `${id} lamaran: judul profil "Calon Mempelai"`,
        );
        check(/acara lamaran/i.test(sections), `${id} lamaran: teks pembuka & acara lamaran`);
      } else {
        check(
          /acara syukuran rumah baru/i.test(sections),
          `${id} syukuran: teks pembuka "acara syukuran rumah baru"`,
        );
        check(/Al-Mu'minun: 29/i.test(sections), `${id} syukuran: ayat rumah baru`);
      }
      check(errs.length === 0, `${id} ${acara}: tanpa error JS ${errs.join(" | ")}`);
      await p.close();
    }

    console.log("3. Katalog");
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 1280, height: 900 });
    for (const [acara, themes] of [
      ["lamaran", lamaranThemes],
      ["syukuran", syukuranThemes],
    ] as const) {
      await page.goto(`${base}/tema?acara=${acara}`, {
        waitUntil: "networkidle0",
        timeout: 120000,
      });
      const hrefs = await page.$$eval("a[href^='/pesan/']", (a) =>
        a.map((x) => x.getAttribute("href") ?? ""),
      );
      check(
        hrefs.length === themes.length &&
          hrefs.every((h) => h.endsWith(`?acara=${acara}`)) &&
          hrefs.some((h) => h.startsWith("/pesan/ranting-teduh")),
        `/tema?acara=${acara}: ${hrefs.length} tema termasuk Ranting Teduh, link membawa ?acara`,
      );
    }

    console.log("4. Pesan lewat website");
    await page.goto(`${base}/pesan/ranting-teduh?acara=lamaran`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await page.waitForFunction(() => document.body.innerText.includes("Langkah 1/"), {
      timeout: 30000,
    });
    const lSteps = await stepLabels(page);
    check(
      lSteps.some((s) => s.includes("Calon mempelai")),
      `lamaran: langkah "Calon mempelai" (${lSteps.join(" · ")})`,
    );

    await page.goto(`${base}/pesan/ranting-teduh?acara=syukuran`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await page.waitForFunction(() => document.body.innerText.includes("Langkah 1/"), {
      timeout: 30000,
    });
    const sSteps = await stepLabels(page);
    check(
      sSteps.some((s) => s.includes("Tuan rumah")),
      `syukuran: langkah "Tuan rumah" (${sSteps.join(" · ")})`,
    );
    await clickStep(page, "Tuan rumah");
    await page.waitForSelector("#f-occasion", { timeout: 15000 });
    await page.select("#f-occasion", "wisuda");
    await page.waitForFunction(
      () => document.body.innerText.includes("Judul undangan: “Syukuran Wisuda”"),
      { timeout: 10000 },
    );
    check(true, "pilih jenis syukuran Wisuda → petunjuk judul berubah");
    check((await bodyText(page)).includes("Nama tuan rumah"), 'form tuan rumah: "Nama tuan rumah"');
    await shot(page, "pesan-tuan-rumah");
    await clickStep(page, "Pesan & bayar");
    await page.waitForSelector("[data-testid=order-price]");
    check(
      (await page.$eval("[data-testid=order-price]", (e) => e.textContent ?? "")).includes(
        "25.000",
      ),
      "harga tema Basic Rp25.000",
    );
    await page.type("input[name=name]", "Pemesan Syukuran");
    await page.type("input[name=email]", EMAIL);
    await page.click("[data-testid=order-submit]");
    await page.waitForFunction(() => location.pathname === "/pesan/selesai", { timeout: 30000 });
    const order = await db.webOrder.findFirstOrThrow({ where: { buyerEmail: EMAIL } });
    check(order.eventType === "SYUKURAN", `pesanan jenis ${order.eventType}`);
    const { applyPaymentOutcome } = await import("../src/lib/web-orders/service");
    await applyPaymentOutcome(order.midtransOrderId, "paid");
    const paid = await db.webOrder.findUniqueOrThrow({ where: { id: order.id } });
    const claim = paid.claimId
      ? await db.claimLink.findUnique({
          where: { id: paid.claimId },
          include: { invitation: true },
        })
      : null;
    check(
      claim?.invitation.eventType === "SYUKURAN" &&
        (claim.invitation.data as { occasion?: string }).occasion === "wisuda",
      "lunas → undangan SYUKURAN (wisuda)",
    );

    console.log("5. Link khusus");
    const { createClaim } = await import("../src/lib/claims/service");
    const { claim: c } = await createClaim({
      source: "MARKETPLACE",
      themeId: "ranting-teduh",
      customerName: CLAIM_NAME,
      marketplace: "Shopee",
      eventType: "LAMARAN",
    });
    const inv = await db.invitation.findUniqueOrThrow({ where: { id: c.invitationId } });
    const data = inv.data as { events?: { name?: string }[]; bride?: unknown };
    check(
      inv.eventType === "LAMARAN" && data.events?.[0]?.name === "Acara Lamaran" && !!data.bride,
      "undangan LAMARAN: Acara Lamaran, data pasangan",
    );
    const { claim: c2 } = await createClaim({
      source: "MARKETPLACE",
      themeId: "ranting-teduh",
      customerName: CLAIM_NAME,
      eventType: "SYUKURAN",
    });
    const inv2 = await db.invitation.findUniqueOrThrow({ where: { id: c2.invitationId } });
    const d2 = inv2.data as { occasion?: string; greeting?: { style?: string } };
    check(
      inv2.eventType === "SYUKURAN" && d2.occasion === "umum" && d2.greeting?.style === "islami",
      "undangan SYUKURAN: tasyakuran umum, salam islami",
    );
    const { claim: c3 } = await createClaim({
      source: "MARKETPLACE",
      themeId: "lentera-kecil",
      customerName: CLAIM_NAME,
      eventType: "LAMARAN",
    });
    const inv3 = await db.invitation.findUniqueOrThrow({ where: { id: c3.invitationId } });
    check(inv3.eventType === "AQIQAH", "tema tanpa lamaran → jenis acara pertama tema");
  } finally {
    await browser.close();
    await cleanup();
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} cek gagal` : "\n✓ semua cek lamaran & syukuran lolos");
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await cleanup().catch(() => {});
  process.exit(1);
});
