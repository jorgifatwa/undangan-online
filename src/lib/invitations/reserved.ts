/**
 * Undangan tampil di ROOT: domain/{slug}. Karena itu slug tidak boleh sama
 * dengan rute website (yang ada maupun yang direncanakan), nama file/folder
 * statis di public/, atau file metadata Next.js.
 *
 * `pnpm check:slugs` (otomatis sebelum setiap build) MENGGAGALKAN build bila
 * ada rute top-level / isi public/ baru yang belum tercantum di sini.
 *
 * Tanpa dependensi server → aman untuk middleware Edge.
 */

/** huruf kecil, angka, "-", 3–40 karakter, tidak diawali/diakhiri "-". */
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  // --- Rute website yang ada ---
  "harga",
  "tema",
  "masuk",
  "dashboard",
  "api",
  "media",
  "r2", // foto & musik dari R2 lewat domain situs (r2.dev diblokir ISP)
  "preview",
  "u", // tautan lama /u/{slug} → dialihkan 301
  "p", // link pratinjau rahasia /p/{token}
  "isi", // link khusus pembeli /isi/{token}
  "pesan", // pemesanan website /pesan/{tema}
  "lisensi", // atribusi komponen pihak ketiga
  "licenses", // berkas lisensi (public/licenses)
  "ml", // model & runtime ML yang di-host sendiri (public/ml)
  "brand", // logo (public/brand)
  "icon", // ikon tab (src/app/icon.svg)
  "apple-icon", // ikon layar beranda iOS (src/app/apple-icon.png)
  "og",
  // --- Akun & autentikasi ---
  "daftar",
  "keluar",
  "login",
  "logout",
  "signin",
  "signup",
  "register",
  "auth",
  "akun",
  "checkin",
  "profil",
  "pengaturan",
  "settings",
  "lupa-sandi",
  "reset-password",
  "verifikasi",
  "callback",
  // --- Halaman informasi & legal ---
  "bantuan",
  "help",
  "support",
  "faq",
  "syarat",
  "ketentuan",
  "privasi",
  "kebijakan",
  "kebijakan-privasi",
  "syarat-ketentuan",
  "terms",
  "privacy",
  "tentang",
  "buku-tamu",
  "bukutamu",
  "about",
  "kontak",
  "contact",
  "karir",
  "blog",
  "artikel",
  "berita",
  "panduan",
  "tutorial",
  "docs",
  "dokumentasi",
  "status",
  // --- Produk, pembayaran & admin ---
  "admin",
  "billing",
  "bayar",
  "pembayaran",
  "payment",
  "checkout",
  "invoice",
  "tagihan",
  "langganan",
  "paket",
  "pricing",
  "upgrade",
  "promo",
  "voucher",
  "kupon",
  "affiliate",
  "afiliasi",
  "mitra",
  "partner",
  "reseller",
  "midtrans",
  "webhook",
  "webhooks",
  "cron",
  "health",
  // --- Katalog & pembuatan undangan ---
  "undangan",
  "buat",
  "baru",
  "new",
  "edit",
  "pratinjau",
  "contoh",
  "demo",
  "template",
  "templates",
  "themes",
  "galeri",
  "gallery",
  "cari",
  "search",
  "musik",
  "music",
  "tamu",
  "rsvp",
  "ucapan",
  // --- Nama sistem & infrastruktur ---
  "www",
  "app",
  "mail",
  "email",
  "static",
  "assets",
  "public",
  "cdn",
  "files",
  "uploads",
  "download",
  "unduh",
  "fonts",
  "images",
  "img",
  "undangku",
  "undangan-online",
  "undanganonline",
  // --- File metadata Next.js (tanpa ekstensi) ---
  "favicon",
  "icon",
  "apple-icon",
  "opengraph-image",
  "twitter-image",
  "robots",
  "sitemap",
  "manifest",
  // --- Folder di public/ ---
  "landing",
  "placeholders",
  "theme-assets",
  "theme-thumbs",
]);

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

/**
 * Awalan slug milik sistem: "draf-" (draf link khusus) & "berakhir-" (undangan
 * yang masa aktifnya habis, lib/invitations/ended.ts) — tidak boleh dipilih pengguna.
 */
export const SYSTEM_SLUG_PREFIXES = ["draf-", "berakhir-"] as const;
export function systemSlugPrefix(slug: string) {
  return SYSTEM_SLUG_PREFIXES.find((p) => slug.startsWith(p)) ?? null;
}
