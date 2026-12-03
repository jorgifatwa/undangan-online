/**
 * Uji daftar tamu pembeli (/akun/undangan/{id}) — fitur setara admin Subagja:
 *
 *   pnpm dev
 *   pnpm e2e:tamu [base-url] [--shots=.reference/report/tamu]
 *
 *  - jenis tamu: pribadi / undangan grup WA / undangan cetak
 *  - peringatan nomor ganda + "Tetap tambah"
 *  - link personal ?to=Nama&g=kunci → RSVP tercatat sebagai kehadiran tamu itu
 *  - link grup → nama tidak diisikan; yang mengisi RSVP tercatat sebagai anggota grup
 *  - kehadiran diisi pemilik (undangan cetak), saringan kehadiran & jenis
 *  - menu Lainnya (salin link, Discord, Instagram), baris per halaman
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { encode } from "next-auth/jwt";
import type { Page } from "puppeteer-core";

import { buildInitialData } from "../src/lib/invitations/initial-data";
import { launchBrowser } from "./lib/browser";
import { assertSafeDatabase } from "./lib/guard";
import { planFields } from "./lib/purchase";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const shots = args.find((a) => a.startsWith("--shots="))?.split("=")[1];
const db = new PrismaClient();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SLUG = "uji-tamu-grup";
let failed = 0;
const check = (ok: boolean, label: string) => {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}`);
  if (!ok) failed++;
};
const text = (p: Page) => p.evaluate("document.body.innerText") as Promise<string>;
const clickText = (p: Page, sel: string, t: string) =>
  p.evaluate(
    `[...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.textContent.includes(${JSON.stringify(t)}))?.click()`,
  );
async function pickSelect(p: Page, label: string, option: string) {
  await p.click(`[aria-label="${label}"]`);
  await p.waitForSelector("[role=option]", { timeout: 5000 });
  await clickText(p, "[role=option]", option);
  await sleep(300);
}
/** Pilih opsi Select dengan klik mouse sungguhan (aman di dalam dialog). */
async function pickSelectReal(p: Page, label: string, option: string) {
  await p.click(`[aria-label="${label}"]`);
  await p.waitForSelector("[role=option]", { timeout: 5000 });
  for (const o of await p.$$("[role=option]"))
    if ((await o.evaluate((e) => e.textContent ?? "")).includes(option)) {
      await o.click();
      break;
    }
  await p.waitForFunction('!document.querySelector("[role=listbox]")', { timeout: 5000 });
  await sleep(200);
}
async function guestbook(body: Record<string, unknown>, ip: string) {
  const r = await fetch(`${base}/api/u/${SLUG}/guestbook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify({ startedAt: Date.now() - 10_000, ...body }),
  });
  return r.status;
}

async function main() {
  assertSafeDatabase("e2e-tamu");
  const user = await db.user.upsert({
    where: { email: "e2e-tamu@test.local" },
    update: { role: "CUSTOMER" },
    create: { email: "e2e-tamu@test.local", name: "Uji Tamu", role: "CUSTOMER" },
  });
  await db.invitation.deleteMany({ where: { slug: SLUG } });
  const date = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
  const data = buildInitialData({
    eventType: "WEDDING",
    brideName: "Nadia Putri",
    brideNickname: "Nadia",
    groomName: "Fajar Ramadhan",
    groomNickname: "Fajar",
    date,
    timezone: "WIB",
    city: "Bogor",
    greeting: "islami",
    quoteId: "ar-rum-21",
    themeId: "lili",
  }).data;
  const inv = await db.invitation.create({
    data: {
      userId: user.id,
      slug: SLUG,
      eventType: "WEDDING",
      themeId: "lili",
      ...planFields("paid", "lili"),
      status: "PUBLISHED",
      publishedAt: new Date(),
      // masih dalam masa ubah data (pembeli boleh mengatur pratinjau dll.)
      activeUntil: new Date(Date.now() + 90 * 864e5),
      data: data as Prisma.InputJsonValue,
    },
  });
  await db.claimLink.create({
    data: {
      code: `UJI-${inv.id.slice(-6)}`,
      tokenHash: `uji-tamu-${inv.id}`,
      source: "WEBSITE",
      customerName: "Uji Tamu",
      price: 99000,
      invitationId: inv.id,
      status: "CONFIRMED",
      confirmedAt: new Date(),
      expiresAt: new Date(Date.now() + 864e5),
    },
  });
  await db.guest.create({
    data: {
      invitationId: inv.id,
      name: "Budi Lama",
      slug: "budi-lama-000001",
      phone: "6281211112222",
    },
  });
  const token = await encode({
    token: { sub: user.id, id: user.id, name: user.name, email: user.email, role: "CUSTOMER" },
    secret: process.env.AUTH_SECRET!,
    salt: "authjs.session-token",
  });

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    await page.setCookie({ name: "authjs.session-token", value: token, url: base });
    await page.goto(`${base}/akun/undangan/${inv.id}`, {
      waitUntil: "networkidle0",
      timeout: 180000,
    });
    await page.waitForSelector("[data-testid=guest-row]", { timeout: 20000 });

    console.log("1. Nomor ganda");
    check(
      !(await page.$('[aria-label="Nama tamu"]')),
      "form tambah tamu tidak tampil sebelum tombol diklik",
    );
    await page.click('[data-testid="add-guest"]');
    await page.waitForSelector('[role=dialog] [aria-label="Nama tamu"]', { timeout: 8000 });
    check(true, "klik Tambah tamu → modal muncul");
    await page.type('[aria-label="Nama tamu"]', "Budi Baru");
    await page.type('[aria-label="Nomor WhatsApp"]', "0812-1111-2222");
    await sleep(300);
    check((await text(page)).includes("sudah tercatat atas nama"), "peringatan nomor ganda tampil");
    await clickText(page, "button", "Tetap tambah");
    await sleep(600);
    check(
      (await db.guest.count({ where: { invitationId: inv.id, name: "Budi Baru" } })) === 0,
      "klik pertama belum menambah (minta konfirmasi)",
    );
    await clickText(page, "button", "Tetap tambah");
    await page.waitForFunction(
      () => document.querySelectorAll("[data-testid=guest-row]").length >= 2,
      { timeout: 15000 },
    );
    check(
      (await db.guest.count({ where: { invitationId: inv.id, name: "Budi Baru" } })) === 1,
      "Tetap tambah → tamu masuk",
    );

    console.log("2. Undangan grup & cetak");
    await pickSelectReal(page, "Jenis tamu baru", "Undangan grup WhatsApp");
    check(!(await page.$('[aria-label="Nomor WhatsApp"]')), "grup: tanpa kolom nomor");
    await page.type('[aria-label="Nama grup"]', "Grup Alumni SMA");
    await clickText(page, "button", "Tambah grup wa");
    await sleep(1500);
    await pickSelectReal(page, "Jenis tamu baru", "Undangan cetak");
    await page.type('[aria-label="Nama tamu"]', "Pak Harun");
    await clickText(page, "button", "Tambah undangan cetak");
    await sleep(1500);
    check(!!(await page.$("[role=dialog]")), "modal tetap terbuka untuk menambah lagi");
    await page.keyboard.press("Escape");
    await page.waitForFunction('!document.querySelector("[role=dialog]")', { timeout: 8000 });
    const grp = await db.guest.findFirst({ where: { invitationId: inv.id, kind: "GROUP" } });
    const paper = await db.guest.findFirst({ where: { invitationId: inv.id, kind: "PAPER" } });
    check(grp?.name === "Grup Alumni SMA" && grp.phone === null, "undangan grup tersimpan");
    check(paper?.name === "Pak Harun", "undangan cetak tersimpan");
    const rowsText = await text(page);
    check(
      rowsText.includes("Grup WA") && rowsText.includes("Undangan cetak"),
      "label jenis di daftar",
    );
    check(rowsText.includes("Kirim ke grup"), "tombol kirim ke grup");

    console.log("3. Link personal → kehadiran tercatat");
    const budi = await db.guest.findFirstOrThrow({
      where: { invitationId: inv.id, name: "Budi Lama" },
    });
    const pub = await browser.newPage();
    await pub.goto(`${base}/${SLUG}?to=Budi%20Lama&g=${budi.slug}`, { waitUntil: "networkidle0" });
    await pub.click('[aria-label="Buka undangan"]').catch(() => undefined);
    await sleep(1500);
    const prefilled = await pub
      .$eval("#li-name", (e) => (e as HTMLInputElement).value)
      .catch(() => "");
    check(prefilled === "Budi Lama", `form RSVP berisi nama tamu (${prefilled})`);
    check(
      (await guestbook(
        { name: "Budi Lama", attendance: "HADIR", pax: 2, guest: budi.slug },
        "203.0.113.71",
      )) === 200,
      "RSVP lewat link personal diterima",
    );
    const b2 = await db.guest.findUniqueOrThrow({ where: { id: budi.id } });
    check(b2.attendance === "HADIR" && b2.pax === 2, "kehadiran Budi tercatat: hadir 2 orang");
    const rsvp = await db.rsvp.findFirst({ where: { invitationId: inv.id, name: "Budi Lama" } });
    check(rsvp?.guestId === budi.id, "RSVP terhubung ke tamu");

    console.log("4. Link grup → anggota tercatat");
    await pub.goto(`${base}/${SLUG}?to=Grup%20Alumni%20SMA&g=${grp!.slug}`, {
      waitUntil: "networkidle0",
    });
    await pub.click('[aria-label="Buka undangan"]').catch(() => undefined);
    await sleep(1500);
    const groupPrefill = await pub
      .$eval("#li-name", (e) => (e as HTMLInputElement).value)
      .catch(() => "x");
    check(groupPrefill === "", `link grup: nama tidak diisikan otomatis ("${groupPrefill}")`);
    await guestbook(
      { name: "Rina", attendance: "HADIR", pax: 1, guest: grp!.slug },
      "203.0.113.72",
    );
    await guestbook({ name: "Doni", attendance: "TIDAK_HADIR", guest: grp!.slug }, "203.0.113.73");
    await guestbook(
      { name: "rina", attendance: "HADIR", pax: 3, guest: grp!.slug },
      "203.0.113.74",
    );
    const members = await db.guest.findMany({
      where: { parentId: grp!.id },
      orderBy: { name: "asc" },
    });
    check(members.length === 2, `2 anggota grup (Rina ganda digabung) (${members.length})`);
    check(
      members.find((m) => m.name === "Rina")?.pax === 3 && members.every((m) => m.selfAdded),
      "anggota diperbarui & ditandai lewat grup",
    );
    check(
      (await db.guest.findUniqueOrThrow({ where: { id: grp!.id } })).attendance === null,
      "undangan grup sendiri tidak berubah",
    );
    await guestbook(
      { name: "Tanpa Link", message: "Selamat ya", guest: "kunci-palsu" },
      "203.0.113.75",
    );
    check(
      (await db.guest.count({ where: { invitationId: inv.id, name: "Tanpa Link" } })) === 0,
      "kunci tidak dikenal → tidak membuat tamu",
    );

    console.log("5. Kehadiran manual, saringan, menu");
    await pub.close();
    await page.bringToFront();
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForSelector("[data-testid=guest-row]");
    const t5 = await text(page);
    check(t5.includes("Mengisi lewat Grup Alumni SMA"), "anggota tampil lewat grup");
    check(t5.includes("2 anggota mengisi · 1 hadir (3 orang)"), "rekap anggota di baris grup");
    await page.click(`[aria-label="Lainnya untuk Pak Harun"]`);
    await page.waitForSelector("[role=menuitem]");
    await clickText(page, "[role=menuitem]", "Tandai hadir");
    // tunggu tersimpan (server dev kadang lambat) — bukan jeda tetap
    let paperAtt: string | null = null;
    for (let i = 0; i < 30 && paperAtt !== "HADIR"; i++) {
      await sleep(500);
      paperAtt = (await db.guest.findUniqueOrThrow({ where: { id: paper!.id } })).attendance;
    }
    check(paperAtt === "HADIR", "undangan cetak ditandai hadir manual");
    // daftar dimuat ulang setelah tersimpan
    await page.waitForFunction(
      `[...document.querySelectorAll("[data-testid=guest-row]")].some((r) => r.textContent.includes("Pak Harun") && r.textContent.includes("Hadir"))`,
      { timeout: 15000 },
    );
    await pickSelect(page, "Kehadiran", "Belum konfirmasi");
    const names = await page.$$eval("[data-testid=guest-row]", (rs) =>
      rs.map((r) => r.querySelector("span.truncate")?.textContent ?? ""),
    );
    check(
      names.length === 1 && names[0] === "Budi Baru",
      `saringan 'Belum konfirmasi' → hanya Budi Baru (${names.join(", ")})`,
    );
    await pickSelect(page, "Kehadiran", "Semua kehadiran");
    // menu: salin link personal berisi &g=
    await page.click(`[aria-label="Lainnya untuk Budi Lama"]`);
    await page.waitForSelector("[role=menuitem]");
    const items = await page.$$eval("[role=menuitem]", (els) =>
      els.map((e) => e.textContent ?? ""),
    );
    check(
      items.some((i) => i.includes("Discord")) && items.some((i) => i.includes("Instagram")),
      "menu Lainnya: Discord & Instagram",
    );
    await page.keyboard.press("Escape");
    const csvLink = await page.evaluate(() => {
      const wa = [...document.querySelectorAll("[data-testid=guest-row] a")].find((a) =>
        (a as HTMLAnchorElement).href.includes("6281211112222"),
      ) as HTMLAnchorElement | undefined;
      return wa ? decodeURIComponent(new URL(wa.href).searchParams.get("text") ?? "") : "";
    });
    check(csvLink.includes(`?to=Budi`) && csvLink.includes(`&g=`), "pesan WA berisi link ?to=…&g=");
    check(!!(await page.$('[aria-label="Baris per halaman"]')), "pilihan baris per halaman");
    const searchW = await page.$eval('input[placeholder^="Cari nama"]', (e) => e.clientWidth);
    check(searchW > 400, `kolom cari tidak terhimpit (${searchW}px)`);

    console.log("8. Ubah tamu & grup");
    const openEdit = async (who: string) => {
      // menu Radix kadang belum terbuka bila daftar baru saja dimuat ulang → ulangi
      // menu tamu sebelumnya harus benar-benar tertutup dulu (animasi tutup)
      await page.waitForFunction(`!document.querySelector("[role=menu]")`, { timeout: 8000 });
      for (let i = 0; i < 4; i++) {
        const sel = `[aria-label="Lainnya untuk ${who}"]`;
        const btn = await page.$(sel);
        await btn?.scrollIntoView();
        await btn?.click();
        // pastikan yang terbuka menu milik tamu ini
        const ok = await page
          .waitForFunction(
            `document.querySelector(${JSON.stringify(sel)})?.getAttribute("aria-expanded") === "true" && !!document.querySelector("[role=menuitem]")`,
            { timeout: 3000 },
          )
          .then(() => true)
          .catch(() => false);
        if (ok) break;
        await page.keyboard.press("Escape");
        await sleep(500);
      }
      await clickText(page, "[role=menuitem]", "Ubah");
      await sleep(800);
      await page.waitForSelector("#eg-name", { timeout: 8000 });
    };
    const budiBaru = await db.guest.findFirstOrThrow({
      where: { invitationId: inv.id, name: "Budi Baru" },
    });
    await openEdit("Budi Baru");
    await page.click("#eg-name", { count: 3 });
    await page.type("#eg-name", "Bapak Budi & Keluarga");
    await page.click("#eg-phone", { count: 3 });
    await page.type("#eg-phone", "0857 9999 1111");
    // di dalam dialog: klik mouse sungguhan (bukan element.click sintetis)
    await page.click('[aria-label="Jenis tamu"]');
    await page.waitForSelector("[role=option]", { timeout: 5000 });
    for (const o of await page.$$("[role=option]"))
      if ((await o.evaluate((e) => e.textContent ?? "")).includes("Undangan cetak")) {
        await o.click();
        break;
      }
    await page.waitForFunction(
      `document.querySelector('[aria-label="Jenis tamu"]')?.textContent.includes("Undangan cetak") && !document.querySelector("[role=listbox]")`,
      { timeout: 8000 },
    );
    await clickText(page, "[role=dialog] button", "Simpan");
    await page.waitForFunction(`!document.querySelector("[role=dialog]")`, { timeout: 15000 });
    let edited = budiBaru;
    for (let i = 0; i < 30 && edited.name !== "Bapak Budi & Keluarga"; i++) {
      await sleep(500);
      edited = await db.guest.findUniqueOrThrow({ where: { id: budiBaru.id } });
    }
    check(
      edited.name === "Bapak Budi & Keluarga" &&
        edited.phone === "6285799991111" &&
        edited.kind === "PAPER",
      "ubah nama, nomor & jenis tamu tersimpan",
    );
    check(edited.slug === budiBaru.slug, "kunci link tidak berubah (link lama tetap berlaku)");
    // nomor ganda saat mengubah
    await sleep(800);
    await openEdit("Budi Lama");
    await page.click("#eg-phone", { count: 3 });
    await page.type("#eg-phone", "0857 9999 1111");
    await sleep(300);
    check(!!(await page.$('[data-testid="edit-dup-warning"]')), "ubah: peringatan nomor ganda");
    await page.keyboard.press("Escape");
    await page.waitForFunction(`!document.querySelector("[role=dialog]")`, { timeout: 8000 });
    await sleep(500);
    // ubah grup: tanpa kolom nomor & jenis
    await openEdit("Grup Alumni SMA");
    check(!(await page.$("#eg-phone")), "ubah grup: tanpa kolom nomor");
    check(!(await page.$('[aria-label="Jenis tamu"]')), "ubah grup: jenis tidak bisa diganti");
    await page.click("#eg-name", { count: 3 });
    await page.type("#eg-name", "Alumni SMA 1 Bogor");
    await clickText(page, "[role=dialog] button", "Simpan");
    let g2 = grp!;
    for (let i = 0; i < 30 && g2.name !== "Alumni SMA 1 Bogor"; i++) {
      await sleep(500);
      g2 = await db.guest.findUniqueOrThrow({ where: { id: grp!.id } });
    }
    check(g2.name === "Alumni SMA 1 Bogor" && g2.kind === "GROUP", "nama grup diubah, tetap grup");
    await sleep(800);

    console.log("7. Atur pesan");
    check(
      !(await text(page)).includes("Ubah template"),
      "kartu 'Pesan undangan' lama sudah tidak ada",
    );
    await page.click('[data-testid="atur-pesan"]');
    await page.waitForSelector('[data-testid="wa-bubble"]', { timeout: 10000 });
    const bubble = await page.$eval('[data-testid="wa-bubble"]', (e) => e.textContent ?? "");
    check(
      /Pak Harun|Budi (Baru|Lama)/.test(bubble),
      `pratinjau memakai nama tamu sungguhan (${bubble.slice(0, 60)}…)`,
    );
    check(!!(await page.$('[data-testid="wa-bubble"] strong')), "pratinjau: *tebal* tampil tebal");
    // sisip di posisi kursor (awal teks)
    await page.click('[aria-label="Isi pesan undangan"]');
    await page.evaluate(() => {
      const t = document.querySelector('[aria-label="Isi pesan undangan"]') as HTMLTextAreaElement;
      t.setSelectionRange(0, 0);
    });
    await clickText(page, "[role=dialog] button", "Tanggal acara");
    await sleep(300);
    const val = await page.$eval(
      '[aria-label="Isi pesan undangan"]',
      (e) => (e as HTMLTextAreaElement).value,
    );
    check(val.startsWith("{tanggal}"), "tombol sisip menyisipkan di posisi kursor");
    await page.waitForFunction(
      `document.querySelector('[data-testid="template-status"]')?.textContent.includes("Tersimpan")`,
      { timeout: 8000 },
    );
    const saved = await db.invitation.findUniqueOrThrow({ where: { id: inv.id } });
    check(!!saved.shareTemplate?.startsWith("{tanggal}"), "template tersimpan otomatis");
    const dlg = await page.$eval("[role=dialog]", (e) => e.textContent ?? "");
    check(
      dlg.includes("Link umum") && dlg.includes("Kirim lewat WhatsApp"),
      "link umum ada di panel",
    );
    if (shots) await page.screenshot({ path: `${shots}/atur-pesan.png` as `${string}.png` });
    await clickText(page, "[role=dialog] button", "Kembalikan pesan bawaan");
    await sleep(1500);
    await page.keyboard.press("Escape");
    await sleep(500);

    console.log("9. Pratinjau saat dibagikan");
    await page.evaluate("window.scrollTo(0, 0)");
    await page.click('[data-testid="share-preview"]');
    await page.waitForSelector("[role=dialog] img", { timeout: 10000 });
    await page.waitForFunction(
      `[...document.querySelectorAll("[role=dialog] img")].some((i) => i.complete && i.naturalWidth >= 1200)`,
      { timeout: 30000 },
    );
    check(true, "gambar pratinjau asli (1200 px) termuat");
    const tabNames = await page.$$eval("[role=dialog] [role=tab]", (t) =>
      t.map((x) => x.textContent),
    );
    check(
      ["WhatsApp", "WhatsApp (kecil)", "Telegram", "Facebook", "Instagram"].every((n) =>
        tabNames.includes(n),
      ),
      `5 platform (${tabNames.join(", ")})`,
    );
    const dlgText = await page.$eval("[role=dialog]", (e) => e.textContent ?? "");
    check(
      dlgText.includes("Kepada Budi") || dlgText.includes("Budi"),
      "deskripsi memakai contoh nama tamu",
    );
    if (shots) await page.screenshot({ path: `${shots}/pratinjau-wa.png` as `${string}.png` });
    for (const t of await page.$$("[role=dialog] [role=tab]"))
      if ((await t.evaluate((e) => e.textContent)) === "WhatsApp (kecil)") await t.click();
    await sleep(600);
    if (shots)
      await page.screenshot({ path: `${shots}/pratinjau-wa-kecil.png` as `${string}.png` });

    console.log("10. Atur pratinjau");
    check(!!(await page.$('[data-testid="share-settings"]')), "panel Atur pratinjau ada");
    const v0 = await page.$eval("[role=dialog] img", (i) => (i as HTMLImageElement).src);
    await page.type("#sp-title", "Pernikahan Nadia & Fajar — Bogor");
    await page.type("#sp-desc", "Hai ");
    await clickText(page, "[role=dialog] button", "Nama tamu");
    await page.type("#sp-desc", ", kami menunggu kehadiranmu!");
    await page.waitForFunction(
      `document.querySelector('[data-testid="share-status"]')?.textContent.includes("Tersimpan")`,
      { timeout: 15000 },
    );
    await sleep(1200);
    const spSaved = (
      (await db.invitation.findUniqueOrThrow({ where: { id: inv.id } })).data as {
        sharePreview?: { title?: string; description?: string; image?: string };
      }
    ).sharePreview;
    check(spSaved?.title === "Pernikahan Nadia & Fajar — Bogor", "judul pratinjau tersimpan");
    check(
      spSaved?.description === "Hai {nama_tamu}, kami menunggu kehadiranmu!",
      `deskripsi + sisipan nama tamu tersimpan (${spSaved?.description})`,
    );
    const dlg2 = await page.$eval("[role=dialog]", (e) => e.textContent ?? "");
    check(
      dlg2.includes("Hai Budi, kami menunggu kehadiranmu!"),
      "pratinjau memakai deskripsi baru dengan nama tamu contoh",
    );
    const v1 = await page.$eval("[role=dialog] img", (i) => (i as HTMLImageElement).src);
    check(v1 !== v0, "versi gambar pratinjau berganti setelah disimpan");
    // halaman publik memakai judul & deskripsi baru (og meta)
    const html = await (await fetch(`${base}/${SLUG}?to=Siti`)).text();
    check(
      html.includes('og:title" content="Pernikahan Nadia &amp; Fajar — Bogor"') &&
        html.includes("Hai Siti, kami menunggu kehadiranmu!"),
      "meta og halaman undangan memakai pengaturan baru",
    );
    // foto khusus: unggah → potong → tersimpan
    for (const l of await page.$$('[role=dialog] input[type=radio][value="custom"]'))
      await l.click();
    await page.waitForSelector('[data-testid="share-settings"] input[type=file]', {
      timeout: 8000,
    });
    const fileIn = await page.$('[data-testid="share-settings"] input[type=file]');
    await fileIn!.uploadFile("public/placeholders/photos/wedding-cover.webp");
    await page.waitForFunction(
      `[...document.querySelectorAll("button")].some((b) => b.textContent.includes("Simpan potongan"))`,
      { timeout: 20000 },
    );
    await clickText(page, "button", "Simpan potongan");
    let spPhoto: { image?: string; photo?: { url?: string } } | undefined;
    for (let i = 0; i < 60 && !spPhoto?.photo?.url; i++) {
      await sleep(500);
      spPhoto = (
        (await db.invitation.findUniqueOrThrow({ where: { id: inv.id } })).data as {
          sharePreview?: typeof spPhoto;
        }
      ).sharePreview;
    }
    check(
      spPhoto?.image === "custom" && !!spPhoto.photo?.url?.includes("/m/"),
      "foto khusus terunggah & tersimpan",
    );
    const ogCustom = await fetch(`${base}/${SLUG}/og?v=foto`);
    const ogBytes = ogCustom.ok ? (await ogCustom.arrayBuffer()).byteLength : 0;
    // versi teks ±23 KB; versi foto (latar foto buram + oval) jauh lebih besar
    check(ogBytes > 28_000, `gambar pratinjau memakai foto khusus (${ogBytes} byte)`);

    // tanpa foto → gambar tetap tersedia
    for (const l of await page.$$('[role=dialog] input[type=radio][value="none"]')) await l.click();
    await page.waitForFunction(
      `document.querySelector('[data-testid="share-status"]')?.textContent.includes("Tersimpan")`,
      { timeout: 15000 },
    );
    await sleep(1000);
    const spNone = (
      (await db.invitation.findUniqueOrThrow({ where: { id: inv.id } })).data as {
        sharePreview?: { image?: string };
      }
    ).sharePreview;
    check(spNone?.image === "none", "pilihan 'Tanpa foto' tersimpan");
    const ogRes = await fetch(`${base}/${SLUG}/og?v=uji`);
    check(
      ogRes.ok && (ogRes.headers.get("content-type") ?? "").includes("image/jpeg"),
      "gambar pratinjau tetap tersedia",
    );
    await clickText(page, "[role=dialog] button", "Kembalikan bawaan");
    await page.waitForFunction(
      `document.querySelector('[data-testid="share-status"]')?.textContent.includes("Tersimpan")`,
      { timeout: 15000 },
    );
    await sleep(1000);
    check(
      !(
        (await db.invitation.findUniqueOrThrow({ where: { id: inv.id } })).data as {
          sharePreview?: unknown;
        }
      ).sharePreview,
      "Kembalikan bawaan → pengaturan dihapus (otomatis lagi)",
    );
    if (shots) await page.screenshot({ path: `${shots}/atur-pratinjau.png` as `${string}.png` });
    await page.keyboard.press("Escape");
    await page.waitForFunction(`!document.querySelector("[role=dialog]")`, { timeout: 8000 });

    console.log("6. Pindah tab tidak melompat ke atas");
    await page.evaluate("window.scrollTo(0, 700)");
    await sleep(400);
    const y0 = (await page.evaluate("window.scrollY")) as number;
    for (const t of await page.$$("[role=tab]"))
      if ((await t.evaluate((e) => e.textContent ?? "")).includes("Ucapan")) await t.click();
    await sleep(2500);
    const y1 = (await page.evaluate("window.scrollY")) as number;
    check(Math.abs(y1 - y0) < 40, `posisi layar tetap saat pindah ke Ucapan (${y0} → ${y1})`);
    check(!!(await page.$('[aria-label="Rekap kehadiran"]')), "isi Ucapan & RSVP tampil");
    for (const t of await page.$$("[role=tab]"))
      if ((await t.evaluate((e) => e.textContent ?? "")).includes("Tamu")) await t.click();
    await sleep(1500);
    const y2 = (await page.evaluate("window.scrollY")) as number;
    check(Math.abs(y2 - y0) < 40, `kembali ke Tamu: posisi tetap (${y2})`);
    check(
      (await page.$$("[data-testid=guest-row]")).length > 0,
      "daftar tamu langsung tampil (tidak dimuat ulang dari nol)",
    );

    console.log("11. Hapus tamu (modal konfirmasi)");
    const harun = await db.guest.findFirstOrThrow({
      where: { invitationId: inv.id, name: "Pak Harun" },
    });
    const openDelete = async () => {
      await page.waitForFunction('!document.querySelector("[role=menu]")', { timeout: 8000 });
      const sel = '[aria-label="Lainnya untuk Pak Harun"]';
      for (let i = 0; i < 4; i++) {
        const btn = await page.$(sel);
        await btn?.scrollIntoView();
        await btn?.click();
        const ok = await page
          .waitForFunction(
            `document.querySelector(${JSON.stringify(sel)})?.getAttribute("aria-expanded") === "true"`,
            { timeout: 3000 },
          )
          .then(() => true)
          .catch(() => false);
        if (ok) break;
        await page.keyboard.press("Escape");
        await sleep(500);
      }
      await clickText(page, "[role=menuitem]", "Hapus tamu");
      await page.waitForSelector('[data-testid="confirm-dialog"]', { timeout: 8000 });
    };
    await openDelete();
    const cdText = await page.$eval('[data-testid="confirm-dialog"]', (e) => e.textContent ?? "");
    check(
      cdText.includes('Hapus tamu "Pak Harun"?'),
      "modal konfirmasi hapus muncul (bukan confirm browser)",
    );
    await clickText(page, '[data-testid="confirm-dialog"] button', "Batal");
    await page.waitForFunction("!document.querySelector('[data-testid=\"confirm-dialog\"]')", {
      timeout: 8000,
    });
    await sleep(800);
    check(
      !!(await db.guest.findUnique({ where: { id: harun.id } })),
      "Batal → tamu tidak terhapus",
    );
    await openDelete();
    await clickText(page, '[data-testid="confirm-dialog"] button', "Hapus");
    let gone = false;
    for (let i = 0; i < 30 && !gone; i++) {
      await sleep(500);
      gone = !(await db.guest.findUnique({ where: { id: harun.id } }));
    }
    check(gone, "Hapus → tamu terhapus");
    await page.waitForFunction(
      `![...document.querySelectorAll("[data-testid=guest-row]")].some((r) => r.textContent.includes("Pak Harun"))`,
      { timeout: 10000 },
    );
    check(true, "baris tamu hilang dari daftar");

    // HP: tanpa gulir menyamping
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await sleep(600);
    check(
      !(await page.evaluate("document.documentElement.scrollWidth > innerWidth")),
      "HP: tanpa gulir horizontal",
    );
    if (shots)
      await page.screenshot({ path: `${shots}/tamu-hp.png` as `${string}.png`, fullPage: true });
  } finally {
    await browser.close();
    await db.invitation.deleteMany({ where: { slug: SLUG } });
    await db.$disconnect();
  }
  console.log(failed ? `\n✗ ${failed} cek gagal` : "\n✓ semua cek lolos");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
