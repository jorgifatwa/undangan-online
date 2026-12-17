import type { NextConfig } from "next";

/** Domain publik R2 (foto & musik user) untuk next/image. */
const r2Origin = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
const r2 = r2Origin ? new URL(r2Origin) : null;
/**
 * *.r2.dev diblokir sebagian ISP Indonesia → file dilayani lewat situs sendiri
 * (/r2/… → r2.dev, diambil server Vercel). Sama dengan src/lib/storage/r2-public.ts.
 */
const r2Proxied = !!r2 && /\.r2\.dev$/i.test(r2.hostname);
const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3001");
const app = new URL(appUrl);

const nextConfig: NextConfig = {
  // Biner ffmpeg dibaca dari node_modules apa adanya (bukan dibundel).
  serverExternalPackages: ["ffmpeg-static"],
  // Font TTF gambar pratinjau link dibaca lewat fs → sertakan di bundel fungsi.
  // sharp DIKUNCI di 0.34.x: 0.35 (susunan dist/ baru) tidak terlacak dengan benar
  // di Vercel → "Could not load the sharp module". Jangan menyertakan folder
  // node_modules/.pnpm lewat glob: Vercel menolak file di direktori symlink.
  outputFileTracingIncludes: { "/[slug]/og": ["./src/lib/og/fonts/*.ttf"] },
  // Foto & musik di r2.dev diteruskan lewat /r2/… (lihat atas).
  async rewrites() {
    return {
      beforeFiles: r2Proxied ? [{ source: "/r2/:path*", destination: `${r2Origin}/:path*` }] : [],
      afterFiles: [],
      fallback: [],
    };
  },
  // Undangan pindah dari /u/{slug} ke /{slug}: tautan lama yang sudah terlanjur
  // dibagikan dialihkan PERMANEN (301); query (?to=Nama) ikut otomatis.
  async redirects() {
    return [
      { source: "/u/:slug", destination: "/:slug", statusCode: 301 },
      { source: "/u/:slug/og", destination: "/:slug/og", statusCode: 301 },
    ];
  },
  // Model & runtime ML editor (public/ml, ±9 MB terkompresi): jangan diunduh ulang.
  // Nama file tetap — bila model diganti, ganti juga namanya (dan checksum ml:assets).
  async headers() {
    return [
      {
        source: "/ml/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      // nama file media unik & tidak pernah ditimpa → aman di-cache lama di CDN
      {
        source: "/r2/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Badge dev Next.js menutupi tombol di pojok undangan saat preview/screenshot.
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // {APP_URL}/r2/** selalu diizinkan: dilayani rewrite r2.dev (build dengan
    // R2_PUBLIC_URL r2.dev) atau route cadangan src/app/r2 (server sendiri yang
    // di-build tanpa build arg R2_PUBLIC_URL). Custom domain R2 → domain itu juga.
    remotePatterns: [
      {
        protocol: app.protocol.replace(":", "") as "https",
        hostname: app.hostname,
        ...(app.port ? { port: app.port } : {}),
        pathname: "/r2/**",
      },
      ...(r2 && !r2Proxied
        ? [{ protocol: r2.protocol.replace(":", "") as "https", hostname: r2.hostname }]
        : []),
    ],
  },
};

export default nextConfig;
