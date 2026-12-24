/**
 * Uji JENIS ACARA Reuni & Event Komunitas:
 *
 *   pnpm dev
 *   pnpm e2e:reuni-komunitas [base-url] [--shots=.reference/report/reuni-komunitas]
 *
 *  1. data awal wizard: nama acara & kutipan per jenis reuni/komunitas, salam bawaan
 *     umum, jenis acara lain dinormalkan ke jenis umum, slug
 *  2. pratinjau tiap tema yang mendukung × reuni/komunitas: kicker sampul, teks tanpa
 *     jenis acara lain, "Penyelenggara", kontak panitia WhatsApp, Iuran / HTM (reuni),
 *     "Pesan & Kesan", tanda tangan panitia, tanpa error JS
 *  3. katalog /tema?acara=reuni & ?acara=komunitas hanya tema yang mendukung
 *  4. /pesan?acara=reuni → langkah "Penyelenggara" → "Reuni Alumni" + kontak panitia +
 *     amplop Iuran / HTM → pesanan REUNI → lunas → undangan REUNI (kampus, iuran)
 *  5. link khusus (admin) REUNI & KOMUNITAS, dan tema tanpa reuni → jenis pertama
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
const EMAIL = "pemesan-reuni@example.com";
const CLAIM_NAME = "Pembeli Reuni Uji";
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
const clickButton = (page: Page, label: string) =>
  page.evaluate(
    (l) =>
      [...document.querySelectorAll<HTMLElement>("button")]
        .find((b) => b.textContent?.trim().replace(/^\+\s*/, "") === l)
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
  type Kind = Parameters<typeof defaultQuoteId>[2];

  const expected = {
    REUNI: {
      sekolah: ["Reuni Akbar", "Al-Hujurat: 10"],
      kampus: ["Reuni Alumni", "Al-Hujurat: 10"],
      keluarga: ["Temu Kangen Keluarga", "Ar-Ra'd: 21"],
      kantor: ["Reuni Rekan Kerja", "Al-Hujurat: 10"],
      reuniUmum: ["Reuni", "Al-Hujurat: 10"],
    },
    KOMUNITAS: {
      gathering: ["Gathering Komunitas", "Al-Hujurat: 13"],
      halalBihalal: ["Halal Bihalal", "Ali 'Imran: 134"],
      bukber: ["Buka Puasa Bersama", "Al-Baqarah: 183"],
      seminar: ["Seminar & Workshop", "Al-Mujadilah: 11"],
      komunitasUmum: ["Acara Komunitas", "Al-Hujurat: 13"],
    },
  } as const;
  for (const [eventType, kinds] of Object.entries(expected) as [
    keyof typeof expected,
    Record<string, readonly [string, string]>,
  ][]) {
    for (const [occasion, [eventName, source]] of Object.entries(kinds)) {
      // salam islami → ayat sesuai jenis acara
      const v = wizardSchema.parse({
        eventType,
        name: eventType === "REUNI" ? "Alumni SMAN 3 Bandung 2010" : "Komunitas Sepeda Bandung",
        nickname: eventType === "REUNI" ? "Angkatan 2010" : "Gowes Bandung",
        occasion,
        greeting: "islami",
        date: "2027-02-06",
        timezone: "WIB",
        city: "Bandung",
        quoteId: defaultQuoteId(eventType, "islami", occasion as Kind),
        themeId: "temu-riang",
      });
      const d = buildInitialData(v);
      check(
        d.eventType === eventType &&
          d.data.occasion === occasion &&
          d.data.events[0].name === eventName &&
          d.data.events[0].id === eventType.toLowerCase() &&
          d.data.quote?.source?.includes(source) &&
          d.data.greeting?.style === "islami" &&
          d.data.celebrant.age === undefined,
        `${eventType.toLowerCase()} ${occasion}: acara "${eventName}", ${source}`,
      );
    }
  }

  // tanpa salam → bawaan umum; kutipan umum per jenis acara
  for (const [eventType, quote] of [
    ["REUNI", "reuni-umum"],
    ["KOMUNITAS", "komunitas-umum"],
  ] as const) {
    const v = wizardSchema.parse({
      eventType,
      name: "Keluarga Besar Trah Sastro",
      date: "2027-02-06",
      timezone: "WIB",
      city: "Yogyakarta",
      quoteId: defaultQuoteId(eventType, "umum"),
      themeId: "temu-riang",
    });
    const d = buildInitialData(v);
    check(
      defaultQuoteId(eventType, "umum") === quote &&
        d.eventType === eventType &&
        d.data.greeting?.style === "umum" &&
        d.data.occasion === (eventType === "REUNI" ? "reuniUmum" : "komunitasUmum"),
      `${eventType.toLowerCase()}: salam bawaan umum, jenis umum, kutipan ${quote}`,
    );
    if (eventType === "REUNI")
      check(slugBase(v) === "Keluarga reuni", `slug dasar reuni "${slugBase(v)}"`);
    else check(slugBase(v).trim() === "Keluarga", `slug dasar komunitas "${slugBase(v)}"`);
  }

  // jenis milik acara lain → jenis umum acara ini
  const wrong = buildInitialData(
    wizardSchema.parse({
      eventType: "KOMUNITAS",
      name: "Komunitas Baca",
      occasion: "wisuda",
      date: "2027-02-06",
      timezone: "WIB",
      city: "Bogor",
      quoteId: defaultQuoteId("KOMUNITAS", "umum"),
      themeId: "temu-riang",
    }),
  );
  check(
    wrong.eventType === "KOMUNITAS" &&
      wrong.data.occasion === "komunitasUmum" &&
      wrong.data.events[0].name === "Acara Komunitas",
    "komunitas dengan jenis syukuran (wisuda) → Acara Komunitas",
  );
}

async function main() {
  assertSafeDatabase("e2e-reuni-komunitas");
  await cleanup();
  await initialData();
  const { THEME_MANIFESTS } = await import("../src/themes/registry");
  const supports = (t: string) =>
    THEME_MANIFESTS.filter((m) => (m.eventTypes as readonly string[]).includes(t));
  const reuniThemes = supports("REUNI");
  const komunitasThemes = supports("KOMUNITAS");
  check(
    reuniThemes.some((t) => t.id === "temu-riang") && reuniThemes.length >= 3,
    `tema reuni: ${reuniThemes.map((t) => t.id).join(", ")}`,
  );
  check(
    komunitasThemes.some((t) => t.id === "temu-riang") && komunitasThemes.length >= 3,
    `tema komunitas: ${komunitasThemes.map((t) => t.id).join(", ")}`,
  );

  const browser = await launchBrowser();
  try {
    console.log("2. Pratinjau tema");
    const cases = [
      ...reuniThemes.map((t) => [t.id, "reuni", t.tier] as const),
      ...komunitasThemes.map((t) => [t.id, "komunitas", t.tier] as const),
    ];
    for (const [id, acara, tier] of cases) {
      // tema Basic memakai label baku; tema lain boleh berlabel sesuai desainnya
      // (mis. "HOSTED BY", "Pulang Basamo") — isi & kontak tetap diperiksa ketat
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
      const kicker = basic
        ? acara === "reuni"
          ? /reuni akbar/i
          : /halal bihalal/i
        : /angkatan\s+2010|gowes\s+bandung|alumni\s+sman\s+3|komunitas\s+sepeda/i;
      check(kicker.test(cover), `${id} ${acara}: kicker sampul`);
      await shot(p, `${id}-${acara}-sampul`);
      await p.goto(`${base}/preview/${id}?acara=${acara}&bare=1&open=1`, {
        waitUntil: "networkidle0",
        timeout: 120000,
      });
      for (let i = 0; i < 16; i++) {
        await p.evaluate(() => scrollBy(0, innerHeight));
        await sleep(250);
      }
      await sleep(600);
      // innerText melewatkan section yang tergulir keluar (content-visibility) → baca teks section
      const sections = await p.evaluate(() =>
        [...document.querySelectorAll("[data-inv-section]")].map((s) => s.textContent).join(" "),
      );
      const own = await p.evaluate(() =>
        [...document.querySelectorAll("[data-inv-section]")]
          .filter((s) => !/ucapan|wishes/i.test(s.getAttribute("data-inv-section") ?? ""))
          .map((s) => s.textContent)
          .join(" "),
      );
      const wrong = own.match(
        /.{0,25}(mempelai|pernikahan|ulang tahun|ananda|lamaran|syukuran|tasyakuran|tuan rumah|buah hati|hari bahagia).{0,25}/i,
      )?.[0];
      check(!wrong, `${id} ${acara}: tanpa teks acara lain${wrong ? ` ("${wrong}")` : ""}`);
      check(
        (basic ? /penyelenggara/i : /penyelenggara|hosted by|hosts|ingkang ngaturi/i).test(
          sections,
        ),
        `${id} ${acara}: profil "Penyelenggara"`,
      );
      const wa = await p.$$eval("[data-inv-section] a[href*='wa.me']", (a) =>
        a.map((x) => x.getAttribute("href") ?? ""),
      );
      check(
        /info & konfirmasi panitia/i.test(sections) &&
          wa.some((h) => h.includes(acara === "reuni" ? "6281234567890" : "6281311112222")),
        `${id} ${acara}: kontak panitia WhatsApp`,
      );
      if (acara === "reuni") {
        if (basic)
          check(
            /acara reuni akbar kami/i.test(sections),
            `${id} reuni: teks pembuka "acara reuni akbar kami"`,
          );
        check(
          /iuran \/ htm/i.test(sections) && /konfirmasi pembayaran iuran/i.test(sections),
          `${id} reuni: amplop mode Iuran / HTM`,
        );
        // tema non-Basic: judul netral desain ("Counting Down") atau kotak hitung mundur tanpa judul
        const countdownBox = !!(await p.$('[aria-label="Hitung mundur"]'));
        check(
          basic
            ? /sampai jumpa lagi/i.test(sections)
            : /sampai jumpa|saatnya berkumpul|see you|counting/i.test(sections) || countdownBox,
          `${id} reuni: hitung mundur "Sampai Jumpa Lagi"`,
        );
      } else {
        if (basic)
          check(
            /acara halal bihalal kami/i.test(sections),
            `${id} komunitas: teks pembuka "acara halal bihalal kami"`,
          );
        check(/Ali 'Imran: 134/.test(sections), `${id} komunitas: ayat Ali 'Imran 134`);
        check(!/iuran \/ htm/i.test(sections), `${id} komunitas: amplop tanda kasih (bukan iuran)`);
      }
      check(
        (basic ? /pesan & kesan/i : /pesan|message|tembung kangen|ucapan/i).test(sections),
        `${id} ${acara}: ucapan "Pesan & Kesan"`,
      );
      check(/salam hangat,?\s*panitia/i.test(sections), `${id} ${acara}: tanda tangan panitia`);
      check(errs.length === 0, `${id} ${acara}: tanpa error JS ${errs.join(" | ")}`);
      await p.close();
    }

    console.log("3. Katalog");
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 1280, height: 900 });
    for (const [acara, themes] of [
      ["reuni", reuniThemes],
      ["komunitas", komunitasThemes],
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
          hrefs.some((h) => h.startsWith("/pesan/temu-riang")),
        `/tema?acara=${acara}: ${hrefs.length} tema termasuk Temu Riang, link membawa ?acara`,
      );
    }

    console.log("4. Pesan lewat website");
    await page.goto(`${base}/pesan/temu-riang?acara=komunitas`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await page.waitForFunction(() => document.body.innerText.includes("Langkah 1/"), {
      timeout: 30000,
    });
    await clickStep(page, "Penyelenggara");
    await page.waitForSelector("#f-occasion", { timeout: 15000 });
    const kOpts = await page.$$eval("#f-occasion option", (o) => o.map((x) => x.value));
    check(
      kOpts.length === 5 && kOpts.includes("halalBihalal") && !kOpts.includes("kampus"),
      `komunitas: 5 jenis acara komunitas (${kOpts.join(", ")})`,
    );
    check((await bodyText(page)).includes("Nama komunitas"), 'komunitas: label "Nama komunitas"');

    await page.goto(`${base}/pesan/temu-riang?acara=reuni`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await page.waitForFunction(() => document.body.innerText.includes("Langkah 1/"), {
      timeout: 30000,
    });
    const rSteps = await stepLabels(page);
    check(
      rSteps.some((s) => s.includes("Penyelenggara")),
      `reuni: langkah "Penyelenggara" (${rSteps.join(" · ")})`,
    );
    await clickStep(page, "Penyelenggara");
    await page.waitForSelector("#f-occasion", { timeout: 15000 });
    const rOpts = await page.$$eval("#f-occasion option", (o) => o.map((x) => x.value));
    check(
      rOpts.length === 5 && rOpts.includes("kampus") && !rOpts.includes("wisuda"),
      `reuni: 5 jenis reuni (${rOpts.join(", ")})`,
    );
    await page.select("#f-occasion", "kampus");
    await page.waitForFunction(
      () => document.body.innerText.includes("Judul undangan: “Reuni Alumni”"),
      { timeout: 10000 },
    );
    check(true, "pilih Reuni Kampus → petunjuk judul “Reuni Alumni”");
    check(
      (await bodyText(page)).includes("Nama kelompok / angkatan"),
      'reuni: label "Nama kelompok / angkatan"',
    );
    // kontak panitia: buka bagian (mode ringkas) lalu tambah satu kontak
    if (!(await page.$("#f-organizers-0-name"))) {
      await page.click("[data-testid=organizers]");
      await sleep(300);
      if (!(await page.$("#f-organizers-0-name"))) await clickButton(page, "Tambah kontak panitia");
    }
    await page.waitForSelector("#f-organizers-0-name", { timeout: 10000 });
    await page.type("#f-organizers-0-name", "Bima (Ketua Panitia)");
    await page.type("#f-organizers-0-phone", "081255556666");
    check(true, "isi kontak panitia");
    await shot(page, "pesan-penyelenggara");

    await clickStep(page, "Pelengkap");
    await page.waitForSelector("#f-gift-mode", { timeout: 15000 });
    check(!(await bodyText(page)).includes("Wishlist"), "reuni: tanpa wishlist");
    await page.select("#f-gift-mode", "fee");
    check(true, "pilih amplop Iuran / HTM");
    await shot(page, "pesan-iuran");

    await clickStep(page, "Pesan & bayar");
    await page.waitForSelector("[data-testid=order-price]");
    check(
      (await page.$eval("[data-testid=order-price]", (e) => e.textContent ?? "")).includes(
        "25.000",
      ),
      "harga tema Basic Rp25.000",
    );
    await page.type("input[name=name]", "Pemesan Reuni");
    await page.type("input[name=email]", EMAIL);
    await page.click("[data-testid=order-submit]");
    await page.waitForFunction(() => location.pathname === "/pesan/selesai", { timeout: 30000 });
    const order = await db.webOrder.findFirstOrThrow({ where: { buyerEmail: EMAIL } });
    check(order.eventType === "REUNI", `pesanan jenis ${order.eventType}`);
    const { applyPaymentOutcome } = await import("../src/lib/web-orders/service");
    await applyPaymentOutcome(order.midtransOrderId, "paid");
    const paid = await db.webOrder.findUniqueOrThrow({ where: { id: order.id } });
    const claim = paid.claimId
      ? await db.claimLink.findUnique({
          where: { id: paid.claimId },
          include: { invitation: true },
        })
      : null;
    const d = claim?.invitation.data as
      | {
          occasion?: string;
          events?: { name?: string }[];
          organizers?: { name?: string; phone?: string }[];
          gift?: { mode?: string };
        }
      | undefined;
    check(
      claim?.invitation.eventType === "REUNI" && d?.occasion === "kampus",
      "lunas → undangan REUNI (kampus)",
    );
    check(d?.events?.[0]?.name === "Reuni Alumni", `nama acara "${d?.events?.[0]?.name}"`);
    check(
      d?.organizers?.[0]?.name === "Bima (Ketua Panitia)" &&
        d.organizers[0].phone === "081255556666",
      "kontak panitia tersimpan",
    );
    check(d?.gift?.mode === "fee", "amplop mode iuran tersimpan");

    console.log("5. Link khusus");
    const { createClaim } = await import("../src/lib/claims/service");
    for (const [eventType, occasion] of [
      ["REUNI", "reuniUmum"],
      ["KOMUNITAS", "komunitasUmum"],
    ] as const) {
      const { claim: c } = await createClaim({
        source: "MARKETPLACE",
        themeId: "temu-riang",
        customerName: CLAIM_NAME,
        marketplace: "Shopee",
        eventType,
      });
      const inv = await db.invitation.findUniqueOrThrow({ where: { id: c.invitationId } });
      const data = inv.data as { occasion?: string; greeting?: { style?: string } };
      check(
        inv.eventType === eventType &&
          data.occasion === occasion &&
          data.greeting?.style === "umum",
        `undangan ${eventType}: jenis ${occasion}, salam umum`,
      );
    }
    const { claim: c3 } = await createClaim({
      source: "MARKETPLACE",
      themeId: "ranting-teduh",
      customerName: CLAIM_NAME,
      eventType: "REUNI",
    });
    const inv3 = await db.invitation.findUniqueOrThrow({ where: { id: c3.invitationId } });
    check(inv3.eventType === "LAMARAN", "tema tanpa reuni → jenis acara pertama tema");
  } finally {
    await browser.close();
    await cleanup();
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} cek gagal` : "\n✓ semua cek reuni & komunitas lolos");
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await cleanup().catch(() => {});
  process.exit(1);
});
