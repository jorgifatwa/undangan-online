/**
 * Uji sakelar "Tempat sama dengan Acara 1" di form acara (development).
 *
 *   pnpm dev
 *   pnpm e2e:same-venue [base-url]
 *
 * - sakelar hanya ada di Acara 2, bawaan OFF (kolom tempat tampil)
 * - ON → kolom tempat disembunyikan, ringkasan tempat Acara 1 tampil,
 *   keempat kolom (nama tempat, alamat, kota, link maps) tersalin & tersimpan
 * - Acara 1 diubah → Acara 2 ikut berubah (tetap tersambung)
 * - OFF → kolom muncul lagi berisi salinan terakhir & bisa disunting sendiri
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { encode } from "next-auth/jwt";
import type { Page } from "puppeteer-core";

import { buildInitialData } from "../src/lib/invitations/initial-data";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";

const base = process.argv.slice(2).find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const db = new PrismaClient();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const COOKIE = base.startsWith("https") ? "__Secure-authjs.session-token" : "authjs.session-token";
const SLUG = "uji-tempat-sama";

let failed = 0;
function check(ok: boolean, label: string) {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}`);
  if (!ok) failed++;
}

type Ev = Record<string, unknown>;
const events = async (id: string) =>
  ((await db.invitation.findUnique({ where: { id } }))?.data as { events: Ev[] }).events;
async function typeInto(page: Page, selector: string, value: string) {
  await page.click(selector, { count: 3 });
  await page.keyboard.press("Backspace");
  await page.type(selector, value);
}
const visible = (page: Page, sel: string) =>
  page.$eval(sel, (el) => (el as HTMLElement).offsetParent !== null).catch(() => false);

async function main() {
  assertSafeDatabase("e2e-same-venue");
  const u = await db.user.upsert({
    where: { email: "e2e-tempat@test.local" },
    update: { role: "ADMIN" },
    create: { email: "e2e-tempat@test.local", name: "Uji Tempat", role: "ADMIN" },
  });
  const token = await encode({
    token: { sub: u.id, id: u.id, name: u.name, email: u.email, role: "ADMIN" },
    secret: process.env.AUTH_SECRET!,
    salt: COOKIE,
  });

  await db.invitation.deleteMany({ where: { slug: SLUG } });
  const date = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const data = buildInitialData({
    eventType: "WEDDING",
    brideName: "Larasati Wulandari",
    brideNickname: "Laras",
    groomName: "Bima Prasetya",
    groomNickname: "Bima",
    date,
    timezone: "WIB",
    city: "Cianjur",
    greeting: "islami",
    quoteId: "ar-rum-21",
    themeId: "tirai-beludru",
  }).data as { events: Ev[] };
  data.events = [
    {
      ...data.events[0],
      name: "Akad Nikah",
      venueName: "Masjid Al-Ikhlas",
      address: "Jl. Merdeka No. 10",
      city: "Cianjur",
      mapsUrl: "https://maps.app.goo.gl/akad123",
    },
    { id: "acara-uji2", name: "Resepsi", date, timezone: "WIB" },
  ];
  const inv = await db.invitation.create({
    data: {
      userId: u.id,
      slug: SLUG,
      eventType: "WEDDING",
      themeId: "tirai-beludru",
      data: data as unknown as Prisma.InputJsonValue,
    },
  });

  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.setCookie({ name: COOKIE, value: token, url: base });
  await page.goto(`${base}/dashboard/undangan/${inv.id}/edit`, { waitUntil: "networkidle0" });
  await page.evaluate(
    `[...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith("Acara"))?.click()`,
  );
  await sleep(800);

  console.log("Bawaan");
  const toggles = await page.$$('[data-testid="same-venue-toggle"]');
  check(toggles.length === 1, "sakelar hanya ada di Acara 2");
  check(
    (await page.$eval(
      '[data-testid="same-venue-toggle"]',
      (e) => (e as HTMLInputElement).checked,
    )) === false,
    "bawaan OFF",
  );
  check(await visible(page, "#f-events-1-venueName"), "kolom tempat Acara 2 tampil saat OFF");
  check(
    ((await page.evaluate("document.body.innerText")) as string).includes(
      "Tempat sama dengan Akad Nikah",
    ),
    "label memakai nama Acara 1",
  );

  console.log("ON");
  await page.click('label:has([data-testid="same-venue-toggle"])');
  await sleep(500);
  check(!(await visible(page, "#f-events-1-venueName")), "kolom tempat Acara 2 disembunyikan");
  const txt = (await page.evaluate("document.body.innerText")) as string;
  check(
    txt.includes("Masjid Al-Ikhlas · Jl. Merdeka No. 10 · Cianjur"),
    "ringkasan tempat Acara 1",
  );
  await sleep(3500); // autosave
  let ev = await events(inv.id);
  check(
    ev[1].sameVenueAsFirst === true &&
      ev[1].venueName === "Masjid Al-Ikhlas" &&
      ev[1].address === "Jl. Merdeka No. 10" &&
      ev[1].city === "Cianjur" &&
      ev[1].mapsUrl === "https://maps.app.goo.gl/akad123",
    "keempat kolom tersalin & tersimpan",
  );

  console.log("Acara 1 diubah");
  await typeInto(page, "#f-events-0-address", "Jl. Sudirman No. 5");
  await sleep(3500);
  ev = await events(inv.id);
  check(ev[1].address === "Jl. Sudirman No. 5", "alamat Acara 2 ikut berubah");

  console.log("OFF");
  await page.click('label:has([data-testid="same-venue-toggle"])');
  await sleep(500);
  check(await visible(page, "#f-events-1-venueName"), "kolom tempat muncul lagi");
  check(
    (await page.$eval("#f-events-1-address", (e) => (e as HTMLTextAreaElement).value)) ===
      "Jl. Sudirman No. 5",
    "berisi salinan terakhir",
  );
  await typeInto(page, "#f-events-1-venueName", "Gedung Graha");
  await sleep(3500);
  ev = await events(inv.id);
  check(
    !ev[1].sameVenueAsFirst &&
      ev[1].venueName === "Gedung Graha" &&
      ev[0].venueName === "Masjid Al-Ikhlas",
    "Acara 2 bisa diisi sendiri tanpa mengubah Acara 1",
  );

  console.log("HP");
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await sleep(500);
  const overflow = (await page.evaluate(
    "document.documentElement.scrollWidth > window.innerWidth",
  )) as boolean;
  check(!overflow, "tanpa gulir horizontal di HP");

  await browser.close();
  await db.invitation.deleteMany({ where: { slug: SLUG } });
  await db.$disconnect();
  console.log(failed ? `\n${failed} cek GAGAL` : "\nSemua cek lolos");
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await db.$disconnect();
  process.exit(1);
});
