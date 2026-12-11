/**
 * Uji Buku Tamu Digital (QR check-in) di semua tema (development).
 *
 *   pnpm dev -p 3001
 *   pnpm e2e:checkin [base-url] [--shots=.reference/report/checkin] [--only=lili,kayon-jawi]
 *
 * Per tema (undangan TAYANG):
 *  - tanpa add-on → tidak ada tombol QR
 *  - link pribadi → tombol QR → nama tamu + gambar QR (isi = link tamu itu)
 *  - link grup → form nama → QR baru (tercatat sebagai anggota grup);
 *    dibuka lagi → QR yang sama diingat HP ini
 *  - dialog muat di layar 320px, tanpa error JS
 */
import fs from "node:fs";
import { createRequire } from "node:module";

import { PrismaClient, type Prisma } from "@prisma/client";
import type { Browser, Page } from "puppeteer-core";

import { dummyFor } from "../src/themes/_shared/dummy";
import { THEME_MANIFESTS as THEMES } from "../src/themes/registry";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";
import { purchased } from "./lib/purchase";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const only = args
  .find((a) => a.startsWith("--only="))
  ?.split("=")[1]
  ?.split(",");
const db = new PrismaClient();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const OWNER_EMAIL = "e2e-checkin@test.local";

const issues: string[] = [];
let passed = 0;
function check(ok: unknown, label: string) {
  if (ok) passed++;
  else issues.push(label);
  console.log(`  ${ok ? "✓" : "✗"} ${label}`);
}

const MOBILE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const SMALL = { width: 320, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };

let ipN = 10;
async function open(
  browser: Browser,
  url: string,
  viewport = MOBILE,
  ctxIn?: Awaited<ReturnType<Browser["createBrowserContext"]>>,
) {
  const ctx = ctxIn ?? (await browser.createBrowserContext());
  const p = await ctx.newPage();
  await p.setViewport(viewport);
  await p.setExtraHTTPHeaders({
    "X-Forwarded-For": `10.9.${Math.floor(ipN / 250)}.${ipN++ % 250}`,
  });
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(`pageerror: ${(e as Error).message}`));
  p.on("console", (m) => {
    if (
      m.type() === "error" &&
      !/Download the React DevTools|favicon|\[HMR\]|Failed to load resource/.test(m.text())
    )
      errors.push(`console: ${m.text().slice(0, 200)}`);
  });
  await p.goto(url, { waitUntil: "networkidle2", timeout: 180000 });
  await p.waitForSelector("[data-inv-ready]", { timeout: 90000 });
  return { ctx, p, errors };
}

async function openCover(p: Page) {
  await sleep(900);
  await p.evaluate(`(() => {
    const el = document.querySelector('[aria-label="Buka undangan"]')
      ?? [...document.querySelectorAll("button, a")].find((b) =>
        /buka undangan|titik matanya/i.test(b.textContent || ""));
    el?.click();
  })()`);
  // animasi pembuka bisa lama (Nampan Sangjit ±9 dtk)
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    if ((await p.$("[data-inv-checkin-button]")) && !(await p.$("[data-inv-cover]"))) break;
  }
  await sleep(600);
}

async function shot(p: Page, name: string) {
  if (shots) await p.screenshot({ path: `${shots}/${name}.png` as `${string}.png` });
}

/** Dialog tampil utuh di layar + QR termuat. */
async function dialogState(p: Page) {
  return (await p.evaluate(`(() => {
    const d = document.querySelector("[data-inv-checkin] > div");
    if (!d) return null;
    const r = d.getBoundingClientRect();
    const img = document.querySelector("[data-inv-checkin-qr]");
    return {
      fits: r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5,
      name: document.querySelector("[data-inv-checkin-name]")?.textContent ?? null,
      qr: !!img && img.complete && img.naturalWidth > 0,
      form: !!document.querySelector('[data-inv-checkin] input[aria-label="Nama Anda"]'),
      font: getComputedStyle(d).fontFamily,
    };
  })()`)) as {
    fits: boolean;
    name: string | null;
    qr: boolean;
    form: boolean;
    font: string;
  } | null;
}

async function waitDialog(p: Page, want: "qr" | "form") {
  for (let i = 0; i < 40; i++) {
    const s = await dialogState(p);
    if (s && (want === "qr" ? s.qr : s.form)) return s;
    await sleep(250);
  }
  return dialogState(p);
}

/** Isi QR (didekode dari gambar lewat jsQR bila terpasang, selain itu lewat src). */
async function qrText(p: Page) {
  return (await p.evaluate(`(async () => {
    const img = document.querySelector("[data-inv-checkin-qr]");
    if (!img) return null;
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    if (!window.__jsQR) return "no-decoder";
    return window.__jsQR(d.data, d.width, d.height)?.data ?? null;
  })()`)) as string | null;
}

async function injectDecoder(p: Page) {
  const src = fs.readFileSync(createRequire(import.meta.url).resolve("jsqr/dist/jsQR.js"), "utf8");
  await p.evaluate(
    `(() => { const module = { exports: {} }; const exports = module.exports; ${src}; window.__jsQR = module.exports.default ?? module.exports; })()`,
  );
}

async function themeCase(
  browser: Browser,
  themeId: string,
  eventType: "WEDDING" | "BIRTHDAY",
  first: boolean,
) {
  const slug = `e2e-checkin-${themeId}`;
  await db.invitation.deleteMany({ where: { slug } });
  const owner = await db.user.upsert({
    where: { email: OWNER_EMAIL },
    update: {},
    create: { email: OWNER_EMAIL, name: "Uji Check-in" },
  });
  const inv = await db.invitation.create({
    data: {
      userId: owner.id,
      slug,
      eventType,
      themeId,
      ...purchased(themeId),
      status: "PUBLISHED",
      publishedAt: new Date(),
      activeUntil: new Date(Date.now() + 30 * 86400_000),
      data: dummyFor(eventType).data as unknown as Prisma.InputJsonValue,
    },
  });
  const personal = await db.guest.create({
    data: {
      invitationId: inv.id,
      name: "Budi Santoso",
      slug: "budi-santoso-e2e",
      kind: "PERSONAL",
    },
  });
  const group = await db.guest.create({
    data: { invitationId: inv.id, name: "Alumni SMA 3", slug: "alumni-sma-3-e2e", kind: "GROUP" },
  });

  try {
    if (first) {
      const { ctx, p } = await open(
        browser,
        `${base}/${slug}?to=Budi%20Santoso&g=${personal.slug}`,
      );
      await openCover(p);
      check(
        !(await p.$("[data-inv-checkin-button]")),
        `${themeId}: tanpa add-on → tidak ada tombol QR`,
      );
      const api = await p.evaluate(
        `fetch("/api/u/${slug}/checkin?g=${personal.slug}").then((r) => r.status)`,
      );
      check(api === 404, `${themeId}: tanpa add-on → API QR 404`);
      await ctx.close();
    }
    await db.invitationAddon.create({ data: { invitationId: inv.id, addonId: "checkin" } });

    // link pribadi
    {
      const { ctx, p, errors } = await open(
        browser,
        `${base}/${slug}?to=Budi%20Santoso&g=${personal.slug}`,
      );
      await openCover(p);
      check(await p.$("[data-inv-checkin-button]"), `${themeId}: tombol QR tampil`);
      await shot(p, `${themeId}-tombol`);
      const top = await p.evaluate(`(() => {
        const b = document.querySelector("[data-inv-checkin-button]");
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return b.contains(el) ? "ok" : (el?.outerHTML ?? "null").slice(0, 160);
      })()`);
      check(
        top === "ok",
        `${themeId}: tombol QR tidak tertutup elemen lain${top === "ok" ? "" : ` — ${top}`}`,
      );
      await p.click("[data-inv-checkin-button]");
      const s = await waitDialog(p, "qr");
      check(s?.name === "Budi Santoso" && s.qr, `${themeId}: link pribadi → QR atas nama tamu`);
      check(s?.fits, `${themeId}: dialog muat di layar HP`);
      await injectDecoder(p);
      const text = await qrText(p);
      check(
        text &&
          new URL(text).pathname === `/${slug}` &&
          new URL(text).searchParams.get("g") === personal.slug,
        `${themeId}: isi QR = link tamu (${text})`,
      );
      await shot(p, `${themeId}-qr`);
      await p.keyboard.press("Escape");
      await sleep(300);
      check(!(await dialogState(p)), `${themeId}: Esc menutup dialog`);
      check(
        errors.length === 0,
        `${themeId}: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
      );
      await ctx.close();
    }

    // link grup, HP kecil
    {
      const { ctx, p, errors } = await open(
        browser,
        `${base}/${slug}?to=Alumni%20SMA%203&g=${group.slug}`,
        SMALL,
      );
      await openCover(p);
      await p.click("[data-inv-checkin-button]");
      const f = await waitDialog(p, "form");
      check(f?.form && f.fits, `${themeId}: link grup → form nama (muat di 320px)`);
      await shot(p, `${themeId}-form-320`);
      await p.type('[data-inv-checkin] input[aria-label="Nama Anda"]', "Siti Aminah");
      await p.click('[data-inv-checkin] button[type="submit"]');
      const s = await waitDialog(p, "qr");
      const alert = await p.evaluate(
        `document.querySelector("[data-inv-checkin] [role=alert]")?.textContent ?? ""`,
      );
      check(
        s?.name === "Siti Aminah" && s.qr,
        `${themeId}: QR dibuat untuk nama yang diketik${alert ? ` — ${alert}` : ""}`,
      );
      const g = await db.guest.findFirst({ where: { invitationId: inv.id, name: "Siti Aminah" } });
      check(g?.parentId === group.id && g.selfAdded, `${themeId}: tamu baru tercatat di grup`);
      await p.keyboard.press("Escape");
      // dibuka lagi di HP yang sama → QR diingat
      await p.reload({ waitUntil: "networkidle2" });
      await p.waitForSelector("[data-inv-ready]");
      await openCover(p);
      await p.click("[data-inv-checkin-button]");
      const again = await waitDialog(p, "qr");
      check(again?.name === "Siti Aminah", `${themeId}: QR diingat HP ini`);
      check(
        errors.length === 0,
        `${themeId} (grup): tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
      );
      await ctx.close();
    }
  } finally {
    await db.invitation.delete({ where: { id: inv.id } }).catch(() => {});
  }
}

async function main() {
  assertSafeDatabase("e2e-checkin");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const themes = THEMES.filter((t) => !only || only.includes(t.id));
  const browser = await launchBrowser();
  const started = Date.now();
  try {
    for (const [i, t] of themes.entries()) {
      console.log(`\n■ ${t.name} (${t.id})`);
      await themeCase(browser, t.id, t.eventTypes[0], i === 0);
    }
  } finally {
    await browser.close();
    await db.user.deleteMany({ where: { email: OWNER_EMAIL } });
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
