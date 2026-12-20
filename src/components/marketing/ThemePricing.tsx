"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ThemeFilterTabs, type ThemeFilter } from "@/app/(marketing)/_landing/Showcase";
import { ThemeCard } from "@/components/themes/ThemeCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { THEME_TIERS, TIER_INFO, type ThemeTier } from "@/themes/tiers";
import type { ThemeManifest } from "@/themes/types";

/**
 * Harga per tema (dari manifest), sekali bayar per undangan. Tema dikelompokkan
 * per KELAS (Basic/Premium/…, src/themes/tiers.ts) yang menentukan rentang
 * harga & jumlah foto galeri; fitur inti sama di semua tema.
 */
export function ThemePricing({
  themes,
  included,
}: {
  themes: ThemeManifest[];
  included: string[];
}) {
  const [filter, setFilter] = useState<ThemeFilter>("all");
  const [tier, setTier] = useState<ThemeTier | "all">("all");
  const tiers = THEME_TIERS.filter((k) => themes.some((t) => t.tier === k));
  const shown = themes
    .filter((t) => filter === "all" || (t.eventTypes as readonly string[]).includes(filter))
    .filter((t) => tier === "all" || t.tier === tier)
    .sort((a, b) => a.price - b.price);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      {tiers.length > 1 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4" data-tier-summary>
          {tiers.map((k) => {
            const prices = themes.filter((t) => t.tier === k).map((t) => t.price);
            const min = Math.min(...prices);
            const max = Math.max(...prices);
            return (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => setTier(tier === k ? "all" : k)}
                  aria-pressed={tier === k}
                  className={cn(
                    "h-full w-full rounded-3xl border p-5 text-left transition-colors",
                    tier === k ? "border-primary bg-primary/5" : "hover:bg-muted/50",
                  )}
                >
                  <p className="text-gold-ink text-[11px] font-semibold tracking-[0.2em] uppercase">
                    {TIER_INFO[k].label}
                  </p>
                  <p className="font-heading mt-1 text-2xl tabular-nums">
                    {min === max ? formatRupiah(min) : `${formatRupiah(min)}–${formatRupiah(max)}`}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">{TIER_INFO[k].description}</p>
                  <p className="text-muted-foreground mt-2 text-xs">
                    Galeri hingga {TIER_INFO[k].galleryPhotos} foto · semua fitur inti
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div>
        <div className="flex flex-col items-center gap-3 lg:items-start">
          <ThemeFilterTabs value={filter} onChange={setFilter} />
          {tiers.length > 1 && (
            <Tabs value={tier} onValueChange={(v) => setTier(v as ThemeTier | "all")}>
              <TabsList aria-label="Filter kelas tema" className="rounded-full">
                <TabsTrigger value="all" className="rounded-full px-4">
                  Semua kelas
                </TabsTrigger>
                {tiers.map((k) => (
                  <TabsTrigger key={k} value={k} className="rounded-full px-4">
                    {TIER_INFO[k].label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6">
          {shown.map((t) => (
            <li key={t.id} className="group" data-theme-price-card={t.id}>
              <div className="mx-auto max-w-[220px]">
                <ThemeCard theme={t} showPrice={false} />
                <p className="font-heading mt-2 text-2xl">{formatRupiah(t.price)}</p>
                <p className="text-muted-foreground text-xs">Sekali bayar untuk satu undangan</p>
                <div className="mt-3 flex gap-2">
                  <Button asChild size="sm" className="h-9 flex-1 rounded-full">
                    <Link
                      href={`/pesan/${t.id}${t.eventTypes.includes("WEDDING") ? "" : "?acara=ultah"}`}
                    >
                      Pesan
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-9 rounded-full bg-transparent"
                  >
                    <Link href={`/preview/${t.id}`}>Coba</Link>
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Card className="h-fit rounded-3xl shadow-none" aria-labelledby="termasuk">
        <CardHeader>
          <CardTitle id="termasuk" className="font-heading text-2xl font-normal">
            Sudah termasuk di setiap tema
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5 text-sm">
            {included.map((i) => (
              <li key={i} className="flex gap-2">
                <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{i}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
