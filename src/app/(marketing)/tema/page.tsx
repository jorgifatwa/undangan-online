import { X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { VisitBeacon } from "@/components/analytics/VisitBeacon";
import { CatalogCard } from "@/components/marketing/catalog/CatalogCard";
import { smallChipClass, TabInner, tabClass } from "@/components/marketing/catalog/chips";
import {
  catalogEvents,
  priceBands,
  SORTS,
  sortThemes,
  toCardData,
  type SortKey,
} from "@/components/marketing/catalog/data";
import { ScrollRow } from "@/components/marketing/catalog/ScrollRow";
import { EVENT_INFO, type SupportedEvent } from "@/lib/event-types";
import { THEME_MANIFESTS } from "@/themes/registry";
import { THEME_TIERS, TIER_INFO, type ThemeTier } from "@/themes/tiers";

export const metadata: Metadata = {
  title: "Tema Undangan Pernikahan, Lamaran, Ulang Tahun, Aqiqah, Khitanan & Syukuran",
  description:
    "Jelajahi tema undangan digital pernikahan, lamaran, ulang tahun, aqiqah, khitanan, syukuran, reuni, dan event komunitas online. Semua tema bisa dicoba gratis.",
  alternates: { canonical: "/tema" },
};

/** Jenis acara bawaan katalog (paling banyak dicari). */
const DEFAULT_EVENT = "wedding";
const ALL = "semua";

type Params = { acara?: string; harga?: string; kelas?: string; urut?: string };

/** URL katalog; nilai bawaan dihilangkan agar link tetap pendek. */
function href(p: Params) {
  const q = new URLSearchParams();
  if (p.acara && p.acara !== DEFAULT_EVENT) q.set("acara", p.acara);
  if (p.harga) q.set("harga", p.harga);
  if (p.kelas) q.set("kelas", p.kelas);
  if (p.urut && p.urut !== "populer") q.set("urut", p.urut);
  const s = q.toString();
  return s ? `/tema?${s}` : "/tema";
}

export default async function TemaPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const events = catalogEvents();
  const acara =
    sp.acara === ALL || events.some((e) => e.slug === sp.acara) ? sp.acara! : DEFAULT_EVENT;
  const event: SupportedEvent | undefined = events.find((e) => e.slug === acara)?.type;
  const bands = priceBands();
  const band = bands.find((b) => b.key === sp.harga);
  const tier = (THEME_TIERS as readonly string[]).includes(sp.kelas ?? "")
    ? (sp.kelas as ThemeTier)
    : undefined;
  const urut: SortKey = SORTS.some((s) => s.key === sp.urut) ? (sp.urut as SortKey) : "populer";
  const keep = { acara, harga: band?.key, kelas: tier, urut };

  const themes = sortThemes(
    THEME_MANIFESTS.filter(
      (m) =>
        (!event || m.eventTypes.includes(event)) &&
        (!band || band.tiers.includes(m.tier)) &&
        (!tier || m.tier === tier),
    ).map(toCardData),
    urut,
  );
  const scope = event ? EVENT_INFO[event].label : "semua acara";
  const note = tier ? TIER_INFO[tier] : undefined;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-12">
      <VisitBeacon k="tema" />
      <h1 className="font-heading text-3xl tracking-tight sm:text-5xl">Pilih tema undanganmu</h1>
      <p className="text-muted-foreground mt-1.5 text-sm sm:mt-3 sm:text-base">
        Semua tema bisa dicoba gratis — bayar sekali saat memesan.
      </p>

      {/* Jenis acara: satu baris geser, menempel di bawah header saat menggulir */}
      <div className="bg-background/90 supports-[backdrop-filter]:bg-background/75 sticky top-16 z-30 -mx-4 mt-4 border-b px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6">
        <ScrollRow label="Jenis acara" className="-mx-4 px-4 sm:mx-0 sm:px-0 lg:flex-wrap">
          {[
            ...events,
            { type: "ALL" as const, slug: ALL, label: "Semua", count: THEME_MANIFESTS.length },
          ].map((e) => {
            const on = acara === e.slug;
            return (
              <Link
                key={e.slug}
                href={href({ ...keep, acara: e.slug })}
                aria-current={on ? "page" : undefined}
                className={tabClass(on)}
                data-event-tab={e.slug}
                scroll={false}
              >
                <TabInner type={e.type} label={e.label} count={e.count} active={on} />
              </Link>
            );
          })}
        </ScrollRow>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <ScrollRow label="Harga" role="group" className="-mx-4 px-4 sm:mx-0 sm:px-0">
          <span data-tier-filter className="contents">
            <Link
              href={href({ ...keep, harga: undefined, kelas: undefined })}
              aria-current={!band && !tier ? "page" : undefined}
              className={smallChipClass(!band && !tier)}
              scroll={false}
            >
              Semua harga
            </Link>
            {bands.map((b) => {
              const on = band?.key === b.key;
              return (
                <Link
                  key={b.key}
                  href={href({ ...keep, harga: on ? undefined : b.key, kelas: undefined })}
                  aria-current={on ? "page" : undefined}
                  className={smallChipClass(on)}
                  data-price-band={b.key}
                  scroll={false}
                >
                  {b.label}
                </Link>
              );
            })}
            {tier && (
              <Link
                href={href({ ...keep, kelas: undefined })}
                aria-current="page"
                className={smallChipClass(true)}
                aria-label={`Hapus filter kelas ${TIER_INFO[tier].label}`}
                scroll={false}
              >
                Kelas {TIER_INFO[tier].label} <X className="ml-1 size-3" aria-hidden />
              </Link>
            )}
          </span>
        </ScrollRow>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="text-muted-foreground text-xs sm:hidden" data-result-count>
            {themes.length} tema untuk {scope}
          </p>
          <div className="flex items-center gap-1 text-xs" role="group" aria-label="Urutkan">
            {SORTS.map((s) => (
              <Link
                key={s.key}
                href={href({ ...keep, urut: s.key })}
                aria-current={urut === s.key ? "page" : undefined}
                className={
                  urut === s.key
                    ? "text-foreground rounded-full px-2 py-1 font-semibold underline underline-offset-4"
                    : "text-muted-foreground hover:text-foreground rounded-full px-2 py-1"
                }
                scroll={false}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <p className="text-muted-foreground mt-4 hidden text-sm sm:block" data-result-count>
        <span className="text-foreground font-medium">{themes.length} tema</span> untuk {scope}
        {note && (
          <span data-tier-note>
            {" "}
            · {note.label}: {note.description} Galeri hingga {note.galleryPhotos} foto.
          </span>
        )}
      </p>
      {note && (
        <p className="text-muted-foreground mt-2 text-xs sm:hidden" data-tier-note>
          {note.label}: {note.description} Galeri hingga {note.galleryPhotos} foto.
        </p>
      )}

      {themes.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-muted-foreground">Belum ada tema untuk pilihan ini.</p>
          <Link
            href={href({ acara })}
            className="mt-3 inline-block text-sm underline underline-offset-4"
          >
            Tampilkan semua harga
          </Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {themes.map((t, i) => (
            <li key={t.id}>
              <CatalogCard theme={t} event={event} priority={i < 2} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
