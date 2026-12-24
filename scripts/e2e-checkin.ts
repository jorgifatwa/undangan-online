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
 *  - halaman panitia bertema; alur lengkap dengan kamera palsu berisi QR
 * Demo (--only=demo untuk bagian ini saja): pratinjau ?checkin=1, QR ditawarkan
 * setelah RSVP Hadir, /checkin/demo (data contoh), add-on di /harga.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { Browser, Page } from "puppeteer-core";
import QRCode from "qrcode";

import { dummyFor } from "../src/themes/_shared/dummy";
import { THEME_MANIFESTS as THEMES } from "../src/themes/registry";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";
import { purchased } from "./lib/purchase";
import type { SupportedEvent } from "@/lib/event-types";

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

/** "Simpan QR" memakai gambar kartu bertema: tunggu jadi, lalu dekode QR di dalamnya. */
async function savedCardText(p: Page) {
  for (let i = 0; i < 40; i++) {
    if (await p.$('[data-inv-checkin-save="card"]')) break;
    await sleep(250);
  }
  return (await p.evaluate(`(async () => {
    const a = document.querySelector('[data-inv-checkin-save="card"]');
    if (!a) return null;
    const bmp = await createImageBitmap(await (await fetch(a.href)).blob());
    const c = document.createElement("canvas");
    c.width = bmp.width; c.height = bmp.height;
    const g = c.getContext("2d"); g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    return window.__jsQR(d.data, d.width, d.height)?.data ?? "tak terbaca";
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
  eventType: SupportedEvent,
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
      await ctx.close().catch(() => {});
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
      const saved = await savedCardText(p);
      check(
        saved === text,
        `${themeId}: "Simpan QR" = gambar kartu bertema, QR terbaca (${saved})`,
      );
      await shot(p, `${themeId}-qr`);
      await p.keyboard.press("Escape");
      await sleep(300);
      check(!(await dialogState(p)), `${themeId}: Esc menutup dialog`);
      check(
        errors.length === 0,
        `${themeId}: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
      );
      await ctx.close().catch(() => {});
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
      await ctx.close().catch(() => {});
    }

    // halaman panitia: tampil bertema (PIN & meja tamu)
    await db.invitation.update({
      where: { id: inv.id },
      data: { checkinPinHash: await bcrypt.hash(PIN, 10), checkinPinVersion: 1 },
    });
    {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      await p.setViewport(MOBILE);
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push((e as Error).message));
      await p.goto(`${base}/checkin/${slug}`, { waitUntil: "networkidle2", timeout: 180000 });
      check(await p.$("#desk-pin"), `${themeId}: halaman panitia → layar PIN`);
      await shot(p, `${themeId}-panitia-pin`);
      await p.type("#desk-pin", PIN);
      await p.click('button[type="submit"]');
      await p.waitForSelector("[data-desk-count] span", { timeout: 60000 }).catch(() => {});
      const count = await p.evaluate(
        `document.querySelector("[data-desk-count]")?.textContent ?? ""`,
      );
      check(
        /^0\s*\/\s*2$/.test(String(count).trim()),
        `${themeId}: meja tamu: 0 / 2 hadir (${count})`,
      );
      await p.type("#desk-search", "budi");
      await sleep(300);
      await shot(p, `${themeId}-panitia`);
      check(
        errors.length === 0,
        `${themeId} (panitia): tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
      );
      await ctx.close().catch(() => {});
    }
    if (first) await deskFlow(slug, inv.id, personal.slug, hasCheckinSkin(themeId));
  } finally {
    await db.invitation.delete({ where: { id: inv.id } }).catch(() => {});
  }
}

const PIN = "246810";

/** Video kamera palsu (.y4m) berisi QR — Chrome memutarnya sebagai kamera. */
function fakeCamera(text: string) {
  const W = 640;
  const H = 480;
  const m = QRCode.create(text, { errorCorrectionLevel: "M" }).modules;
  const size = m.size + 8; // + zona sepi 4 modul
  const scale = Math.floor(400 / size);
  const ox = Math.floor((W - size * scale) / 2);
  const oy = Math.floor((H - size * scale) / 2);
  const y = Buffer.alloc(W * H, 235);
  for (let r = 0; r < m.size; r++)
    for (let c = 0; c < m.size; c++)
      if (m.get(r, c))
        for (let dy = 0; dy < scale; dy++)
          y.fill(
            16,
            (oy + (r + 4) * scale + dy) * W + ox + (c + 4) * scale,
            (oy + (r + 4) * scale + dy) * W + ox + (c + 5) * scale,
          );
  const uv = Buffer.alloc((W / 2) * (H / 2) * 2, 128);
  const frame = Buffer.concat([Buffer.from("FRAME\n"), y, uv]);
  const file = path.join(os.tmpdir(), `e2e-checkin-${Date.now()}.y4m`);
  fs.writeFileSync(
    file,
    Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420jpeg\n`), frame, frame]),
  );
  return file;
}

async function waitResult(p: Page, timeout = 20000) {
  await p.waitForSelector("[data-desk-result]", { timeout }).catch(() => {});
  return (await p.evaluate(`(() => {
    const d = document.querySelector("[data-desk-result]");
    return d ? { kind: d.getAttribute("data-desk-result"), text: d.textContent } : null;
  })()`)) as { kind: string; text: string } | null;
}

async function clickText(p: Page, re: RegExp) {
  return p.evaluate((src: string) => {
    const r = new RegExp(src, "i");
    const b = [...document.querySelectorAll("button")].find((x) => r.test(x.textContent ?? ""));
    b?.click();
    return !!b;
  }, re.source);
}

/** Alur panitia lengkap: PIN salah/benar, scan QR (kamera palsu), sudah check-in, batal, cari, tamu dadakan, keluar. */
/** Tema punya kulit kartu QR sendiri (src/themes/{id}/checkin.tsx) → latar kiosk bertema. */
function hasCheckinSkin(themeId: string) {
  return fs.existsSync(`src/themes/${themeId}/checkin.tsx`);
}

async function deskFlow(slug: string, invitationId: string, guestKey: string, skinned: boolean) {
  console.log("  — alur panitia (kamera palsu)");
  const video = fakeCamera(`${base}/${slug}?to=Budi+Santoso&g=${guestKey}`);
  const browser = await launchBrowser([
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    `--use-file-for-fake-video-capture=${video}`,
  ]);
  try {
    const p = await browser.newPage();
    await p.setViewport(MOBILE);
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push((e as Error).message));
    await p.goto(`${base}/checkin/${slug}`, { waitUntil: "networkidle2", timeout: 180000 });
    const guestsApi = `fetch("/api/checkin/${slug}").then((r) => r.status)`;
    check((await p.evaluate(guestsApi)) === 401, "panitia: API daftar tamu tanpa PIN → 401");

    await p.type("#desk-pin", "111111");
    await p.click('button[type="submit"]');
    await p.waitForSelector("[role=alert]", { timeout: 20000 }).catch(() => {});
    const alert = await p.evaluate(`document.querySelector("[role=alert]")?.textContent ?? ""`);
    check(/PIN salah/.test(String(alert)), `panitia: PIN salah ditolak (${alert})`);
    await p.type("#desk-pin", PIN);
    await p.click('button[type="submit"]');
    await p.waitForSelector("[data-desk-count] span", { timeout: 60000 });
    check((await p.evaluate(guestsApi)) === 200, "panitia: PIN benar → masuk");

    // scan QR lewat kamera
    await clickText(p, /Scan QR Tamu/);
    const r1 = await waitResult(p);
    check(
      r1?.kind === "ok" && /Budi Santoso/.test(r1.text),
      `panitia: scan QR → berhasil (${r1?.text})`,
    );
    const g1 = await db.guest.findFirst({ where: { invitationId, slug: guestKey } });
    check(g1?.checkedInAt, "panitia: hadir tercatat di database");
    await shot(p, "panitia-scan-berhasil");
    await clickText(p, /Tamu berikutnya/);
    // QR yang sama masih di depan kamera: diabaikan 5 dtk, lalu "sudah check-in"
    await sleep(2500);
    check(!(await p.$("[data-desk-result]")), "panitia: QR sama segera setelahnya diabaikan");
    const r2 = await waitResult(p, 15000);
    check(
      r2?.kind === "already" && /Sudah check-in pukul/.test(r2.text),
      `panitia: scan ulang → sudah check-in (${r2?.text})`,
    );
    await shot(p, "panitia-scan-sudah");
    await clickText(p, /Batalkan check-in/);
    await sleep(1200);
    const g2 = await db.guest.findFirst({ where: { invitationId, slug: guestKey } });
    check(g2 && !g2.checkedInAt, "panitia: batalkan check-in");
    await clickText(p, /^Tutup$/);
    await clickText(p, /Tutup kamera/);
    await sleep(500);

    // cari nama
    await p.type("#desk-search", "siti");
    await sleep(300);
    await clickText(p, /^\s*Check-in\s*$/);
    const r3 = await waitResult(p);
    check(r3?.kind === "ok" && /Siti Aminah/.test(r3.text), "panitia: cari nama → check-in");
    await clickText(p, /Tamu berikutnya/);

    // tamu dadakan
    await p.click("#desk-search", { count: 3 });
    await p.keyboard.press("Backspace");
    await p.type("#desk-search", "Pak Dadakan Sekali");
    await sleep(300);
    await clickText(p, /sebagai tamu dadakan/);
    const r4 = await waitResult(p);
    check(r4?.kind === "ok", "panitia: tamu dadakan ditambahkan & hadir");
    const walk = await db.guest.findFirst({ where: { invitationId, name: "Pak Dadakan Sekali" } });
    check(walk?.addedAtDesk && walk.checkedInAt, "panitia: tamu dadakan tercatat (addedAtDesk)");
    await clickText(p, /Tamu berikutnya/);
    await sleep(400);
    const count = await p.evaluate(
      `document.querySelector("[data-desk-count]")?.textContent ?? ""`,
    );
    check(/^2\s*\/\s*3$/.test(String(count).trim()), `panitia: penghitung 2 / 3 (${count})`);
    await shot(p, "panitia-meja");
    check(await p.$("[data-desk-fullscreen]"), "panitia: tombol layar penuh di header");

    // mode kiosk: tamu memindai sendiri (kamera palsu = QR Budi, belum check-in setelah dibatalkan)
    await clickText(p, /Mulai mode kiosk/);
    await p.waitForSelector("[data-kiosk]", { timeout: 10000 }).catch(() => {});
    check(await p.$("[data-kiosk]"), "kiosk: tampil");
    // tema tanpa kulit kiosk memakai kartu polos bertoken warna (tanpa latar bertema);
    // jangan menunggu latar di sana — hasil scan tertutup otomatis setelah beberapa detik
    if (skinned) {
      await p.waitForSelector("[data-kiosk-backdrop]", { timeout: 10000 }).catch(() => {});
      check(
        await p.$("[data-kiosk-backdrop]"),
        "kiosk: latar & kartu bertema (kulit kartu QR tema)",
      );
    }
    await p.waitForSelector("[data-kiosk-result]", { timeout: 20000 }).catch(() => {});
    const k1 = (await p.evaluate(`(() => {
      const d = document.querySelector("[data-kiosk-result]");
      return d ? { kind: d.getAttribute("data-kiosk-result"), text: d.textContent } : null;
    })()`)) as { kind: string; text: string } | null;
    check(
      k1?.kind === "ok" &&
        /Selamat datang,/.test(k1.text) &&
        /Budi Santoso/.test(k1.text) &&
        /souvenir/.test(k1.text),
      `kiosk: scan → "Selamat datang, Budi Santoso" + souvenir`,
    );
    await shot(p, "kiosk-berhasil");
    // tutup sendiri, lalu QR yang sama (masih di depan kamera) → "sudah check-in"
    await p.waitForSelector('[data-kiosk-result="already"]', { timeout: 20000 }).catch(() => {});
    check(await p.$('[data-kiosk-result="already"]'), "kiosk: QR sama lagi → sudah check-in");
    await p.reload({ waitUntil: "networkidle2" });
    check(await p.$("[data-kiosk]"), "kiosk: tetap kiosk setelah dimuat ulang");
    await shot(p, "kiosk");
    await p.$eval('[aria-label="Keluar dari mode kiosk"]', (b) => (b as HTMLButtonElement).click());
    await p.type('[data-kiosk-exit] input[aria-label="PIN panitia"]', "999999");
    await p.waitForSelector("[data-kiosk-exit] [role=alert]", { timeout: 15000 }).catch(() => {});
    check(await p.$("[data-kiosk]"), "kiosk: PIN salah → tetap kiosk");
    await p.type('[data-kiosk-exit] input[aria-label="PIN panitia"]', PIN);
    await p.waitForSelector("[data-desk-kiosk]", { timeout: 15000 }).catch(() => {});
    check(
      (await p.$("[data-desk-kiosk]")) && !(await p.$("[data-kiosk]")),
      "kiosk: PIN benar → kembali ke meja tamu",
    );

    // PIN diganti pemilik → HP panitia lama keluar
    await db.invitation.update({
      where: { id: invitationId },
      data: { checkinPinVersion: { increment: 1 } },
    });
    check((await p.evaluate(guestsApi)) === 401, "panitia: PIN diganti → sesi lama ditolak");
    await p.reload({ waitUntil: "networkidle2" });
    check(await p.$("#desk-pin"), "panitia: kembali ke layar PIN");
    check(
      errors.length === 0,
      `panitia: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
    );
  } finally {
    await browser.close();
    fs.rmSync(video, { force: true });
  }
}

/** Isi form RSVP "Hadir" (#inv-rsvp, atau form ucapan yang memuat kehadiran) — pola e2e-themes. */
async function rsvpHadir(p: Page, name: string) {
  // RSVP bisa menyatu dengan form ucapan (mis. Lili)
  const sec = (await p.$("#inv-rsvp")) ?? (await p.$("#inv-ucapan"));
  if (!sec) return false;
  await sec.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await sleep(800);
  for (const el of await sec.$$("input")) {
    const ok = await el.evaluate((i) => {
      const inp = i as HTMLInputElement;
      const r = inp.getBoundingClientRect();
      return (
        ["text", "", "search"].includes(inp.type) &&
        inp.name !== "website" &&
        r.width > 0 &&
        !inp.value
      );
    });
    if (ok) await el.type(name);
  }
  await sec.evaluate((s) => {
    const c = [...s.querySelectorAll<HTMLElement>("button, label, [role=radio]")].find((b) => {
      const t = (b.textContent || "").trim();
      return /hadir|datang/i.test(t) && !/tidak|belum|ragu|maaf|absen/i.test(t) && t.length < 40;
    });
    c?.click();
    const sel = s.querySelector("select");
    const opt = sel && [...sel.options].find((o) => o.value === "HADIR");
    if (sel && opt) {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(
        sel,
        opt.value,
      );
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  const ta = await sec.$("textarea");
  if (ta) await ta.type("Selamat & semoga bahagia selalu.");
  // anti-bot: kiriman < 3 dtk sejak form tampil ditolak
  await sleep(3500);
  return sec.evaluate((s) => {
    const b = [...s.querySelectorAll("button")].find((b) => /kirim/i.test(b.textContent || ""));
    b?.click();
    return !!b;
  });
}

const deskCount = async (p: Page) =>
  String(await p.evaluate(`document.querySelector("[data-desk-count]")?.textContent ?? ""`)).trim();

/** Demo: tombol QR di pratinjau, tawaran QR setelah RSVP Hadir, /checkin/demo, /harga. */
async function demoCase(browser: Browser) {
  console.log("\n■ Demo & halaman harga");
  {
    const { ctx, p, errors } = await open(
      browser,
      `${base}/preview/lili?checkin=1&to=Budi%20Santoso`,
    );
    await openCover(p);
    check(await p.$("[data-inv-checkin-button]"), "demo: pratinjau ?checkin=1 → tombol QR");
    await p.click("[data-inv-checkin-button]");
    const s = await waitDialog(p, "qr");
    check(s?.name === "Budi Santoso" && s.qr, "demo: QR tamu contoh");
    await injectDecoder(p);
    const t = await qrText(p);
    check(
      t &&
        new URL(t).pathname === "/contoh" &&
        new URL(t).searchParams.get("g") === "budi-santoso-demo",
      `demo: isi QR → undangan contoh (${t})`,
    );
    await p.keyboard.press("Escape");
    check(await rsvpHadir(p, "Rina Wulandari"), "demo: RSVP Hadir dikirim");
    const offered = await waitDialog(p, "qr");
    const intro = await p.evaluate(
      `document.querySelector("[data-inv-checkin]")?.textContent ?? ""`,
    );
    check(
      offered?.qr && /mengonfirmasi kehadiran/.test(String(intro)),
      "demo: setelah RSVP Hadir → QR ditawarkan",
    );
    await shot(p, "demo-rsvp-qr");
    check(
      errors.length === 0,
      `demo pratinjau: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
    );
    await ctx.close().catch(() => {});
  }
  {
    const { ctx, p } = await open(browser, `${base}/preview/lili`);
    await openCover(p);
    check(!(await p.$("[data-inv-checkin-button]")), "pratinjau biasa: tanpa tombol QR");
    await ctx.close().catch(() => {});
  }
  // halaman panitia contoh + pindai QR dari pratinjau (kamera palsu)
  const video = fakeCamera(`${base}/contoh?to=Tamu+Contoh&g=tamu-contoh-demo`);
  const cam = await launchBrowser([
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    `--use-file-for-fake-video-capture=${video}`,
  ]);
  try {
    const p = await cam.newPage();
    await p.setViewport(MOBILE);
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push((e as Error).message));
    await p.goto(`${base}/checkin/demo?tema=kayon-jawi`, {
      waitUntil: "networkidle2",
      timeout: 180000,
    });
    check(await p.$("[data-desk-demo]"), "demo panitia: tanpa PIN + keterangan data contoh");
    await p.waitForSelector("[data-desk-count] span", { timeout: 30000 }).catch(() => {});
    const c0 = await deskCount(p);
    check(/^3\s*\/\s*10$/.test(c0), `demo panitia: 3 / 10 hadir (${c0})`);
    await clickText(p, /Scan QR Tamu/);
    const r = await waitResult(p);
    check(
      r?.kind === "ok" && /Tamu Contoh/.test(r.text),
      "demo panitia: pindai QR pratinjau → berhasil",
    );
    await clickText(p, /Tamu berikutnya/);
    await clickText(p, /Tutup kamera/);
    await p.type("#desk-search", "Pak Demo Dadakan");
    await sleep(300);
    await clickText(p, /sebagai tamu dadakan/);
    check((await waitResult(p))?.kind === "ok", "demo panitia: tamu dadakan");
    await clickText(p, /Tamu berikutnya/);
    await sleep(300);
    const c1 = await deskCount(p);
    check(/^5\s*\/\s*11$/.test(c1), `demo panitia: 5 / 11 hadir (${c1})`);
    await shot(p, "demo-panitia");
    await clickText(p, /Mulai mode kiosk/);
    await p.waitForSelector("[data-kiosk]", { timeout: 10000 }).catch(() => {});
    check(await p.$("[data-kiosk]"), "demo kiosk: tampil");
    await p.waitForSelector("[data-kiosk-result]", { timeout: 20000 }).catch(() => {});
    check(
      await p.$('[data-kiosk-result="already"]'),
      "demo kiosk: QR tamu yang sudah hadir → sudah check-in",
    );
    await shot(p, "demo-kiosk");
    await sleep(5500);
    await p.$eval('[aria-label="Keluar dari mode kiosk"]', (b) => (b as HTMLButtonElement).click());
    await clickText(p, /^Keluar$/);
    await p.waitForSelector("[data-desk-kiosk]", { timeout: 10000 }).catch(() => {});
    check(await p.$("[data-desk-kiosk]"), "demo kiosk: keluar tanpa PIN");
    check(
      errors.length === 0,
      `demo panitia: tanpa error JS${errors.length ? ` — ${errors.join(" | ")}` : ""}`,
    );
    await p.goto(`${base}/harga`, { waitUntil: "networkidle2" });
    const card = String(
      await p.evaluate(`document.querySelector('[data-addon="checkin"]')?.textContent ?? ""`),
    );
    check(
      /Rp\s?20\.000/.test(card) && /penerima tamu/i.test(card),
      "/harga: add-on Buku Tamu Digital Rp20.000 + tautan demo",
    );
    check(
      !/QR check-in di lokasi/.test(String(await p.evaluate(`document.body.textContent`))),
      "/harga: QR check-in tidak lagi 'Segera hadir'",
    );
    check(
      await p.$('[data-addon="checkin"] a[href="/buku-tamu"]'),
      "/harga: tautan 'Cara kerjanya' → /buku-tamu",
    );

    // Halaman penjelasan /buku-tamu
    const res = await p.goto(`${base}/buku-tamu`, { waitUntil: "networkidle2" });
    check(res?.status() === 200, "/buku-tamu: 200");
    const bt = (await p.evaluate(`(() => ({
      steps: document.querySelectorAll("[data-buku-tamu-steps] > li").length,
      modes: document.querySelectorAll("[data-buku-tamu-modes] > article").length,
      themes: document.querySelectorAll("[data-buku-tamu-themes] > li").length,
      desk: document.querySelectorAll('[data-buku-tamu-themes] a[href^="/checkin/demo?tema="]').length,
      qr: document.querySelectorAll('[data-buku-tamu-themes] a[href*="?checkin=1"]').length,
      price: /Rp\\s?20\\.000/.test(document.body.textContent ?? ""),
    }))()`)) as Record<string, number | boolean>;
    check(
      bt.steps === 4 && bt.modes === 2 && bt.price,
      `/buku-tamu: 4 langkah, 2 cara (HP & kiosk), harga (${JSON.stringify(bt)})`,
    );
    check(
      bt.themes === THEMES.length && bt.desk === THEMES.length && bt.qr === THEMES.length,
      `/buku-tamu: demo per tema (${bt.themes}/${THEMES.length})`,
    );
    const heroDemo = await p.$eval("[data-hero-demo]", (a) => (a as HTMLAnchorElement).href);
    const demo = await p.goto(heroDemo, { waitUntil: "networkidle2" });
    check(
      demo?.status() === 200 && (await p.waitForSelector("[data-desk-count]").catch(() => null)),
      "/buku-tamu: tombol demo → halaman penerima tamu contoh",
    );
    await p.goto(base, { waitUntil: "networkidle2" });
    check(
      await p.$('[data-landing-checkin][href="/buku-tamu"]'),
      "beranda: pita Buku Tamu Digital → /buku-tamu",
    );
  } finally {
    await cam.close();
    fs.rmSync(video, { force: true });
  }
}

async function main() {
  assertSafeDatabase("e2e-checkin");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const themes = THEMES.filter((t) => !only || only.includes(t.id));
  const browser = await launchBrowser();
  const started = Date.now();
  try {
    // alur panitia + kiosk dijalankan sekali, pada tema pertama yang punya kulit kiosk
    // (atau tema pertama bila tidak ada)
    const deskTheme = (themes.find((t) => hasCheckinSkin(t.id)) ?? themes[0])?.id;
    for (const t of themes) {
      console.log(`\n■ ${t.name} (${t.id})`);
      await themeCase(browser, t.id, t.eventTypes[0], t.id === deskTheme);
    }
    if (!only || only.includes("demo")) await demoCase(browser);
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
