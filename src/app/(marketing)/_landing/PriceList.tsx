import { ArrowRight, Check, QrCode } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { CHECKIN_ADDON_ID, getAddon } from "@/lib/pricing/addons";
import type { ThemeManifest } from "@/themes/types";

/**
 * Harga ringkas untuk landing: SATU kartu (bukan baris per tema — daftar tema
 * sudah tampil di "Tema pilihan" & harga per tema di /harga). Harga sama →
 * satu angka; berbeda → rentang.
 */
export function PriceList({ themes, included }: { themes: ThemeManifest[]; included: string[] }) {
  const prices = themes.map((t) => t.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const checkin = getAddon(CHECKIN_ADDON_ID);
  return (
    <div
      className="bg-card mx-auto grid max-w-5xl overflow-hidden rounded-[32px] border lg:grid-cols-[1fr_1.25fr]"
      data-reveal
      data-price-card
    >
      <div className="bg-sand paper flex flex-col justify-between gap-8 p-8 sm:p-10">
        <div>
          <p className="text-muted-foreground text-sm">
            {min === max ? "Semua tema" : "Per tema"} · {themes.length} pilihan
          </p>
          <p className="font-heading mt-2 text-5xl tracking-tight tabular-nums sm:text-6xl">
            {min === max ? (
              formatRupiah(min)
            ) : (
              <>
                <span className="text-muted-foreground align-middle text-2xl">mulai </span>
                {formatRupiah(min)}
              </>
            )}
          </p>
          <p className="text-muted-foreground mt-2">
            sekali bayar per undangan
            {min !== max && ` · hingga ${formatRupiah(max)}`}
          </p>
          {checkin?.price != null && (
            <Link
              href="/buku-tamu"
              className="bg-background/70 hover:bg-background mt-6 flex items-center gap-3 rounded-2xl border p-3 text-sm transition-colors"
              data-price-addon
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
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-11 rounded-full px-6">
            <Link href="/tema">Pilih tema</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-full bg-transparent px-6"
          >
            <Link href="/harga">Detail harga</Link>
          </Button>
        </div>
      </div>
      <div className="p-8 sm:p-10">
        <p className="font-heading text-2xl">Sudah termasuk di setiap tema</p>
        <ul className="mt-5 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {included.map((i) => (
            <li key={i} className="flex gap-2">
              <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{i}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
