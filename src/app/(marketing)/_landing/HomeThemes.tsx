"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CatalogCard } from "@/components/marketing/catalog/CatalogCard";
import { TabInner, tabClass } from "@/components/marketing/catalog/chips";
import type { CardData } from "@/components/marketing/catalog/data";
import { ScrollRow } from "@/components/marketing/catalog/ScrollRow";
import { Button } from "@/components/ui/button";
import type { SupportedEvent } from "@/lib/event-types";

/** Kartu per tab di Home (sisanya lewat "Lihat semua"). */
const MAX = 8;

/**
 * Tema pilihan di Home: tab jenis acara (bawaan Pernikahan) + deret kartu
 * yang bisa digeser di HP / grid di layar lebar. Kartu sudah urut
 * "Terpopuler"; tombol bawah membuka katalog dengan acara yang sama.
 */
export function HomeThemes({
  events,
  themes,
}: {
  events: { type: SupportedEvent; slug: string; label: string; count: number }[];
  themes: CardData[];
}) {
  const [active, setActive] = useState<SupportedEvent>(events[0]?.type ?? "WEDDING");
  const current = events.find((e) => e.type === active) ?? events[0];
  const shown = themes.filter((t) => t.eventTypes.includes(active)).slice(0, MAX);
  return (
    <>
      <ScrollRow
        label="Jenis acara"
        role="tablist"
        className="-mx-4 mt-6 px-4 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {events.map((e) => {
          const on = e.type === active;
          return (
            <button
              key={e.type}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="tema-pilihan"
              className={tabClass(on)}
              onClick={() => setActive(e.type)}
              data-event-tab={e.slug}
            >
              <TabInner type={e.type} label={e.label} count={e.count} active={on} />
            </button>
          );
        })}
      </ScrollRow>
      <div
        id="tema-pilihan"
        role="tabpanel"
        className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4"
      >
        {shown.map((t) => (
          <CatalogCard
            key={t.id}
            theme={t}
            event={active}
            className="w-[44%] shrink-0 snap-start sm:w-auto"
          />
        ))}
      </div>
      {current && (
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline" className="rounded-full bg-transparent">
            <Link
              href={current.type === "WEDDING" ? "/tema" : `/tema?acara=${current.slug}`}
              data-see-all
            >
              Lihat semua {current.count} tema {current.label} <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
