import type { Metadata } from "next";
import Link from "next/link";

import { EVENT_INFO, EVENT_TYPES, eventQueryFor } from "@/lib/event-types";
import { VisitBeacon } from "@/components/analytics/VisitBeacon";
import { Button } from "@/components/ui/button";

import { ThemeCard } from "@/components/themes/ThemeCard";
import { listThemes, usedCategories, usedTiers } from "@/themes/registry";
import { TIER_INFO, type ThemeTier } from "@/themes/tiers";
import { CATEGORY_LABELS, type ThemeCategory } from "@/themes/types";

export const metadata: Metadata = {
  title: "Tema Undangan Pernikahan, Lamaran, Ulang Tahun, Aqiqah, Khitanan & Syukuran",
  description:
    "Jelajahi tema undangan digital pernikahan, lamaran, ulang tahun, aqiqah, khitanan, syukuran, reuni, dan event komunitas online. Semua tema bisa dicoba gratis.",
  alternates: { canonical: "/tema" },
};

function href(acara: string, kategori: string, kelas: string) {
  const p = new URLSearchParams();
  if (acara) p.set("acara", acara);
  if (kategori) p.set("kategori", kategori);
  if (kelas) p.set("kelas", kelas);
  const s = p.toString();
  return s ? `/tema?${s}` : "/tema";
}

export default async function TemaPage({
  searchParams,
}: {
  searchParams: Promise<{ acara?: string; kategori?: string; kelas?: string }>;
}) {
  const { acara = "", kategori = "", kelas = "" } = await searchParams;
  // hanya jenis acara yang punya tema
  const EVENT_FILTERS = [
    { key: "", label: "Semua", type: undefined },
    ...EVENT_TYPES.filter((t) => listThemes({ eventType: t }).length > 0).map((t) => ({
      key: EVENT_INFO[t].slug,
      label: EVENT_INFO[t].label,
      type: t,
    })),
  ];
  const eventType = EVENT_FILTERS.find((f) => f.key === acara)?.type;
  const categories = usedCategories();
  const category = categories.includes(kategori as ThemeCategory)
    ? (kategori as ThemeCategory)
    : undefined;
  const tiers = usedTiers();
  const tier = tiers.includes(kelas as ThemeTier) ? (kelas as ThemeTier) : undefined;
  const themes = listThemes({ eventType, category, tier });

  const chip = (active: boolean, href: string, label: string) => (
    <Button
      key={href}
      asChild
      size="sm"
      variant={active ? "default" : "outline"}
      className={active ? "rounded-full px-4" : "rounded-full bg-transparent px-4"}
    >
      <Link href={href}>{label}</Link>
    </Button>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <VisitBeacon k="tema" />
      <p className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase">Tema</p>
      <h1 className="font-heading mt-3 text-4xl sm:text-5xl">Pilih tema undanganmu</h1>
      <p className="text-muted-foreground mt-3 max-w-xl">
        Semua tema bisa dicoba gratis. Suka? Tekan &ldquo;Pesan tema ini&rdquo;, isi undanganmu,
        lalu bayar sekali.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {EVENT_FILTERS.map((f) => chip(acara === f.key, href(f.key, kategori, kelas), f.label))}
      </div>
      {tiers.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" data-tier-filter>
          {chip(!tier, href(acara, kategori, ""), "Semua kelas")}
          {tiers.map((t) => chip(tier === t, href(acara, kategori, t), TIER_INFO[t].label))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {chip(!category, href(acara, "", kelas), "Semua gaya")}
        {categories.map((c) => chip(category === c, href(acara, c, kelas), CATEGORY_LABELS[c]))}
      </div>
      {tier && (
        <p className="text-muted-foreground mt-4 text-sm" data-tier-note>
          <span className="text-foreground font-medium">{TIER_INFO[tier].label}:</span>{" "}
          {TIER_INFO[tier].description} Galeri hingga {TIER_INFO[tier].galleryPhotos} foto.
        </p>
      )}

      {themes.length === 0 ? (
        <p className="text-muted-foreground mt-16 text-center">Belum ada tema untuk filter ini.</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {themes.map((t) => (
            <li key={t.id} className="group">
              <Link
                href={`/preview/${t.id}${eventQueryFor(t.eventTypes, eventType)}`}
                className="block"
              >
                <ThemeCard theme={t} />
              </Link>
              <div className="mt-3 flex gap-2">
                <Button asChild size="sm" className="h-9 flex-1 rounded-full">
                  <Link href={`/pesan/${t.id}${eventQueryFor(t.eventTypes, eventType)}`}>
                    Pesan
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-9 rounded-full bg-transparent"
                >
                  <Link href={`/preview/${t.id}${eventQueryFor(t.eventTypes, eventType)}`}>
                    Coba
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
