/**
 * Theme registry generator.
 *
 * Next.js tidak bisa memindai folder saat runtime di browser, jadi daftar tema
 * dibuat saat build/dev: script ini membaca setiap src/themes/{slug}/manifest.ts
 * (folder berawalan "_" dilewati) lalu menulis:
 *   - src/themes/registry.generated.ts      → daftar manifest (ringan, untuk listing)
 *   - src/themes/components.generated.tsx   → komponen tema via next/dynamic (lazy)
 *   - src/themes/fonts.generated.ts         → kelas font tiap tema (halaman panitia)
 *
 * Dijalankan otomatis oleh predev / prebuild / theme:new. Manual: pnpm themes:sync
 */
import fs from "node:fs";
import path from "node:path";

import { priceFitsTier, THEME_TIERS, TIER_INFO, type ThemeTier } from "../src/themes/tiers";

const THEMES_DIR = path.join(process.cwd(), "src/themes");
const HEADER = "// FILE DIBUAT OTOMATIS oleh scripts/themes-sync.ts — jangan diedit manual.\n";

const slugs = fs
  .readdirSync(THEMES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  .map((d) => d.name)
  .filter((slug) => fs.existsSync(path.join(THEMES_DIR, slug, "manifest.ts")))
  .sort();

const errors: string[] = [];
for (const slug of slugs) {
  const src = fs.readFileSync(path.join(THEMES_DIR, slug, "manifest.ts"), "utf8");
  const id = src.match(/\bid:\s*["']([^"']+)["']/)?.[1];
  if (id !== slug)
    errors.push(`- ${slug}/manifest.ts: id "${id}" harus sama dengan nama folder "${slug}"`);
  if (!fs.existsSync(path.join(THEMES_DIR, slug, "index.tsx")))
    errors.push(`- ${slug}/index.tsx tidak ada`);
  // Harga wajib masuk rentang kelas produknya (src/themes/tiers.ts).
  const tier = src.match(/\btier:\s*["']([^"']+)["']/)?.[1];
  const price = Number(src.match(/\bprice:\s*([\d_]+)/)?.[1]?.replaceAll("_", ""));
  if (!tier || !(THEME_TIERS as readonly string[]).includes(tier))
    errors.push(
      `- ${slug}/manifest.ts: tier "${tier}" harus salah satu: ${THEME_TIERS.join(", ")}`,
    );
  else if (!Number.isFinite(price) || !priceFitsTier(tier as ThemeTier, price)) {
    const [min, max] = TIER_INFO[tier as ThemeTier].price;
    errors.push(
      `- ${slug}/manifest.ts: price ${price} di luar rentang kelas ${tier} (${min}–${max})`,
    );
  }
}
if (errors.length) {
  console.error(`themes:sync gagal:\n${errors.join("\n")}`);
  process.exit(1);
}

const ident = (slug: string) => slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

// Thumbnail screenshot (pnpm themes:thumbs) → public/theme-thumbs/{slug}.webp.
// ?v= dari ukuran+waktu file agar cache browser ikut diperbarui.
const thumbs = slugs.flatMap((s) => {
  const file = path.join(process.cwd(), "public/theme-thumbs", `${s}.webp`);
  if (!fs.existsSync(file)) return [];
  const st = fs.statSync(file);
  return [
    `  "${s}": "/theme-thumbs/${s}.webp?v=${(st.size + Math.round(st.mtimeMs)).toString(36)}",`,
  ];
});

// Email pembeli memakai sampul JPG (pnpm email:assets) — tema baru yang lupa
// dibuatkan tampil sebagai gambar rusak di email. Build gagal; dev cukup diingatkan.
const missingEmail = slugs.filter(
  (s) =>
    fs.existsSync(path.join(process.cwd(), "public/theme-thumbs", `${s}.webp`)) &&
    !fs.existsSync(path.join(process.cwd(), "public/email", `tema-${s}.jpg`)),
);
if (missingEmail.length) {
  const msg = `Sampul email belum ada untuk: ${missingEmail.join(", ")} — jalankan: pnpm email:assets`;
  if (process.env.npm_lifecycle_event === "prebuild") {
    console.error(`themes:sync gagal: ${msg}`);
    process.exit(1);
  }
  console.warn(`⚠ ${msg}`);
}

const registry = `${HEADER}import type { ThemeManifest } from "./types";
${slugs.map((s) => `import { manifest as ${ident(s)} } from "./${s}/manifest";`).join("\n")}

export const THEME_MANIFESTS: readonly ThemeManifest[] = [${slugs.map(ident).join(", ")}];

export type ThemeId = ${slugs.map((s) => `"${s}"`).join(" | ") || "never"};

/** Thumbnail screenshot cover (pnpm themes:thumbs); tema tanpa file memakai gradien manifest. */
export const THEME_THUMBS: Record<string, string> = {
${thumbs.join("\n")}
};
`;

const components = `${HEADER}import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import type { ThemeProps } from "./types";

/** Komponen tema dimuat lazy: JS, CSS, dan font tema lain tidak ikut terunduh. */
export const THEME_COMPONENTS: Record<string, ComponentType<ThemeProps>> = {
${slugs.map((s) => `  "${s}": dynamic(() => import("./${s}")),`).join("\n")}
};
`;

// Kelas font tiap tema untuk halaman di luar undangan (mis. halaman panitia
// /checkin). Semua font tema `preload: false` → hanya @font-face yang ikut,
// file font diunduh bila dipakai.
const fonts = `${HEADER}${slugs.map((s, i) => `import { fontClassName as f${i} } from "./${s}/fonts";`).join("\n")}

export const THEME_FONT_CLASS: Record<string, string> = {
${slugs.map((s, i) => `  "${s}": f${i},`).join("\n")}
};
`;

const write = (file: string, content: string) => {
  const target = path.join(THEMES_DIR, file);
  if (fs.existsSync(target) && fs.readFileSync(target, "utf8") === content) return;
  fs.writeFileSync(target, content);
};
write("registry.generated.ts", registry);
write("components.generated.tsx", components);
write("fonts.generated.ts", fonts);
console.log(`themes:sync → ${slugs.length} tema: ${slugs.join(", ")}`);
