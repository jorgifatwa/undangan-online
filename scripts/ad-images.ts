/**
 * Gambar konten media sosial (Instagram post 4:5 & story 9:16) dari TEMA ASLI.
 * Harga sengaja TIDAK dicantumkan.
 *
 *   pnpm dev            (atau pnpm start)
 *   pnpm ad:images [base-url] [--theme=lili] [--fresh]
 *
 * Hasil (tidak masuk git):
 *   .reference/konten/tema/{tema}/post-1.jpg   1080×1350  tiga HP + nama tema
 *   .reference/konten/tema/{tema}/post-2.jpg   1080×1350  isi undangan (slide ke-2)
 *   .reference/konten/tema/{tema}/story.jpg    1080×1920
 *   .reference/konten/aplikasi/{topik}-post.jpg & -story.jpg
 *
 * Tangkapan layar tema disimpan di .cache/ad-images (dipakai ulang; --fresh = ambil ulang).
 * Teks & warna per tema diatur di THEMES, topik aplikasi di bagian "Seluruh aplikasi".
 */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import type { Browser, Page } from "puppeteer-core";

import { launchBrowser } from "./lib/browser";

type Pal = { bg: string; ink: string; accent: string; onAccent: string; light?: boolean };
type Theme = Pal & { name: string; kind: string; tagline: string; profil: string };

const lg = (a: string, b: string) => `linear-gradient(160deg, ${a} 0%, ${b} 100%)`;
const rg = (a: string, b: string, c: string) =>
  `radial-gradient(ellipse at 50% 38%, ${a} 0%, ${b} 45%, ${c} 100%)`;
const WED = "Tema pernikahan";

const THEMES: Record<string, Theme> = {
  "tirai-beludru": {
    name: "Tirai Beludru",
    kind: WED,
    tagline: "Panggung teater: tirai zamrud tersibak, amplop bersegel lilin terbuka.",
    profil: "Mempelai",
    bg: rg("#2f6347", "#123524", "#05130c"),
    ink: "#faf3ed",
    accent: "#e3c58d",
    onAccent: "#0c2217",
  },
  "nampan-sangjit": {
    name: "Nampan Sangjit",
    kind: WED,
    tagline: "Tionghoa-Peranakan: tamu menitik mata barongsai, nampan seserahan terbuka.",
    profil: "Mempelai",
    bg: lg("#a5152a", "#2a0f12"),
    ink: "#fff4e6",
    accent: "#ecd09a",
    onAccent: "#3a0d12",
  },
  "renda-rimba": {
    name: "Renda Rimba",
    kind: WED,
    tagline: "Hutan tropis & renda putih: pintu daun terbuka menyambut tamu.",
    profil: "Mempelai",
    bg: rg("#3e6340", "#1d3a22", "#05170a"),
    ink: "#f6efe4",
    accent: "#dfe8c4",
    onAccent: "#10260f",
  },
  "kayon-jawi": {
    name: "Kayon Jawi",
    kind: WED,
    tagline: "Kraton Jawa: gebyok berukir, wayang & gunungan, nama beraksara Jawa.",
    profil: "Mempelai",
    bg: lg("#5a222a", "#1a0b0d"),
    ink: "#fdf8ee",
    accent: "#e0bd78",
    onAccent: "#2b1013",
  },
  "suntiang-gadang": {
    name: "Suntiang Gadang",
    kind: WED,
    tagline: "Adat Minangkabau: kabut tersibak ke rumah gadang, songket & suntiang.",
    profil: "Mempelai",
    bg: lg("#9e1b22", "#1e1612"),
    ink: "#fff6e6",
    accent: "#f1d98a",
    onAccent: "#33100f",
  },
  lili: {
    name: "Lili",
    kind: WED,
    tagline: "Surat cinta sage & pink: amplop berenda bersegel mawar.",
    profil: "Mempelai",
    bg: lg("#878d6c", "#4f5639"),
    ink: "#fdf6f1",
    accent: "#f6d5dc",
    onAccent: "#3d4329",
  },
  "surat-marun": {
    name: "Surat Marun",
    kind: WED,
    tagline: "Marun & hijau botol: kartu linen, renda oval, dan polaroid.",
    profil: "Mempelai",
    bg: lg("#5e2328", "#2a0d10"),
    ink: "#f1ece6",
    accent: "#dcc097",
    onAccent: "#2f1013",
  },
  "klise-hitam": {
    name: "Klise Hitam",
    kind: WED,
    tagline: "Editorial hitam-putih bergaya film: strip photobox & kartu berpenjepit.",
    profil: "Mempelai",
    bg: lg("#242424", "#000000"),
    ink: "#efede4",
    accent: "#efede4",
    onAccent: "#111111",
  },
  "kliping-merah": {
    name: "Kliping Merah",
    kind: WED,
    tagline: "Scrapbook merah: polaroid sobek, selotip, dan foto hitam-putih.",
    profil: "Mempelai",
    bg: lg("#a8140e", "#6a0905"),
    ink: "#f6efe2",
    accent: "#f6efe2",
    onAccent: "#7a0b07",
  },
  "pita-krayon": {
    name: "Pita Krayon",
    kind: "Tema ulang tahun",
    tagline: "Scrapbook ala Gen Z: coretan krayon, pita merah, dan strip foto.",
    profil: "Yang berulang tahun",
    bg: lg("#f8f5f3", "#e9d5cf"),
    ink: "#2c1a17",
    accent: "#9e0e00",
    onAccent: "#fff6f0",
    light: true,
  },
};

const CREAM: Pal = {
  bg: "radial-gradient(ellipse at 50% 30%, #fffaf1 0%, #f6ecdc 100%)",
  ink: "#33221d",
  accent: "#7a1f2b",
  onAccent: "#fff8ee",
  light: true,
};
const MAROON: Pal = {
  bg: "radial-gradient(ellipse at 50% 35%, #7c2230 0%, #4a111b 55%, #26080d 100%)",
  ink: "#fff6ea",
  accent: "#e9c98f",
  onAccent: "#3a0d15",
};

const args = process.argv.slice(2);
const arg = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const only = arg("theme");
const fresh = args.includes("--fresh");
const brand = process.env.NEXT_PUBLIC_BRAND_NAME || "undanganonline.id";
const guest = "Bapak Hendra & Keluarga";

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".reference/konten");
const TMP = path.join(ROOT, ".cache/ad-images");
const FONTS = pathToFileURL(path.join(ROOT, "src/themes/_fonts")).href;
const W = 1080;
const POST = 1350;
const STORY = 1920;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const exists = (f: string) =>
  fs.access(f).then(
    () => true,
    () => false,
  );

/* ---------- 1. Tangkapan layar tema ---------- */

const SECTIONS = ["profil", "acara", "galeri"] as const;
const shot = (id: string, name: string) => path.join(TMP, "shots", id, `${name}.png`);

/** Buka halaman tanpa menunggu jaringan diam (ada tema yang terus memuat), lalu tunggu gambar. */
async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: "load", timeout: 120000 });
  await page
    .waitForFunction(() => [...document.images].every((i) => i.complete), { timeout: 15000 })
    .catch(() => {});
}

async function capture(browser: Browser, id: string) {
  await fs.mkdir(path.dirname(shot(id, "x")), { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const q = `bare=1&to=${encodeURIComponent(guest)}`;
  const save = (name: string) => page.screenshot({ path: shot(id, name) as `${string}.png` });

  if (fresh || !(await exists(shot(id, "cover")))) {
    await open(page, `${base}/preview/${id}?${q}`);
    await page.waitForSelector("[data-inv-ready]", { timeout: 60000 });
    await sleep(3000);
    await save("cover");
  }
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  if (fresh || !(await exists(shot(id, "open")))) {
    await open(page, `${base}/preview/${id}?${q}&open=1`);
    await page.waitForSelector("[data-inv-ready]", { timeout: 60000 });
    await sleep(3000);
    await save("open");
  }
  for (const s of SECTIONS) {
    if (!fresh && (await exists(shot(id, s)))) continue;
    await open(page, `${base}/preview/${id}?${q}&open=1&focus=${s}`);
    await page.waitForFunction((x) => !!document.getElementById(`inv-${x}`), { timeout: 30000 }, s);
    await sleep(2200);
    await page.evaluate((x) => {
      const el = document.getElementById(`inv-${x}`)!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
    }, s);
    await sleep(1400);
    await save(s);
  }
  await page.close();
}

/** Halaman panitia Buku Tamu Digital (demo, data contoh). */
async function captureCheckin(browser: Browser) {
  const file = shot("_app", "checkin");
  if (!fresh && (await exists(file))) return;
  await fs.mkdir(path.dirname(file), { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await open(page, `${base}/checkin/demo?tema=tirai-beludru`);
  await sleep(2500);
  await page.screenshot({ path: file as `${string}.png` });
  await page.close();
}

/* ---------- 2. Kerangka gambar ---------- */

const img = (id: string, name: string) => pathToFileURL(shot(id, name)).href;

/** HP pada posisi mutlak. */
const phone = (src: string, w: number, left: number, top: number, rot = 0, z = 1) =>
  `<div class="ph" style="--w:${w}px;left:${left}px;top:${top}px;z-index:${z};transform:rotate(${rot}deg)"><img src="${src}"></div>`;

const doc = (p: Pal, h: number, body: string) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:400 600;src:url(${FONTS}/site-fraunces-400-600.woff2)}
@font-face{font-family:J;font-weight:300 700;src:url(${FONTS}/site-jakarta-300-700.woff2)}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${h}px;position:relative;overflow:hidden;background:${p.bg};color:${p.ink};font-family:J,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body::before{content:"";position:absolute;inset:0;opacity:${p.light ? 0.5 : 0.07};background-image:radial-gradient(${p.light ? "rgb(120 80 50/.16)" : "#fff"} 1.6px,transparent 1.8px);background-size:34px 34px}
body::after{content:"";position:absolute;inset:26px;border:1.5px solid ${p.accent};opacity:.32;border-radius:34px;pointer-events:none}
.abs{position:absolute}
.c{position:absolute;left:0;width:${W}px;text-align:center;padding:0 80px}
.brand{font:700 26px/1 J;letter-spacing:.05em;color:${p.accent}}
.eye{font:700 24px/1 J;letter-spacing:.2em;text-transform:uppercase;color:${p.accent}}
h1{font:600 100px/1.02 F;letter-spacing:-.015em;text-wrap:balance}
h1 em{font-style:normal;color:${p.accent}}
.sub{font:400 33px/1.38 J;opacity:.88;text-wrap:balance}
.pill{display:inline-block;font:700 31px/1 J;color:${p.onAccent};background:${p.accent};border-radius:99px;padding:27px 52px;box-shadow:0 18px 40px -14px rgb(0 0 0/.55)}
.chip{display:inline-block;font:600 25px/1 J;border:1.5px solid ${p.accent};color:${p.ink};border-radius:99px;padding:15px 26px;margin:0 5px 12px}
.lab{position:absolute;text-align:center;font:600 25px/1.2 J}
.ph{position:absolute;width:var(--w);height:calc(var(--w)*844/390 + var(--w)*.056);padding:calc(var(--w)*.028);border-radius:calc(var(--w)*.13);background:#0b0b0b;box-shadow:0 50px 90px -34px rgb(0 0 0/${p.light ? 0.5 : 0.8}),0 12px 28px -12px rgb(0 0 0/.45),inset 0 0 0 2px rgb(255 255 255/.14)}
.ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:calc(var(--w)*.105)}
.row{display:flex;gap:26px;align-items:flex-start}
.list{display:flex;flex-direction:column;gap:46px}
.tick{flex:none;width:48px;height:48px;border-radius:50%;background:${p.accent};color:${p.onAccent};font:700 27px/48px J;text-align:center}
.card{position:absolute;left:70px;width:940px;border-radius:30px;padding:36px 44px;display:flex;gap:36px;align-items:center;background:${p.light ? "rgb(255 255 255/.72)" : "rgb(255 255 255/.07)"};border:1.5px solid ${p.light ? "rgb(122 31 43/.18)" : "rgb(255 255 255/.16)"}}
.num{flex:none;width:112px;font:600 118px/1 F;color:${p.accent};text-align:center}
.card b{display:block;font:600 46px/1.1 F}
.card span{display:block;margin-top:12px;font:400 29px/1.38 J;opacity:.88}
</style>${body}`;

const head = (kind?: string) =>
  `<div class="abs brand" style="left:70px;top:72px">${esc(brand)}</div>${kind ? `<div class="abs eye" style="right:70px;top:74px;font-size:21px">${esc(kind)}</div>` : ""}`;

/** Story = susunan post di tengah (zona aman Instagram) + ajakan di bawah. */
const asStory = (post: string, cta: string) =>
  `<div class="abs" style="left:0;top:210px;width:${W}px;height:${POST}px">${post}</div>
   <div class="c" style="top:1600px"><span class="pill">${esc(cta)}</span></div>`;

/* ---------- 3. Gambar per tema ---------- */

function themePost1(id: string, t: Theme) {
  return `${head(t.kind)}
  <div class="c" style="top:158px"><h1 style="font-size:${t.name.length > 13 ? 104 : 122}px">${esc(t.name)}</h1>
  <p class="sub" style="margin-top:22px">${esc(t.tagline)}</p></div>
  ${phone(img(id, "profil"), 300, 62, 610, -7)}
  ${phone(img(id, "acara"), 300, 718, 610, 7)}
  ${phone(img(id, "cover"), 384, 348, 470, 0, 2)}`;
}

function themePost2(id: string, t: Theme) {
  const labels = [t.profil, "Acara & lokasi", "Galeri foto"];
  const chips = [
    "RSVP",
    "Ucapan & doa",
    "Amplop digital",
    "Musik",
    "Hitung mundur",
    "Link tiap tamu",
  ];
  return `${head(t.name)}
  <div class="c" style="top:150px"><h1 style="font-size:84px">Geser, dan <em>semua</em> ada di dalamnya</h1></div>
  ${SECTIONS.map((s, i) => phone(img(id, s), 296, 62 + i * 330, 392)).join("")}
  ${labels.map((l, i) => `<div class="lab" style="left:${62 + i * 330}px;width:296px;top:1070px">${esc(l)}</div>`).join("")}
  <div class="c" style="top:1140px;padding:0 60px">${chips.map((c) => `<span class="chip">${c}</span>`).join("")}</div>`;
}

function themeStory(id: string, t: Theme) {
  return `<div class="c" style="top:262px"><div class="eye">${esc(t.kind)}</div>
  <h1 style="margin-top:22px;font-size:${t.name.length > 13 ? 108 : 128}px">${esc(t.name)}</h1>
  <p class="sub" style="margin-top:20px;font-size:35px">${esc(t.tagline)}</p></div>
  ${phone(img(id, "open"), 372, 590, 742, 7)}
  ${phone(img(id, "cover"), 430, 190, 640, -3, 2)}
  <div class="c" style="top:1632px"><span class="pill">Coba gratis pakai nama Anda</span></div>
  <div class="c brand" style="top:1764px">${esc(brand)}</div>`;
}

/* ---------- 4. Seluruh aplikasi ---------- */

const ids = Object.keys(THEMES);

const APP: { name: string; pal: Pal; cta: string; post: () => string }[] = [
  {
    name: "01-perkenalan",
    pal: MAROON,
    cta: "Lihat semua tema",
    post: () => `${head("Undangan digital")}
    <div class="c" style="top:160px"><h1 style="font-size:92px">Undangan yang <em>hidup</em> di tangan tamu</h1>
    <p class="sub" style="margin-top:24px">Dibuka, digeser, dibalas — pernikahan &amp; ulang tahun.</p></div>
    ${phone(img("tirai-beludru", "cover"), 300, 62, 640, -7)}
    ${phone(img("renda-rimba", "cover"), 300, 718, 640, 7)}
    ${phone(img("nampan-sangjit", "cover"), 372, 354, 510, 0, 2)}`,
  },
  {
    name: "02-katalog-tema",
    pal: CREAM,
    cta: "Coba semua tema, gratis",
    post: () => `${head("Katalog tema")}
    <div class="c" style="top:150px"><h1 style="font-size:88px"><em>${ids.length} tema</em>, tiap satu punya cerita</h1></div>
    ${ids
      .map((id, i) => {
        const x = 64 + (i % 5) * 195;
        const y = 400 + Math.floor(i / 5) * 448;
        return `${phone(img(id, "cover"), 172, x, y)}<div class="lab" style="left:${x - 10}px;width:192px;top:${y + 392}px;font-size:22px">${esc(THEMES[id].name)}</div>`;
      })
      .join("")}`,
  },
  {
    name: "03-fitur",
    pal: CREAM,
    cta: "Lihat contohnya",
    post: () => {
      const items = [
        "Animasi pembuka & pilihan warna",
        "Galeri foto & musik",
        "RSVP & rekap kehadiran",
        "Ucapan & doa tampil langsung",
        "Amplop digital",
        "Link personal tiap tamu",
        "Peta lokasi & simpan ke kalender",
        "Kirim lewat WhatsApp",
      ];
      return `${head("Fitur")}
      <div class="abs" style="left:70px;top:160px;width:900px"><h1 style="font-size:86px">Satu undangan, <em>semua sudah termasuk</em></h1></div>
      <div class="abs list" style="left:70px;top:440px;width:570px">${items.map((t) => `<div class="row"><div class="tick">✓</div><div style="font:500 32px/1.3 J;padding-top:3px">${esc(t)}</div></div>`).join("")}</div>
      ${phone(img("lili", "acara"), 356, 668, 432, 4)}`;
    },
  },
  {
    name: "04-cara-pesan",
    pal: MAROON,
    cta: "Mulai dari pilih tema",
    post: () => {
      const steps: [string, string][] = [
        ["Pilih & coba tema", "Coba langsung dengan data contoh. Gratis, tanpa daftar."],
        ["Isi & bayar", "Isi nama dan acara sambil melihat pratinjau di HP. Bayar sekali."],
        ["Tayang & kirim", "Kirim lewat WhatsApp — setiap tamu disapa dengan namanya."],
      ];
      return `${head("Cara pesan")}
      <div class="c" style="top:160px"><h1 style="font-size:92px">Undanganmu jadi dalam <em>3 langkah</em></h1></div>
      ${steps.map(([b, s], i) => `<div class="card" style="top:${452 + i * 272}px;height:244px"><div class="num">${i + 1}</div><div><b>${esc(b)}</b><span>${esc(s)}</span></div></div>`).join("")}`;
    },
  },
  {
    name: "05-buku-tamu-digital",
    pal: CREAM,
    cta: "Lihat cara kerjanya",
    post: () => {
      const items = [
        "QR pribadi di undangan tiap tamu",
        "Panitia memindai dengan HP, tanpa aplikasi",
        "Mode kiosk: tamu memindai sendiri di tablet",
        "Rekap kedatangan, bisa diunduh",
      ];
      return `${head("Tambahan opsional")}
      <div class="abs" style="left:70px;top:160px;width:940px"><h1 style="font-size:96px">Buku Tamu <em>Digital</em></h1>
      <p class="sub" style="margin-top:20px;font-size:36px">Di hari H, tamu tinggal menunjukkan QR.</p></div>
      <div class="abs list" style="left:70px;top:478px;width:540px;gap:56px">${items.map((t) => `<div class="row"><div class="tick">✓</div><div style="font:500 34px/1.34 J">${esc(t)}</div></div>`).join("")}</div>
      ${phone(img("_app", "checkin"), 356, 662, 452, 4)}`;
    },
  },
  {
    name: "06-coba-gratis",
    pal: MAROON,
    cta: "Coba sekarang",
    post: () => `${head("Coba dulu")}
    <div class="c" style="top:160px"><h1 style="font-size:98px">Coba dulu pakai <em>nama Anda</em></h1>
    <p class="sub" style="margin-top:24px">Gratis. Tanpa daftar. Langsung di HP.</p></div>
    ${phone(img("kayon-jawi", "cover"), 300, 62, 640, -7)}
    ${phone(img("suntiang-gadang", "cover"), 300, 718, 640, 7)}
    ${phone(img("lili", "cover"), 372, 354, 510, 0, 2)}`,
  },
];

/* ---------- 5. Render ---------- */

async function render(browser: Browser, html: string, h: number, out: string) {
  await fs.mkdir(path.dirname(out), { recursive: true });
  const file = path.join(TMP, "page.html");
  await fs.writeFile(file, html);
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: h, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate("document.fonts.ready");
  await page.screenshot({ path: out as `${string}.jpg`, type: "jpeg", quality: 93 });
  await page.close();
  console.log(`  ${path.relative(ROOT, out)}`);
}

async function main() {
  if (only && !THEMES[only]) throw new Error(`Tema "${only}" belum ada di THEMES.`);
  await fs.mkdir(TMP, { recursive: true });
  const browser = await launchBrowser(["--allow-file-access-from-files"]);
  try {
    console.log("Mengambil tangkapan layar tema…");
    for (const id of ids) {
      await capture(browser, id);
      console.log(`  ${id}`);
    }
    await captureCheckin(browser);

    for (const id of only ? [only] : ids) {
      const t = THEMES[id];
      const dir = path.join(OUT, "tema", id);
      await render(browser, doc(t, POST, themePost1(id, t)), POST, path.join(dir, "post-1.jpg"));
      await render(browser, doc(t, POST, themePost2(id, t)), POST, path.join(dir, "post-2.jpg"));
      await render(browser, doc(t, STORY, themeStory(id, t)), STORY, path.join(dir, "story.jpg"));
    }
    if (!only) {
      for (const a of APP) {
        const dir = path.join(OUT, "aplikasi");
        await render(
          browser,
          doc(a.pal, POST, a.post()),
          POST,
          path.join(dir, `${a.name}-post.jpg`),
        );
        await render(
          browser,
          doc(a.pal, STORY, asStory(a.post(), a.cta)),
          STORY,
          path.join(dir, `${a.name}-story.jpg`),
        );
      }
    }
  } finally {
    await browser.close();
  }
  console.log("✓ Gambar konten selesai → .reference/konten/");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
