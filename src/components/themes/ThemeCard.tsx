import Image from "next/image";

import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { themeThumb } from "@/themes/registry";
import { TIER_INFO } from "@/themes/tiers";
import { CATEGORY_LABELS, type ThemeManifest } from "@/themes/types";

/**
 * Kartu tema (bingkai HP + thumbnail screenshot + info). Dipakai galeri /tema,
 * wizard pembuatan undangan, dan pemilih tema di editor. Murni tampilan —
 * pembungkus (Link / button) disediakan pemanggil.
 */
export function ThemeCard({
  theme,
  selected = false,
  showPrice = true,
  priceNote,
}: {
  theme: ThemeManifest;
  selected?: boolean;
  showPrice?: boolean;
  /** Ganti teks harga (mis. di editor: "Dimiliki", "Bayar selisih Rp…"). */
  priceNote?: string;
}) {
  const thumb = themeThumb(theme.id);
  return (
    <>
      <div
        className={cn(
          "relative mx-auto aspect-[9/16] overflow-hidden rounded-[1.75rem] border-[6px] shadow-lg transition-transform duration-300 group-hover:-translate-y-1",
          selected ? "border-primary ring-primary/30 ring-4" : "border-neutral-900",
        )}
        style={{ background: theme.thumbnail.background, color: theme.thumbnail.foreground }}
      >
        {thumb ? (
          <Image
            src={thumb}
            alt={`Cover tema ${theme.name}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 45vw, 240px"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <p className="text-[10px] tracking-[0.25em] uppercase opacity-80">
              {theme.eventTypes.includes("WEDDING") ? "The Wedding of" : "Birthday Party"}
            </p>
            <p className="font-heading mt-2 text-2xl leading-tight">{theme.name}</p>
          </div>
        )}
        <span
          data-theme-tier={theme.tier}
          className={cn(
            "absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase shadow-sm",
            theme.tier === "basic"
              ? "bg-white/90 text-neutral-800"
              : "bg-neutral-900/85 text-white",
          )}
        >
          {TIER_INFO[theme.tier].label}
        </span>
        {selected && (
          <span className="bg-primary text-primary-foreground absolute top-3 right-3 grid size-7 place-items-center rounded-full text-sm shadow">
            ✓
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 text-left">
        <div>
          <p className="font-medium">{theme.name}</p>
          <p className="text-muted-foreground text-xs">
            {CATEGORY_LABELS[theme.category]} ·{" "}
            {theme.eventTypes
              .map((e) => (e === "WEDDING" ? "Pernikahan" : "Ulang tahun"))
              .join(", ")}
          </p>
        </div>
        <span className="flex shrink-0 -space-x-1.5 pt-1">
          {theme.variants.map((v) => (
            <span
              key={v.id}
              title={v.name}
              className="size-4 rounded-full border-2 border-white"
              style={{ background: v.swatch[0] }}
            />
          ))}
        </span>
      </div>
      {showPrice && (
        <p className="mt-1 text-left text-xs" data-theme-price>
          {priceNote ?? (
            <>
              <span className="text-foreground font-semibold">{formatRupiah(theme.price)}</span>
              <span className="text-muted-foreground"> · coba gratis</span>
            </>
          )}
        </p>
      )}
    </>
  );
}
