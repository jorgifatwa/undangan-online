import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { eventQueryFor, type SupportedEvent } from "@/lib/event-types";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { CardData } from "./data";

/**
 * Kartu tema ringkas (Home & /tema): sampul dipotong 3:4 dari atas, nama,
 * bulatan warna, harga + kelas, lalu "Lihat demo" & "Pesan". Kedua link
 * membawa jenis acara terpilih (?acara=) bila tema mendukungnya.
 * Murni tampilan → aman dipakai komponen server maupun klien.
 */
export function CatalogCard({
  theme,
  event,
  priority = false,
  className,
}: {
  theme: CardData;
  event?: SupportedEvent;
  priority?: boolean;
  className?: string;
}) {
  const q = eventQueryFor(theme.eventTypes, event);
  const demo = `/preview/${theme.id}${q}`;
  return (
    <article className={cn("group flex flex-col", className)} data-theme-card={theme.id}>
      <Link
        href={demo}
        aria-label={`Lihat demo tema ${theme.name}`}
        className="relative block aspect-[3/4] overflow-hidden rounded-2xl border shadow-sm transition-shadow group-hover:shadow-lg"
        style={{ background: theme.background }}
      >
        {theme.thumb && (
          <Image
            src={theme.thumb}
            alt={`Sampul tema ${theme.name}`}
            fill
            unoptimized
            priority={priority}
            sizes="(max-width: 640px) 46vw, 260px"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span
          data-theme-tier={theme.tier}
          className={cn(
            "absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase shadow-sm",
            theme.tier === "basic"
              ? "bg-white/90 text-neutral-800"
              : "bg-neutral-900/85 text-white",
          )}
        >
          {theme.tierLabel}
        </span>
      </Link>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <h3 className="truncate font-medium">{theme.name}</h3>
        <span
          className="flex shrink-0 -space-x-1"
          aria-label={`${theme.swatches.length} pilihan warna`}
        >
          {theme.swatches.map((s) => (
            <span
              key={s.id}
              title={s.name}
              className="size-3.5 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.08)]"
              style={{ background: s.color }}
            />
          ))}
        </span>
      </div>
      <p className="text-sm" data-theme-price>
        <span className="font-semibold tabular-nums">{formatRupiah(theme.price)}</span>
        <span className="text-muted-foreground text-xs"> · sekali bayar</span>
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-9 rounded-full bg-transparent px-2 text-xs"
        >
          <Link href={demo}>Lihat demo</Link>
        </Button>
        <Button asChild size="sm" className="h-9 rounded-full px-2 text-xs">
          <Link href={`/pesan/${theme.id}${q}`}>Pesan</Link>
        </Button>
      </div>
    </article>
  );
}
