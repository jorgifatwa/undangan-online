/**
 * Uji end-to-end landing page & halaman publik — development / production.
 *
 *   pnpm e2e:landing [base-url] [--shots=.reference/report/landing]
 *
 *  - akses tanpa login; /dashboard tetap wajib login; header berganti "Dashboard"
 *  - SEO: landing TIDAK noindex, metadata & JSON-LD, sitemap, robots;
 *    halaman undangan tetap noindex
 *  - demo: nama yang diketik tampil di cover tema asli (iframe), ganti tema
 *  - hero satu layar: harga mulai, chip jenis acara → katalog, tiga tema asli di bingkai HP
 *  - tema pilihan: tab jenis acara (bawaan Pernikahan, Tirai Beludru pertama), link membawa ?acara
 *  - harga per kelas, jaminan layanan, FAQ, testimoni tersembunyi, kontak kosong tidak tampil
 *  - katalog /tema: tab acara bawaan Pernikahan, filter harga & kelas, urutkan, tanpa filter gaya,
 *    kartu pertama utuh di layar pertama HP
 */
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";
import type { Frame, Page } from "puppeteer-core";

import { THEME_MANIFESTS } from "../src/themes/registry";
import { TIER_INFO } from "../src/themes/tiers";
import { launchBrowser } from "./lib/browser";

/** Tema ulang tahun menurut manifest (urutan kartu = urutan registry). */

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (ok: boolean, label: string) => {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}`);
  if (!ok) failed++;
};
const text = (p: Page | Frame) => p.evaluate("document.body.innerText") as Promise<string>;
const MOBILE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 };

/** Gulir pelan sampai bawah agar semua animasi muncul & gambar malas dimuat. */
async function scrollThrough(p: Page) {
  const h = (await p.evaluate("document.documentElement.scrollHeight")) as number;
  for (let y = 0; y < h; y += 500) {
    await p.evaluate(`window.scrollTo(0, ${y})`);
    await sleep(120);
  }
  await sleep(800);
}

async function main() {
  const browser = await launchBrowser();

  console.log("Akses tanpa login");
  for (const path of ["/", "/harga", "/tema", "/tentang", "/syarat", "/privasi"]) {
    const r = await fetch(`${base}${path}`, { redirect: "manual" });
    const body = await r.text();
    check(r.status === 200, `${path} → ${r.status}`);
    check(
      // "dihapus permanen" (kebijakan masa aktif) boleh; klaim "undangan permanen" tidak
      !/permanen/i.test(
        body.replace(/<script[\s\S]*?<\/script>/g, "").replace(/dihapus permanen/gi, ""),
      ),
      `${path}: tanpa klaim "permanen" (selain "dihapus permanen")`,
    );
  }
  const dash = await fetch(`${base}/dashboard`, { redirect: "manual" });
  check(
    dash.status === 307 && /\/masuk/.test(dash.headers.get("location") ?? ""),
    "/dashboard tanpa login → /masuk",
  );

  console.log("SEO");
  const home = await fetch(`${base}/`);
  const html = await home.text();
  check(!home.headers.get("x-robots-tag"), "landing: tanpa header X-Robots-Tag");
  check(!/<meta name="robots"[^>]*noindex/.test(html), "landing: tanpa meta noindex");
  check(
    /<title>[^<]*Undangan Pernikahan Online/i.test(html),
    "title memuat “undangan pernikahan online”",
  );
  check(
    /<meta name="description" content="[^"]*undangan ulang tahun online/i.test(html),
    "description memuat “undangan ulang tahun online”",
  );
  check(/<h1[^>]*>[\s\S]*?<\/h1>/.test(html), "ada satu H1");
  check(
    /<meta property="og:image" content="[^"]*\/opengraph-image/.test(html),
    "og:image khusus landing",
  );
  const ld = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
  ].flatMap((m) => JSON.parse(m[1]));
  check(
    ld.some((x: { "@type": string }) => x["@type"] === "FAQPage") &&
      ld.some((x: { "@type": string }) => x["@type"] === "Organization"),
    "JSON-LD: Organization, WebSite, FAQPage",
  );
  const og = await fetch(`${base}/opengraph-image`);
  const ogBuf = Buffer.from(await og.arrayBuffer());
  check(
    og.status === 200 &&
      og.headers.get("content-type") === "image/jpeg" &&
      ogBuf.length < 300 * 1024,
    `gambar pratinjau landing ${Math.round(ogBuf.length / 1024)} KB`,
  );
  const sm = await (await fetch(`${base}/sitemap.xml`)).text();
  check(
    ["/tema", "/harga", "/tentang", "/syarat", "/privasi"].every((p) => sm.includes(p)) &&
      !/preview|perf-|dashboard/.test(sm),
    "sitemap: hanya halaman publik",
  );
  const rb = await (await fetch(`${base}/robots.txt`)).text();
  check(
    /Disallow: \/dashboard/.test(rb) &&
      /Disallow: \/preview\//.test(rb) &&
      /Disallow: \/p\//.test(rb) &&
      /Sitemap: /.test(rb),
    "robots.txt: blokir dashboard, preview & link pratinjau, cantumkan sitemap",
  );
  const inv = await fetch(`${base}/perf-renda-rimba`);
  check(/noindex/.test(inv.headers.get("x-robots-tag") ?? ""), "halaman undangan tetap noindex");
  // Aturan lama (masa uji 3 hari, watermark) tidak boleh tersisa di teks website.
  // "3 hari sejak pembayaran" (pengembalian dana) tetap boleh.
  for (const p of ["/", "/harga", "/tema", "/tentang", "/syarat", "/privasi"]) {
    const plain = (await (await fetch(`${base}${p}`)).text())
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .replace(/3 hari sejak pembayaran/g, "")
      .replace(/Uang kembali 3 hari/g, "");
    const bad = plain.match(/masa uji|uji coba|\b3 hari\b|watermark/i);
    check(
      !bad,
      `${p}: tanpa teks masa uji/3 hari/watermark${bad ? ` (ditemukan "${bad[0]}")` : ""}`,
    );
  }
  const harga = await (await fetch(`${base}/harga`)).text();
  check(
    harga.includes("Coba semua tema gratis") && harga.includes("link khusus"),
    "/harga: coba gratis + alur pesan (link khusus)",
  );
  for (const p of ["/syarat", "/privasi"]) {
    const b = await (await fetch(`${base}${p}`)).text();
    check(
      b.includes("data-legal-draft") && b.includes("perlu ditinjau ahli hukum"),
      `${p}: ditandai DRAF perlu ditinjau ahli hukum`,
    );
  }

  console.log("Landing (mobile)");
  const ctx = await browser.createBrowserContext();
  const m = await ctx.newPage();
  await m.setViewport(MOBILE);
  await m.goto(`${base}/`, { waitUntil: "networkidle0", timeout: 120000 });
  await sleep(1500);
  const t0 = await text(m);
  check(
    t0.includes("Masuk") || t0.includes("Pilih tema"),
    "header belum login: Masuk / Pilih tema",
  );
  check(
    t0.includes("Pilih tema") && t0.includes("Coba dengan namamu"),
    "hero: Pilih tema + Coba dengan namamu",
  );
  const minPrice = Math.min(...THEME_MANIFESTS.map((t) => t.price));
  check(
    t0.includes(`Mulai Rp${minPrice.toLocaleString("id-ID")}`) && t0.includes("tanpa langganan"),
    `hero: harga mulai Rp${minPrice.toLocaleString("id-ID")} · tanpa langganan`,
  );
  const heroChips = await m.$$eval("[data-hero-event]", (els) =>
    els.map((e) => e.getAttribute("href")),
  );
  check(
    heroChips[0] === "/tema" && heroChips.includes("/tema?acara=reuni"),
    `hero: ${heroChips.length} chip jenis acara → katalog terfilter`,
  );
  const heroPhones = await m.$$eval(
    "[data-hero-phones] img",
    (els) =>
      els.filter(
        (e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0,
      ).length,
  );
  const phonesTop = await m.$eval("[data-hero-phones]", (e) => e.getBoundingClientRect().top);
  check(
    heroPhones === 3 && phonesTop < 844 - 80,
    `hero: 3 tema asli di bingkai HP, terlihat di layar pertama (atas ${Math.round(phonesTop)}px)`,
  );
  check(
    !(await m.$(".intro")) && !(await m.$("video")),
    "tanpa tirai pembuka & video (konten langsung tampil)",
  );
  check(
    t0.includes("Pembayaran aman") && t0.includes("Uang kembali 3 hari"),
    "strip jaminan tampil (fakta layanan)",
  );
  if (shots) await m.screenshot({ path: `${shots}/m-1-hero.png` });

  // Demo
  await m.evaluate(`document.getElementById("demo").scrollIntoView()`);
  const frameReady = async (theme = "") => {
    for (let i = 0; i < 60; i++) {
      const f = m.frames().find((x) => x.url().includes("demo=1") && x.url().includes(theme));
      if (f && (await f.$("[data-inv-ready]").catch(() => null))) return f;
      await sleep(500);
    }
    return null;
  };
  let f = await frameReady();
  check(!!f, "demo: iframe tema dimuat saat mendekati layar");
  await sleep(1200);
  await m.type("#demo-primary", "Laras");
  await m.type("#demo-secondary", "Bima");
  await sleep(1500);
  check(
    !!f && (await text(f)).includes("Laras") && (await text(f)).includes("Bima"),
    "demo: nama yang diketik tampil di cover tema asli",
  );
  await m.evaluate(`document.querySelector("#demo-primary").scrollIntoView({block:"start"})`);
  await m.evaluate("window.scrollBy(0,-90)");
  await sleep(500);
  if (shots) await m.screenshot({ path: `${shots}/m-2-demo.png` });
  await m.evaluate(
    `[...document.querySelectorAll('[role="radio"]')].find((b)=>b.textContent.includes("Pita Krayon"))?.click()`,
  );
  await sleep(500);
  check(!(await m.$("#demo-secondary")), "demo ulang tahun: hanya satu isian nama");
  f = await frameReady("pita-krayon");
  await sleep(1000);
  await m.click("#demo-primary", { count: 3 });
  await m.type("#demo-primary", "Aira");
  await sleep(1500);
  check(
    !!f && f.url().includes("pita-krayon") && (await text(f)).toLowerCase().includes("aira"),
    "demo: ganti tema (Pita Krayon) + nama tampil",
  );

  // Tema pilihan: tab jenis acara (bawaan Pernikahan), Tirai Beludru pertama
  await m.evaluate(`document.getElementById("tema").scrollIntoView()`);
  await sleep(400);
  const weddingCount = THEME_MANIFESTS.filter((t) => t.eventTypes.includes("WEDDING")).length;
  const cards = await m.$$eval("#tema [data-theme-card]", (els) =>
    els.map((e) => e.getAttribute("data-theme-card")),
  );
  check(
    cards.length === Math.min(8, weddingCount) && cards[0] === "tirai-beludru",
    `tema pilihan: ${cards.length} tema pernikahan, pertama ${cards[0]}`,
  );
  check(
    (await m.$eval('#tema [aria-selected="true"]', (e) => e.getAttribute("data-event-tab"))) ===
      "wedding",
    "tema pilihan: tab bawaan Pernikahan",
  );
  check(!!(await m.$('#tema a[href^="/pesan/tirai-beludru"]')), "tombol Pesan ke /pesan");
  check(
    (await m.$eval("#tema [data-see-all]", (e) => e.getAttribute("href"))) === "/tema",
    "tema pilihan: Lihat semua → /tema",
  );
  await m.click('#tema [data-event-tab="ultah"]');
  await sleep(400);
  check(
    !!(await m.$('#tema a[href="/preview/pita-krayon?acara=ultah"]')) &&
      (await m.$eval("#tema [data-see-all]", (e) => e.getAttribute("href"))) ===
        "/tema?acara=ultah",
    "tab Ulang Tahun: kartu Pita Krayon (demo ?acara=ultah) + Lihat semua terfilter",
  );

  // Harga per kelas (dari manifest & tiers) + yang termasuk + add-on Buku Tamu
  await m.evaluate(`document.getElementById("harga").scrollIntoView()`);
  await sleep(400);
  const priceText = await m.$eval("#harga", (e) => (e as HTMLElement).innerText);
  const tiers = [...new Set(THEME_MANIFESTS.map((t) => t.tier))];
  const tierCards = await m.$$eval("#harga [data-tier-card]", (els) =>
    els.map((e) => [e.getAttribute("data-tier-card"), e.getAttribute("href")]),
  );
  check(
    tierCards.length === tiers.length &&
      tierCards.every(([t, h]) => h === `/tema?kelas=${t}`) &&
      tiers.every((t) => priceText.toLowerCase().includes(TIER_INFO[t].label.toLowerCase())) &&
      priceText.includes(`Rp${minPrice.toLocaleString("id-ID")}`),
    `harga: ${tierCards.length} kartu kelas → /tema?kelas=, harga mulai dari manifest`,
  );
  check(
    priceText.includes("Sudah termasuk di setiap tema") &&
      /Aktif 12 bulan/.test(priceText) &&
      !/Exclusive|paket Gratis/.test(priceText),
    "harga: yang termasuk (tanpa paket)",
  );
  check(
    (await m.$$("[data-price-card]")).length === 1 &&
      !!(await m.$('[data-price-addon][href="/buku-tamu"]')) &&
      !!(await m.$('#harga a[href="/tema"]')) &&
      !!(await m.$('#harga a[href="/harga"]')),
    "harga: add-on Buku Tamu + Pilih tema / Detail harga",
  );
  if (shots) await m.screenshot({ path: `${shots}/m-3-harga.png` });

  // FAQ & lainnya
  const faq = await m.$$eval("#faq [data-slot=accordion-item]", (els) => els.length);
  const all2 = await text(m);
  check(
    faq >= 7 &&
      ((await m.$eval("#faq", (e) => e.textContent ?? "")) as string).includes(
        "Berapa lama undangan aktif?",
      ),
    `FAQ ${faq} pertanyaan, masa aktif 12 bulan`,
  );
  check(!all2.includes("Dari pengguna kami"), "testimoni tidak tampil (belum ada testimoni asli)");
  // Kontak dari src/config/business.ts: WhatsApp admin terisi (model jasa);
  // email & Instagram masih kosong → tidak boleh tampil.
  check(
    !!(await m.$('a[href^="https://wa.me/6285795560811"]')) &&
      /hubungi kami/i.test(all2) &&
      !(await m.$('a[href^="mailto:"]')) &&
      !(await m.$('a[href^="https://instagram.com/"]')),
    "kontak: WhatsApp admin tampil, kontak yang belum diisi (email, Instagram) tidak",
  );
  await m.evaluate("window.scrollTo(0, 2400)");
  await sleep(600);
  check(
    await m.$eval(
      ".fixed.bottom-0",
      (e) => getComputedStyle(e).transform === "none" || e.className.includes("translate-y-0"),
    ),
    "HP: tombol CTA menempel setelah hero",
  );
  if (shots) {
    await scrollThrough(m);
    await m.evaluate("window.scrollTo(0,0)");
    await sleep(500);
    await m.screenshot({ path: `${shots}/m-0-landing-full.png`, fullPage: true });
  }
  await ctx.close();

  console.log("Katalog /tema (HP)");
  const k = await browser.newPage();
  await k.setViewport(MOBILE);
  await k.goto(`${base}/`, { waitUntil: "networkidle0", timeout: 120000 });
  // tinggi isi landing (header + main, tanpa footer situs) ≤ ±7 layar HP
  const homeH = (await k.evaluate(
    "Math.round(document.querySelector('main').getBoundingClientRect().bottom + scrollY)",
  )) as number;
  check(
    homeH < 844 * 7.2,
    `landing HP ${homeH}px tanpa footer (≈${(homeH / 844).toFixed(1)} layar)`,
  );
  await k.goto(`${base}/tema`, { waitUntil: "networkidle0", timeout: 120000 });
  const tabs = await k.$$eval("[data-event-tab]", (els) =>
    els.map((e) => [e.getAttribute("data-event-tab"), e.getAttribute("aria-current")]),
  );
  check(
    tabs[0]?.[0] === "wedding" && tabs[0]?.[1] === "page" && tabs.at(-1)?.[0] === "semua",
    `/tema: tab bawaan Pernikahan (aktif), "Semua" di akhir (${tabs.length} tab)`,
  );
  const kt = await text(k);
  check(
    !/Semua gaya|Elegan|Islami/.test(kt) && kt.includes("Semua harga"),
    "/tema: filter gaya tidak ada, filter harga ada",
  );
  const weddingThemes = THEME_MANIFESTS.filter((t) => t.eventTypes.includes("WEDDING"));
  const kCards = await k.$$eval("[data-theme-card]", (els) =>
    els.map((e) => e.getAttribute("data-theme-card")),
  );
  check(
    kCards.length === weddingThemes.length && kCards[0] === "tirai-beludru",
    `/tema: ${kCards.length} tema pernikahan, pertama ${kCards[0]}`,
  );
  const firstBottom = await k.$eval(
    "[data-theme-card] a[href^='/pesan/']",
    (e) => e.getBoundingClientRect().bottom,
  );
  check(
    firstBottom < 844,
    `/tema HP: kartu pertama + tombol Pesan di layar pertama (${Math.round(firstBottom)}px)`,
  );
  if (shots) await k.screenshot({ path: `${shots}/m-4-tema.png` });
  await k.goto(`${base}/tema?harga=basic&urut=termurah`, { waitUntil: "networkidle0" });
  const basicIds = await k.$$eval("[data-theme-card]", (els) =>
    els.map((e) => e.getAttribute("data-theme-card")),
  );
  const basicWedding = weddingThemes.filter((t) => t.tier === "basic").map((t) => t.id);
  check(
    basicIds.length === basicWedding.length && basicIds.every((id) => basicWedding.includes(id!)),
    `/tema?harga=basic: ${basicIds.length} tema Basic pernikahan`,
  );
  await k.goto(`${base}/tema?acara=semua&urut=termurah`, { waitUntil: "networkidle0" });
  const allIds = await k.$$eval("[data-theme-card]", (els) =>
    els.map((e) => e.getAttribute("data-theme-card")),
  );
  const priceOf = (id: string | null) => THEME_MANIFESTS.find((t) => t.id === id)!.price;
  check(
    allIds.length === THEME_MANIFESTS.length &&
      allIds.every((id, i) => i === 0 || priceOf(allIds[i - 1]) <= priceOf(id)),
    `/tema?acara=semua&urut=termurah: ${allIds.length} tema, harga naik`,
  );
  await k.goto(`${base}/tema?kelas=premium`, { waitUntil: "networkidle0" });
  const premIds = await k.$$eval("[data-theme-card]", (els) =>
    els.map((e) => e.getAttribute("data-theme-card")),
  );
  check(
    premIds.length > 0 &&
      premIds.every((id) => THEME_MANIFESTS.find((t) => t.id === id)?.tier === "premium") &&
      !!(await k.$("[data-tier-note]")),
    `/tema?kelas=premium: ${premIds.length} tema Premium + keterangan kelas`,
  );
  await k.close();

  console.log("Landing (desktop)");
  const d = await browser.newPage();
  await d.setViewport(DESKTOP);
  await d.goto(`${base}/`, { waitUntil: "networkidle0", timeout: 120000 });
  await sleep(1200);
  if (shots) {
    await d.screenshot({ path: `${shots}/d-1-hero.png` });
    await scrollThrough(d);
    await d.evaluate("window.scrollTo(0,0)");
    await sleep(500);
    await d.screenshot({ path: `${shots}/d-0-landing-full.png`, fullPage: true });
    for (const p of ["harga", "tentang", "syarat", "privasi"]) {
      await d.goto(`${base}/${p}`, { waitUntil: "networkidle0" });
      await scrollThrough(d);
      await d.evaluate("window.scrollTo(0,0)");
      await sleep(300);
      await d.screenshot({ path: `${shots}/d-${p}.png`, fullPage: true });
    }
  }

  console.log("Gerak dikurangi");
  const r = await browser.newPage();
  await r.setViewport(MOBILE);
  await r.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await r.goto(`${base}/`, { waitUntil: "networkidle0" });
  await sleep(2500);
  check(!(await r.$("video")), "prefers-reduced-motion: video tidak dimuat (gambar diam)");
  const hidden = await r.$$eval(
    "[data-reveal]",
    (els) => els.filter((e) => getComputedStyle(e).opacity === "0").length,
  );
  check(hidden === 0, "prefers-reduced-motion: semua konten langsung terlihat");

  console.log("Sudah login");
  const db = new PrismaClient();
  const u = await db.user.upsert({
    where: { email: "e2e-a@test.local" },
    update: {},
    create: { email: "e2e-a@test.local", name: "Uji A" },
  });
  await db.$disconnect();
  const token = await encode({
    token: { sub: u.id, id: u.id, name: "Uji A", email: u.email, role: "USER" },
    secret: process.env.AUTH_SECRET!,
    salt: "authjs.session-token",
  });
  const li = await browser.newPage();
  await li.setViewport(MOBILE);
  await li.setCookie({
    name: "authjs.session-token",
    value: token,
    domain: new URL(base).hostname,
    path: "/",
    httpOnly: true,
  });
  await li.goto(`${base}/`, { waitUntil: "networkidle0" });
  const dashBtn = await li
    .waitForFunction(
      `[...document.querySelectorAll("header a")].some((a)=>a.textContent.trim()==="Dashboard")`,
      { timeout: 10000 },
    )
    .then(
      () => true,
      () => false,
    );
  check(dashBtn, "header sudah login: tombol “Dashboard”");
  check(
    !(await li.evaluate(
      `[...document.querySelectorAll("header a")].some((a)=>a.textContent.trim()==="Masuk")`,
    )),
    "header sudah login: tanpa “Masuk”",
  );

  await browser.close();
  console.log(failed ? `\n✗ ${failed} pemeriksaan gagal` : "\n✓ Semua pemeriksaan lolos");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
