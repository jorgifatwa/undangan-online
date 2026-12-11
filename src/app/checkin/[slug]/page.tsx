import type { Metadata } from "next";

import { deskPageState, publicCheckinInvitation } from "@/lib/checkin/service";
import { shareInfo } from "@/lib/invitations/share";
import { parseInvitationData } from "@/schemas";
import { THEME_FONT_CLASS } from "@/themes/fonts.generated";
import { getManifest } from "@/themes/registry";
import "@/themes/_shared/runtime/runtime.css";

import { DeskApp } from "./DeskApp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Penerima Tamu",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Halaman panitia Buku Tamu Digital: /checkin/{slug}. Tampilan mengikuti tema
 * undangan (token warna varian + font tema). Masuk dengan PIN 6 angka dari
 * pemilik; pemilik & admin yang sedang login langsung masuk.
 */
export default async function CheckinDeskPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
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
