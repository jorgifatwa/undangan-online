import { ArrowRight, Check, QrCode } from "lucide-react";
import Link from "next/link";

import { tierSummaries } from "@/components/marketing/catalog/data";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { CHECKIN_ADDON_ID, getAddon } from "@/lib/pricing/addons";

/**
 * Harga per kelas (Basic/Premium/3D/Game…): satu kartu per kelas berisi harga
 * mulai, jumlah tema & foto galeri → katalog terfilter kelas itu. Di bawahnya
 * yang sudah termasuk di setiap tema + add-on Buku Tamu Digital.
 */
export function TierPrices({ included }: { included: string[] }) {
  const tiers = tierSummaries();
  const checkin = getAddon(CHECKIN_ADDON_ID);
  return (
    <div data-price-card>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-5">
        {tiers.map((t) => (
          <li key={t.tier}>
            <Link
              href={`/tema?kelas=${t.tier}`}
              className="bg-card group flex h-full flex-col rounded-2xl border p-3.5 transition-shadow hover:shadow-md sm:p-5"
              data-tier-card={t.tier}
            >
              <span className="text-gold-ink text-[11px] font-semibold tracking-[0.2em] uppercase">
                {t.label}
              </span>
              <span className="font-heading mt-1.5 text-[22px] tabular-nums sm:mt-2 sm:text-3xl">
                {t.min === t.max ? (
                  formatRupiah(t.min)
                ) : (
                  <>
                    <span className="text-muted-foreground font-sans text-xs">mulai </span>
                    {formatRupiah(t.min)}
                  </>
                )}
              </span>
              <span className="text-muted-foreground mt-1 hidden text-xs leading-snug sm:block">
                {t.description}
              </span>
              <span className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs font-medium sm:pt-3">
                {t.count} tema · {t.galleryPhotos} foto
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="bg-sand paper mt-4 grid gap-5 rounded-3xl border p-5 sm:mt-5 sm:gap-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-heading text-xl sm:text-2xl">Sudah termasuk di setiap tema</p>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-[13px] leading-snug sm:mt-4 sm:grid-cols-2 sm:text-sm">
            {included.map((i) => (
              <li key={i} className="flex gap-2">
                <Check className="text-primary mt-px size-3.5 shrink-0 sm:size-4" aria-hidden />
                <span>{i}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-4">
          {checkin?.price != null && (
            <Link
              href="/buku-tamu"
              className="bg-background/70 hover:bg-background flex items-center gap-3 rounded-2xl border p-3 text-sm transition-colors"
              data-price-addon
              data-landing-checkin
            >
              <QrCode className="text-primary size-5 shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="font-medium">Tambahan: Buku Tamu Digital</span>
                <span className="text-muted-foreground block text-xs">
                  QR check-in tamu di lokasi · {formatRupiah(checkin.price)}
                </span>
              </span>
              <ArrowRight className="text-muted-foreground size-4" aria-hidden />
            </Link>
          )}
          <div className="flex gap-2.5">
            <Button asChild className="h-11 flex-1 rounded-full">
              <Link href="/tema">Pilih tema</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 flex-1 rounded-full bg-transparent">
              <Link href="/harga">Detail harga</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
