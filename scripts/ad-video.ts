/**
 * Video iklan vertikal (9:16, 1080×1920) untuk media sosial dari TEMA ASLI.
 * HP berisi rekaman pratinjau tema + teks iklan di atasnya + musik tema.
 *
 *   pnpm dev            (atau pnpm start)
 *   pnpm ad:video [base-url] [--theme=nampan-sangjit] [--to="Bapak Hendra & Keluarga"] [--no-music]
 *
 * Hasil: .reference/iklan/{tema}-9x16.mp4 (+ .jpg gambar sampul). Tidak masuk git.
 *
 * Alur: cover diam → ketuk tombol buka → animasi pembuka → gulir ke beberapa
 * bagian (tiap bagian satu teks) → kembali ke atas + ajakan pesan.
 * Teks & bagian per tema diatur di ADS di bawah.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import ffmpegStatic from "ffmpeg-static";

import { launchBrowser } from "./lib/browser";

type Ad = {
  /** Teks tombol pembuka di cover. */
  openButton: RegExp;
  /** Lama animasi pembuka sejak ketuk (ms). */
  openMs: number;
  /** Teks sebelum diketuk. */
  hook: [string, string];
  /** Teks selama animasi pembuka: [mulai ms sejak ketuk, baris kecil, baris besar]. */
  opening: [number, string, string][];
  /** Bagian yang dikunjungi: [id section, baris kecil, baris besar]. */
  stops: [string, string, string][];
  /** Teks penutup. */
  outro: [string, string];
  colors: {
    bg: string;
    bgGlow: string;
    bezel: string;
    gold: string;
    goldSoft: string;
    text: string;
    cta: string;
  };
  fonts: { head: string; body: string };
  music: string;
};

const ADS: Record<string, Ad> = {
  "nampan-sangjit": {
    openButton: /titik matanya/i,
    openMs: 9100,
    hook: ["Undangan pernikahan digital", "Barongsainya masih tidur…"],
    opening: [
      [300, "Tamu Anda yang membangunkannya", "Ketuk kuas, titik matanya"],
      [4300, "Barongsai pun bangun", "Nama Anda terbentang"],
    ],
    stops: [
      ["profil", "Nampan demi nampan", "Kedua mempelai"],
      ["acara", "Tanggal, jam & peta lokasi", "Rangkaian acara"],
      ["galeri", "Foto prewedding Anda", "Galeri"],
      ["amplop", "Rekening & salin nomor", "Angpau digital"],
      ["rsvp", "Tamu membalas langsung", "Konfirmasi kehadiran"],
    ],
    outro: ["Tema Nampan Sangjit", "Pesan undangan Anda"],
    colors: {
      bg: "#1d090b",
      bgGlow: "#5a1019",
      bezel: "#0f0405",
      gold: "#c99a4b",
      goldSoft: "#ecd09a",
      text: "#fff4e6",
      cta: "#a5152a",
    },
    fonts: { head: "marcellus-400.woff2", body: "mulish-400-800.woff2" },
    music: "public/placeholders/music/tirai-beludru.m4a",
  },
};

const run = promisify(execFile);
const args = process.argv.slice(2);
const arg = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3001";
const theme = arg("theme") ?? "nampan-sangjit";
const guest = arg("to") ?? "Bapak Hendra & Keluarga";
const brand = process.env.NEXT_PUBLIC_BRAND_NAME || "undanganonline.id";
const ffmpeg = ffmpegStatic as unknown as string;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".reference/iklan");
const TMP = path.join(ROOT, ".cache/ad-video", theme);

/** Kanvas & posisi layar HP (rasio 390×844). Atas/bawah longgar: tertutup UI Reels/TikTok. */
const W = 1080;
const H = 1920;
const SCR = { x: 250, y: 384, w: 580, h: 1256, r: 54 };
const BEZEL = 14;
const CAP = { y: 160, h: 200 };
const FPS = 30;
/** Jeda di cover sebelum diketuk, jeda setelah terbuka, lama pindah & diam tiap bagian, penutup. */
const T = { hook: 2600, afterOpen: 1300, move: 900, dwell: 1750, outro: 4200 };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

async function main() {
  const ad = ADS[theme];
  if (!ad) throw new Error(`Belum ada naskah iklan untuk tema "${theme}" (tambahkan di ADS).`);
  await fs.mkdir(OUT, { recursive: true });
  await fs.rm(TMP, { recursive: true, force: true });
  await fs.mkdir(TMP, { recursive: true });

  // audio halaman dibisukan (musik ditambahkan saat render); layar rekaman 2× (screencast memakai skala asli browser, bukan deviceScaleFactor viewport)
  const browser = await launchBrowser(["--force-device-scale-factor=2", "--mute-audio"]);

  /* ---------- 1. Rekam layar HP ---------- */
  const page = await browser.newPage();
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const url = `${base}/preview/${theme}?bare=1&to=${encodeURIComponent(guest)}`;
  console.log(`Merekam ${url}`);
  await page.goto(url, { waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForSelector("[data-inv-ready]", { timeout: 60000 });
  await page.evaluate(`
    window.__glide = (to, ms, linear) => new Promise((done) => {
      const from = window.scrollY, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        const e = linear ? k : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        window.scrollTo(0, from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    window.__top = (id) => {
      const el = document.getElementById("inv-" + id);
      return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1;
    };
  `);
  await sleep(2500); // animasi masuk cover selesai

  const raw = path.join(TMP, "raw.webm");
  const rec = await page.screencast({
    path: raw as `${string}.webm`,
    ffmpegPath: ffmpeg,
    quality: 4,
  });
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  /** Teks iklan: [mulai dtk, selesai dtk, baris kecil, baris besar]. */
  const caps: [number, number, string, string][] = [];
  const cap = (from: number, small: string, big: string) => {
    if (caps.length) caps[caps.length - 1][1] = from;
    caps.push([from, 0, small, big]);
  };

  cap(0.25, ...ad.hook);
  await sleep(T.hook);
  const clicked = await page.evaluate(
    `(() => { const b = [...document.querySelectorAll("button")].find((b) => ${ad.openButton}.test(b.textContent)); b?.click(); return !!b; })()`,
  );
  if (!clicked) throw new Error("Tombol pembuka cover tidak ditemukan.");
  const tap = now();
  for (const [ms, small, big] of ad.opening) cap(tap + ms / 1000, small, big);
  await sleep(ad.openMs + T.afterOpen);

  for (const [id, small, big] of ad.stops) {
    const top = (await page.evaluate(`window.__top(${JSON.stringify(id)})`)) as number;
    if (top < 0) throw new Error(`Section "${id}" tidak ada di pratinjau.`);
    cap(now() + (T.move * 0.45) / 1000, small, big);
    await page.evaluate(`window.__glide(${top}, ${T.move})`);
    // diam sambil bergeser pelan supaya gambar tetap hidup
    await page.evaluate(`window.__glide(${top + 70}, ${T.dwell}, true)`);
  }
  cap(now() + 0.15, ...ad.outro);
  const outroAt = now();
  await page.evaluate("window.scrollTo(0, 0)");
  await sleep(T.outro);
  const dur = now() - 0.1;
  caps[caps.length - 1][1] = dur;
  await rec.stop();
  await page.close();

  /* ---------- 2. Gambar lapisan (bingkai HP, teks) ---------- */
  const font = async (f: string) =>
    (await fs.readFile(path.join(ROOT, "src/themes/_fonts", f))).toString("base64");
  const c = ad.colors;
  const o = {
    x: SCR.x - BEZEL,
    y: SCR.y - BEZEL,
    w: SCR.w + BEZEL * 2,
    h: SCR.h + BEZEL * 2,
    r: SCR.r + BEZEL,
  };
  const rr = (x: number, y: number, w: number, h: number, r: number) =>
    `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:H;src:url(data:font/woff2;base64,${await font(ad.fonts.head)})}
    @font-face{font-family:B;font-weight:400 800;src:url(data:font/woff2;base64,${await font(ad.fonts.body)})}
    *{margin:0;box-sizing:border-box}
    html,body{background:transparent;width:${W}px}
    .cap{width:${W}px;height:${CAP.h}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 60px}
    .cap small{font:700 30px/1.2 B;letter-spacing:.14em;text-transform:uppercase;color:${c.goldSoft}}
    .cap b{margin-top:14px;font:400 68px/1.12 H;color:${c.text};text-shadow:0 4px 24px rgb(0 0 0/.6)}
    .cap b.gold{background:linear-gradient(180deg,#f7e2b3,${c.gold});-webkit-background-clip:text;color:transparent;text-shadow:none}
    #cta{width:${W}px;height:100px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
    #cta span{font:800 34px/1 B;color:#fff6e8;background:${c.cta};border:2px solid ${c.gold};border-radius:99px;padding:22px 54px;box-shadow:0 14px 34px -10px rgb(0 0 0/.9)}
    #brand{width:${W}px;height:70px;display:flex;align-items:center;justify-content:center;font:700 34px/1 B;letter-spacing:.06em;color:${c.goldSoft}}
  </style>
  <svg id="frame" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">
    <defs>
      <radialGradient id="g" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="${c.bgGlow}"/><stop offset="1" stop-color="${c.bg}"/></radialGradient>
      <pattern id="p" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect x="18" y="18" width="20" height="20" fill="none" stroke="${c.gold}" stroke-opacity=".09" stroke-width="1.5"/></pattern>
      <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="34"/></filter>
    </defs>
    <path fill-rule="evenodd" fill="url(#g)" d="M0 0h${W}v${H}h-${W}z${rr(SCR.x, SCR.y, SCR.w, SCR.h, SCR.r)}"/>
    <path fill-rule="evenodd" fill="url(#p)" d="M0 0h${W}v${H}h-${W}z${rr(o.x, o.y, o.w, o.h, o.r)}"/>
    <path fill-rule="evenodd" fill="#000" fill-opacity=".55" filter="url(#sh)" d="${rr(o.x - 6, o.y + 18, o.w + 12, o.h + 12, o.r)}${rr(o.x, o.y, o.w, o.h, o.r)}"/>
    <path fill-rule="evenodd" fill="${c.bezel}" d="${rr(o.x, o.y, o.w, o.h, o.r)}${rr(SCR.x, SCR.y, SCR.w, SCR.h, SCR.r)}"/>
    <path fill="none" stroke="${c.gold}" stroke-opacity=".8" stroke-width="2.5" d="${rr(o.x, o.y, o.w, o.h, o.r)}"/>
  </svg>
  ${caps.map(([, , s, b], i) => `<div class="cap" id="cap${i}"><small>${esc(s)}</small><b${i === caps.length - 1 ? ' class="gold"' : ""}>${esc(b)}</b></div>`).join("")}
  <div id="cta"><span>Pesan sekarang</span></div>
  <div id="brand">${esc(brand)}</div>`;
  const art = await browser.newPage();
  await art.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await art.setContent(html);
  await art.evaluate("document.fonts.ready");
  const shoot = async (id: string) => {
    const el = await art.$(`#${id}`);
    const file = path.join(TMP, `${id}.png`) as `${string}.png`;
    await el!.screenshot({ path: file, omitBackground: true });
    return file;
  };
  const frame = await shoot("frame");
  const capFiles: string[] = [];
  for (let i = 0; i < caps.length; i++) capFiles.push(await shoot(`cap${i}`));
  const cta = await shoot("cta");
  const brandPng = await shoot("brand");
  await browser.close();

  /* ---------- 3. Susun video ---------- */
  const D = dur.toFixed(2);
  const music = args.includes("--no-music") ? null : path.join(ROOT, ad.music);
  const inputs = ["-i", raw, "-i", frame];
  const still = (f: string) =>
    inputs.push("-loop", "1", "-framerate", String(FPS), "-t", D, "-i", f);
  capFiles.forEach(still);
  still(cta);
  still(brandPng);
  if (music) inputs.push("-i", music);

  const F = 0.35;
  const fx: string[] = [
    `color=c=black:s=${W}x${H}:r=${FPS}:d=${D}[bg]`,
    `[0:v]fps=${FPS},scale=${SCR.w}:${SCR.h}:flags=lanczos,setpts=PTS-STARTPTS[scr]`,
    `[bg][scr]overlay=${SCR.x}:${SCR.y}[v0]`,
    `[v0][1:v]overlay=0:0[v1]`,
  ];
  let last = "v1";
  /** Lapisan gambar yang muncul (naik sedikit + pudar) di [s, e]. */
  const layer = (input: number, s: number, e: number, y: number, fadeOut = true) => {
    const a = `l${input}`;
    const out = `v${input}`;
    fx.push(
      `[${input}:v]format=rgba,fade=t=in:st=${s.toFixed(2)}:d=${F}:alpha=1${fadeOut ? `,fade=t=out:st=${(e - F).toFixed(2)}:d=${F}:alpha=1` : ""}[${a}]`,
      `[${last}][${a}]overlay=x=0:y='${y}+22*(1-min(1,max(0,(t-${s.toFixed(2)})/${F})))':enable='between(t,${s.toFixed(2)},${e.toFixed(2)})'[${out}]`,
    );
    last = out;
  };
  caps.forEach(([s, e], i) => layer(2 + i, s, e - 0.05, CAP.y, i < caps.length - 1));
  const iCta = 2 + caps.length;
  layer(iCta, outroAt + 0.6, dur, SCR.y + SCR.h + BEZEL + 26, false);
  layer(iCta + 1, 0.25, dur, SCR.y + SCR.h + BEZEL + 132, false);
  fx.push(
    `[${last}]fade=t=in:st=0:d=0.3,fade=t=out:st=${(dur - 0.5).toFixed(2)}:d=0.5,format=yuv420p[v]`,
  );
  const maps = ["-map", "[v]"];
  if (music) {
    fx.push(
      `[${iCta + 2}:a]atrim=0:${D},afade=t=in:st=0:d=0.4,afade=t=out:st=${(dur - 1.4).toFixed(2)}:d=1.4[a]`,
    );
    maps.push("-map", "[a]", "-c:a", "aac", "-b:a", "160k");
  }
  const out = path.join(OUT, `${theme}-9x16.mp4`);
  console.log(`Menyusun video ${D} dtk…`);
  await run(
    ffmpeg,
    [
      "-y",
      ...inputs,
      "-filter_complex",
      fx.join(";"),
      ...maps,
      "-t",
      D,
      "-r",
      String(FPS),
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "18",
      "-profile:v",
      "high",
      "-movflags",
      "+faststart",
      out,
    ],
    { maxBuffer: 1 << 26 },
  );
  // gambar sampul: saat nama terbentang
  const poster = path.join(OUT, `${theme}-9x16.jpg`);
  await run(ffmpeg, [
    "-y",
    "-ss",
    (tap + ad.openMs / 1000 + 0.6).toFixed(2),
    "-i",
    out,
    "-frames:v",
    "1",
    "-q:v",
    "3",
    poster,
  ]);

  await fs.writeFile(
    path.join(TMP, "timeline.json"),
    JSON.stringify({ dur, tap, outroAt, caps }, null, 2),
  );
  for (const f of [out, poster]) {
    const st = await fs.stat(f);
    console.log(`  ${path.relative(ROOT, f)}  ${(st.size / 1024 / 1024).toFixed(1)} MB`);
  }
  console.log(`✓ Video iklan ${theme} (${D} dtk, ${W}×${H})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
