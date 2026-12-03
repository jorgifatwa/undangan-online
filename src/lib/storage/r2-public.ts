import { siteConfig } from "@/lib/site";

/** Path di situs sendiri yang diteruskan (rewrite Vercel/Next) ke bucket R2. */
export const R2_PROXY_PATH = "/r2";

/**
 * Alamat publik file R2.
 *
 * Domain bawaan `*.r2.dev` DIBLOKIR sebagian provider internet Indonesia
 * (Internet Positif → lamanlabuh.aduankonten.id), jadi foto tidak tampil bagi
 * pembeli & tamu. Bila R2_PUBLIC_URL masih r2.dev, file dilayani lewat domain
 * situs sendiri: {APP_URL}/r2/{key} → rewrite ke r2.dev (lihat next.config.ts),
 * diambil dari server Vercel, bukan dari jaringan pengunjung. Custom domain
 * (mis. media.domainanda.id di Cloudflare) dipakai langsung.
 */
export function r2Bases() {
  const origin = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");
  let proxied = false;
  try {
    proxied = /\.r2\.dev$/i.test(new URL(origin).hostname);
  } catch {
    /* URL tidak valid → divalidasi env.ts */
  }
  const publicBase = proxied ? `${siteConfig.appUrl}${R2_PROXY_PATH}` : origin;
  return { origin, publicBase, proxied };
}
