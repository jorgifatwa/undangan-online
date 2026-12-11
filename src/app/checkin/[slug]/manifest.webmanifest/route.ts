import { getPublicInvitation } from "@/lib/invitations/public";
import { getManifest } from "@/themes/registry";

/**
 * Manifest "Tambahkan ke Layar Utama" untuk halaman panitia: dibuka dari
 * Layar Utama tanpa bar browser (iPhone Safari tidak punya API layar penuh).
 * Warna dari varian tema undangan.
 */
export const runtime = "nodejs";

const hex = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v) ? v : null);

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = slug === "demo" ? null : await getPublicInvitation(slug);
  const tokens = (() => {
    const m = inv && getManifest(inv.themeId);
    const v = m && (m.variants.find((x) => x.id === inv.colorVariant) ?? m.variants[0]);
    return (v?.tokens ?? {}) as Record<string, unknown>;
  })();
  const start = `/checkin/${encodeURIComponent(slug)}`;
  return Response.json(
    {
      name: "Penerima Tamu",
      short_name: "Penerima Tamu",
      start_url: start,
      scope: start,
      display: "standalone",
      orientation: "any",
      background_color: hex(tokens["--inv-bg"]) ?? "#fbf7f2",
      theme_color: hex(tokens["--inv-primary"]) ?? hex(tokens["--inv-bg"]) ?? "#8a4b3b",
      icons: [
        { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
        { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      ],
    },
    {
      headers: {
        "Content-Type": "application/manifest+json",
        "Cache-Control": "public, max-age=3600",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
