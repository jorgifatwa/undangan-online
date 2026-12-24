import type { Metadata } from "next";

import { deskPageState, publicCheckinInvitation } from "@/lib/checkin/service";
import { shareInfo } from "@/lib/invitations/share";
import { parseInvitationData } from "@/schemas";
import { THEME_FONT_CLASS } from "@/themes/fonts.generated";
import { dummyFor } from "@/themes/_shared/dummy";
import { withSampleCouple } from "@/themes/_shared/dummy/names";
import { getManifest, THEME_MANIFESTS } from "@/themes/registry";
import "@/themes/_shared/runtime/runtime.css";
import "./checkin.css";

import { DeskApp } from "./DeskApp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: "Penerima Tamu",
    robots: { index: false, follow: false, nocache: true },
    // "Tambahkan ke Layar Utama" → terbuka tanpa bar browser (layar penuh di iPhone)
    manifest: `/checkin/${encodeURIComponent(slug)}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: "Penerima Tamu", statusBarStyle: "default" },
  };
}

/**
 * Halaman panitia Buku Tamu Digital: /checkin/{slug}. Tampilan mengikuti tema
 * undangan (token warna varian + font tema). Masuk dengan PIN 6 angka dari
 * pemilik; pemilik & admin yang sedang login langsung masuk.
 */
export default async function CheckinDeskPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tema?: string; warna?: string }>;
}) {
  const { slug } = await params;
  // /checkin/demo?tema=lili&warna=…: demo dengan data contoh ("demo" slug terlarang → tak bentrok)
  if (slug === "demo") {
    const { tema, warna } = await searchParams;
    const manifest = THEME_MANIFESTS.find((m) => m.id === tema) ?? THEME_MANIFESTS[0];
    const variant = manifest.variants.find((v) => v.id === warna) ?? manifest.variants[0];
    const info = shareInfo(withSampleCouple(dummyFor(manifest.eventTypes[0]), manifest.id));
    return (
      <div
        data-inv-root
        data-theme={manifest.id}
        className={THEME_FONT_CLASS[manifest.id]}
        style={variant.tokens as React.CSSProperties}
      >
        <DeskApp
          slug="demo"
          themeId={manifest.id}
          names={info.names}
          heading={info.heading}
          initial={{ authorized: true, viaAccount: true, pinSet: true }}
          demo
        />
      </div>
    );
  }
  const inv = await publicCheckinInvitation(slug);
  if (!inv) return <Inactive />;

  const manifest = getManifest(inv.themeId);
  const variant =
    manifest?.variants.find((v) => v.id === inv.colorVariant) ?? manifest?.variants[0];
  const parsed = parseInvitationData(inv.eventType, inv.data);
  const info = parsed.ok ? shareInfo(parsed.value) : null;
  const state = await deskPageState(inv);

  return (
    <div
      data-inv-root
      data-theme={inv.themeId}
      className={THEME_FONT_CLASS[inv.themeId]}
      style={variant?.tokens as React.CSSProperties}
    >
      <DeskApp
        slug={slug}
        themeId={inv.themeId}
        names={info?.names ?? slug}
        heading={info?.heading ?? "Buku Tamu"}
        initial={state}
      />
    </div>
  );
}

function Inactive() {
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-50 p-6 text-center">
      <div className="max-w-sm">
        <h1 className="text-xl font-semibold">Buku tamu digital tidak aktif</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Link ini tidak dikenal, undangannya belum tayang, atau fitur Buku Tamu Digital belum
          diaktifkan. Hubungi pemilik acara.
        </p>
      </div>
    </main>
  );
}
