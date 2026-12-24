/**
 * Uji semua tema (development) — mencari bug tampilan & interaksi.
 *
 *   pnpm dev
 *   pnpm e2e:themes [base-url] [--shots=.reference/report/tema-semua] [--only=lili,pita-krayon]
 *
 * A. Preview tiap tema × warna (HP 390px) + HP kecil 320px, desktop 1280px,
 *    data minimal & nama tamu panjang:
 *    - tidak ada error JS / console error / request gagal (≥400)
 *    - tombol "Buka undangan" bekerja, halaman bisa digulir sampai bawah
 *    - tidak ada geser horizontal, tidak ada gambar rusak
 * B. Undangan TAYANG sungguhan per tema: form RSVP & ucapan —
 *    kiriman kosong ditolak (tanpa baris DB), kiriman benar tersimpan.
 */
import fs from "node:fs";

import { PrismaClient, type Prisma } from "@prisma/client";
import type { Browser, Page } from "puppeteer-core";

import { dummyFor } from "../src/themes/_shared/dummy";
import { THEME_MANIFESTS as THEMES } from "../src/themes/registry";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";
import { purchased } from "./lib/purchase";
import { EVENT_INFO, type SupportedEvent } from "@/lib/event-types";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const only = args
  .find((a) => a.startsWith("--only="))
  ?.split("=")[1]
  ?.split(",");
const db = new PrismaClient();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const issues: string[] = [];
let passed = 0;
function check(ok: unknown, label: string) {
  if (ok) passed++;
  else issues.push(label);
  console.log(`  ${ok ? "✓" : "✗"} ${label}`);
}

const MOBILE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const SMALL = { width: 320, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const DESKTOP = { width: 1280, height: 800, deviceScaleFactor: 1 };
const LONG_GUEST = "Bapak Haji Muhammad Abdurrahman Wiryawan Sekeluarga & Rekan Kantor";

/** Galat yang bukan bug tema (dev server / ekstensi / beacon analitik). */
const NOISE = [/Download the React DevTools/, /\[Fast Refresh\]/, /\[HMR\]/, /favicon/];

let ipSeq = 1;
const nextIp = () => `198.51.100.${(ipSeq++ % 250) + 1}`;

interface Visit {
  errors: string[];
  failed: string[];
}

async function openPage(browser: Browser, url: string, viewport: typeof MOBILE | typeof DESKTOP) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport(viewport);
  await p.setExtraHTTPHeaders({ "X-Forwarded-For": nextIp() });
  const v: Visit = { errors: [], failed: [] };
  p.on("pageerror", (e) => v.errors.push(`pageerror: ${(e as Error).message}`));
  p.on("console", (m) => {
    if (m.type() === "error" && !NOISE.some((r) => r.test(m.text())))
      v.errors.push(`console: ${m.text().slice(0, 200)}`);
  });
  p.on("response", (r) => {
    const u = r.url();
    if (r.status() >= 400 && u.startsWith(base) && !/\/api\/(v|visit|beacon)/.test(u))
      v.failed.push(`${r.status()} ${u.replace(base, "")}`);
  });
  p.on("requestfailed", (r) => {
    const u = r.url();
    const why = r.failure()?.errorText ?? "";
    // pembatalan wajar (navigasi, media yang dihentikan) bukan bug
    if (u.startsWith(base) && !/ERR_ABORTED/.test(why))
      v.failed.push(`gagal ${u.replace(base, "")} (${why})`);
  });
  await p.goto(url, { waitUntil: "networkidle2", timeout: 120000 });
  await p.waitForSelector("[data-inv-ready]", { timeout: 60000 }).catch(() => {
    v.errors.push("data-inv-ready tidak muncul");
  });
  return { ctx, p, v };
}

async function openCover(p: Page) {
  await sleep(900);
  const clicked = (await p.evaluate(`(() => {
    const el = document.querySelector('[aria-label="Buka undangan"]')
      ?? [...document.querySelectorAll("button, a")].find((b) =>
        /buka undangan|titik matanya/i.test(b.textContent || ""));
    if (!el) return false;
    el.click();
    return true;
  })()`)) as boolean;
  // tunggu isi undangan muncul (animasi pembuka bisa lama, mis. Nampan Sangjit ±9 dtk)
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    if ((await p.evaluate("document.documentElement.scrollHeight > innerHeight * 2")) && i >= 4)
      break;
  }
  await sleep(800);
  return clicked;
}

/** Gulir bertahap sampai bawah (memicu animasi & lazy image). */
async function scrollThrough(p: Page) {
  const h = (await p.evaluate("document.documentElement.scrollHeight")) as number;
  const vh = (await p.evaluate("innerHeight")) as number;
  for (let y = 0; y < h; y += Math.round(vh * 0.8)) {
    await p.evaluate(`window.scrollTo(0, ${y})`);
    await sleep(250);
  }
  await p.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)");
  await sleep(1200);
  return h;
}

/** Bisa digeser ke samping? + gambar rusak + elemen yang keluar layar. */
async function layoutProblems(p: Page) {
  return (await p.evaluate(`(() => {
    window.scrollTo(200, window.scrollY);
    const sx = window.scrollX;
    window.scrollTo(0, window.scrollY);
    const broken = [...document.images]
      .filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src"))
      .map((i) => i.getAttribute("src").slice(0, 80));
    return { scrollX: sx, broken: [...new Set(broken)] };
  })()`)) as { scrollX: number; broken: string[] };
}

async function shot(p: Page, name: string, fullPage = false) {
  if (!shots) return;
  await p.screenshot({ path: `${shots}/${name}.png` as `${string}.png`, fullPage });
}

async function previewCase(
  browser: Browser,
  themeId: string,
  label: string,
  query: string,
  viewport: typeof MOBILE | typeof DESKTOP,
  shotName?: string,
) {
  const url = `${base}/preview/${themeId}?bare=1&${query}`;
  const { ctx, p, v } = await openPage(browser, url, viewport);
  try {
    if (shotName) await shot(p, `${shotName}-cover`);
    const opened = await openCover(p);
    const height = await scrollThrough(p);
    const lay = await layoutProblems(p);
    if (shotName) await shot(p, `${shotName}-full`, true);
    check(opened, `${label}: tombol buka undangan`);
    check(height > viewport.height * 3, `${label}: isi tampil setelah dibuka (tinggi ${height}px)`);
    check(lay.scrollX === 0, `${label}: tidak bisa digeser ke samping (scrollX ${lay.scrollX})`);
    check(lay.broken.length === 0, `${label}: gambar rusak ${lay.broken.join(", ")}`);
    check(v.errors.length === 0, `${label}: error JS ${v.errors.slice(0, 3).join(" | ")}`);
    check(v.failed.length === 0, `${label}: request gagal ${v.failed.slice(0, 3).join(" | ")}`);
  } finally {
    await ctx.close();
  }
}

// ── B. undangan tayang + form tamu ──────────────────────────────────────────
async function rows(invitationId: string) {
  const [r, w] = await Promise.all([
    db.rsvp.count({ where: { invitationId } }),
    db.wish.count({ where: { invitationId } }),
  ]);
  return r + w;
}

/** Klik tombol kirim di section (rsvp/ucapan). */
async function clickSubmit(p: Page, section: string) {
  return (await p.evaluate(`(() => {
    const sec = document.getElementById(${JSON.stringify(section)});
    const b = [...(sec?.querySelectorAll("button") ?? [])].find((b) => /kirim/i.test(b.textContent || ""));
    if (!b) return false;
    const disabled = b.disabled;
    b.click();
    return disabled ? "disabled" : true;
  })()`)) as boolean | "disabled";
}

async function fillForm(p: Page, section: string, name: string) {
  const sec = await p.$(`#${section}`);
  if (!sec) return { inputs: 0, attendance: false, message: false };
  let inputs = 0;
  for (const el of await sec.$$("input")) {
    const ok = await el.evaluate((i) => {
      const inp = i as HTMLInputElement;
      const r = inp.getBoundingClientRect();
      return (
        ["text", "", "search"].includes(inp.type) &&
        inp.name !== "website" &&
        r.width > 0 &&
        r.height > 0 &&
        !inp.value
      );
    });
    if (ok) {
      await el.type(name);
      inputs++;
    }
  }
  const attendance = (await sec.evaluate((s) => {
    const c = [...s.querySelectorAll<HTMLElement>("button, label, [role=radio]")].find((b) => {
      const t = (b.textContent || "").trim();
      return /hadir|datang/i.test(t) && !/tidak|belum|ragu|maaf|absen/i.test(t) && t.length < 40;
    });
    c?.click();
    return !!c;
  })) as boolean;
  await sleep(500); // bagian form yang muncul setelah memilih kehadiran
  // dropdown kehadiran
  const selected = (await sec.evaluate((s) => {
    const sel = s.querySelector("select");
    const opt = sel && [...sel.options].find((o) => o.value === "HADIR");
    if (!sel || !opt) return false;
    const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!;
    set.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  })) as boolean;
  const ta = await sec.$("textarea");
  if (ta) await ta.type(`Selamat & semoga bahagia selalu (${name}).`);
  return { inputs, attendance: attendance || selected, message: !!ta };
}

async function guestForms(browser: Browser, themeId: string, eventType: SupportedEvent) {
  const slug = `e2e-tema-${themeId}`;
  await db.invitation.deleteMany({ where: { slug } });
  const owner = await db.user.upsert({
    where: { email: "e2e-tema@test.local" },
    update: {},
    create: { email: "e2e-tema@test.local", name: "Uji Tema" },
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
  const { ctx, p, v } = await openPage(browser, `${base}/${slug}?to=Tamu%20Uji`, MOBILE);
  try {
    check(await openCover(p), `${themeId} (tayang): tombol buka undangan`);
    await scrollThrough(p);
    const sections = (await p.evaluate(
      `["inv-rsvp","inv-ucapan"].filter((id) => document.getElementById(id))`,
    )) as string[];
    check(sections.length > 0, `${themeId} (tayang): section RSVP/ucapan ada`);
    // anti-bot: formulir harus tampil beberapa detik sebelum dikirim
    await sleep(4000);
    for (const section of sections) {
      await p.evaluate(`document.getElementById("${section}")?.scrollIntoView()`);
      await sleep(800);
      const before = await rows(inv.id);
      const hasSubmit = await clickSubmit(p, section);
      // tombol Kirim yang baru muncul setelah memilih kehadiran: kiriman kosong tidak mungkin
      if (hasSubmit) {
        await sleep(1500);
        check((await rows(inv.id)) === before, `${themeId} ${section}: kiriman kosong ditolak`);
        const shown = (await p.evaluate(
          `document.getElementById("${section}")?.innerText ?? ""`,
        )) as string;
        // validasi bawaan browser (required) juga dihitung: balon peringatan, bukan teks
        const nativeInvalid = (await p.evaluate(
          `!!document.getElementById("${section}")?.querySelector(":invalid")`,
        )) as boolean;
        // tombol nonaktif sampai isian lengkap juga mencegah kiriman kosong
        check(
          hasSubmit === "disabled" ||
            nativeInvalid ||
            /belum diisi|wajib|isi |pilih|lengkapi/i.test(shown),
          `${themeId} ${section}: pesan galat tampil saat kosong`,
        );
      }
      const f = await fillForm(p, section, `Tamu ${section.slice(4)} ${themeId}`);
      check(
        (await clickSubmit(p, section)) === true,
        `${themeId} ${section}: tombol Kirim aktif setelah diisi`,
      );
      let saved = false;
      for (let i = 0; i < 12 && !saved; i++) {
        await sleep(500);
        saved = (await rows(inv.id)) > before;
      }
      const after = (await p.evaluate(
        `document.getElementById("${section}")?.innerText ?? ""`,
      )) as string;
      check(
        saved,
        `${themeId} ${section}: kiriman tersimpan (isian ${f.inputs}, hadir ${f.attendance}, ucapan ${f.message})${saved ? "" : ` — layar: ${after.replace(/\s+/g, " ").slice(0, 160)}`}`,
      );
      if (shots) {
        const el = await p.$(`#${section}`);
        await el?.screenshot({ path: `${shots}/${themeId}-${section}.png` as `${string}.png` });
      }
    }
    check(
      v.errors.length === 0,
      `${themeId} (tayang): error JS ${v.errors.slice(0, 3).join(" | ")}`,
    );
    check(
      v.failed.filter((f) => !/guestbook/.test(f)).length === 0,
      `${themeId} (tayang): request gagal ${v.failed.slice(0, 3).join(" | ")}`,
    );
  } finally {
    await ctx.close();
    await db.invitation.delete({ where: { id: inv.id } }).catch(() => {});
  }
}

async function main() {
  assertSafeDatabase("e2e-themes");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const themes = THEMES.filter((t) => !only || only.includes(t.id));
  const browser = await launchBrowser();
  const started = Date.now();
  try {
    for (const t of themes) {
      console.log(`\n■ ${t.name} (${t.id}) — ${t.variants.length} warna`);
      const ev = t.eventTypes[0];
      const acara = EVENT_INFO[ev].slug;
      for (const [i, v] of t.variants.entries())
        await previewCase(
          browser,
          t.id,
          `${t.id}/${v.id} HP`,
          `variant=${v.id}&acara=${acara}&to=Tamu%20Uji`,
          MOBILE,
          i === 0 ? `${t.id}-hp` : undefined,
        );
      await previewCase(
        browser,
        t.id,
        `${t.id} HP kecil 320px + nama tamu panjang`,
        `acara=${acara}&to=${encodeURIComponent(LONG_GUEST)}`,
        SMALL,
        `${t.id}-320`,
      );
      await previewCase(
        browser,
        t.id,
        `${t.id} desktop`,
        `acara=${acara}`,
        DESKTOP,
        `${t.id}-desktop`,
      );
      await previewCase(
        browser,
        t.id,
        `${t.id} data minimal (tanpa foto)`,
        `acara=${acara}&minimal=1`,
        MOBILE,
        `${t.id}-minimal`,
      );
      // jenis acara lain yang didukung tema: HP (data contoh lengkap) + data minimal
      for (const other of t.eventTypes.slice(1)) {
        const slug = EVENT_INFO[other].slug;
        await previewCase(
          browser,
          t.id,
          `${t.id} ${slug} HP`,
          `acara=${slug}&to=Tamu%20Uji`,
          MOBILE,
          `${t.id}-${slug}-hp`,
        );
        await previewCase(
          browser,
          t.id,
          `${t.id} ${slug} data minimal`,
          `acara=${slug}&minimal=1`,
          MOBILE,
          `${t.id}-${slug}-minimal`,
        );
      }
      await guestForms(browser, t.id, ev);
    }
  } finally {
    await browser.close();
    await db.user.deleteMany({ where: { email: "e2e-tema@test.local" } });
    await db.$disconnect();
  }
  console.log(
    `\n${passed} lulus, ${issues.length} masalah (${Math.round((Date.now() - started) / 1000)} dtk)`,
  );
  for (const i of issues) console.log(`  ✗ ${i}`);
  process.exit(issues.length ? 1 : 0);
}

main();
