import { getPublicInvitation } from "@/lib/invitations/public";
import { invitationOgJpeg } from "@/lib/og/invitation-image";

/**
 * Gambar pratinjau link undangan (og:image). URL di metadata membawa ?v={versi}
 * (waktu ubah terakhir) → setiap perubahan menghasilkan URL baru, sehingga
 * cache CDN aman dan WhatsApp mengambil gambar terbaru untuk link yang baru
 * dibagikan. Draf / ditangguhkan → 404.
 *
 * Satori menghasilkan PNG ±240 KB (gradien sulit dikompres) — mendekati batas
 * ±300 KB yang aman untuk pratinjau WhatsApp — jadi diubah ke JPEG (target < 150 KB,
 * termasuk versi dengan foto cover). Pembuatan & simpanan: lib/og/invitation-image.ts.
 */
export const runtime = "nodejs";

const HEADERS = {
  "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await getPublicInvitation(slug);
  // Draf / ditangguhkan / tidak ada → 404 tanpa cache (agar pemulihan langsung berlaku).
  if (!inv)
    return new Response("Tidak ditemukan", {
      status: 404,
      headers: { ...HEADERS, "Cache-Control": "no-store" },
    });

  const jpg = await invitationOgJpeg(inv);
  return new Response(new Uint8Array(jpg), {
    headers: { ...HEADERS, "Content-Type": "image/jpeg", "Content-Length": String(jpg.length) },
  });
}
