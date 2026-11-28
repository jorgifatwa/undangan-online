/**
 * Konfigurasi publik situs (aman dipakai di client & server).
 * Nama brand sengaja dari env agar mudah diganti tanpa ubah kode.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "undanganonline.id",
  description:
    "Buat undangan digital pernikahan & ulang tahun yang cantik dalam hitungan menit. Bagikan lewat WhatsApp.",
  appUrl: resolveAppUrl(),
} as const;

/**
 * Alamat utama situs. Urutan: NEXT_PUBLIC_APP_URL → domain production Vercel
 * (otomatis disediakan Vercel) → localhost. Tanpa fallback Vercel, link & gambar
 * pratinjau (og:image) mengarah ke localhost saat env lupa diisi → WhatsApp tak
 * menampilkan gambar.
 */
function resolveAppUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const vercel =
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const url = explicit || (vercel ? `https://${vercel}` : "http://localhost:3001");
  return url.replace(/\/+$/, "");
}

/** URL publik undangan: {APP_URL}/{slug} (slug tidak pernah sama dengan rute website). */
export function invitationUrl(slug: string): string {
  return `${siteConfig.appUrl}/${slug}`;
}

/** Link personal untuk satu tamu: ?to=Nama (dibersihkan lagi di server). */
export function guestLink(slug: string, guestName?: string | null): string {
  const name = guestName?.trim();
  return name ? `${invitationUrl(slug)}?to=${encodeURIComponent(name)}` : invitationUrl(slug);
}
