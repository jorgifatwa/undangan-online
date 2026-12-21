"use client";

import Link from "next/link";
import { useState } from "react";

import { ThemeCard } from "@/components/themes/ThemeCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EVENT_INFO, EVENT_TYPES, eventQueryFor, type SupportedEvent } from "@/lib/event-types";
import type { ThemeManifest } from "@/themes/types";

export type ThemeFilter = "all" | SupportedEvent;

/** Filter jenis acara (shadcn Tabs) — hanya jenis acara yang punya tema. */
export function ThemeFilterTabs({
  value,
  onChange,
  themes,
  className,
}: {
  value: ThemeFilter;
  onChange: (v: ThemeFilter) => void;
  themes: Pick<ThemeManifest, "eventTypes">[];
  className?: string;
}) {
  const filters = [
    { key: "all" as ThemeFilter, label: "Semua" },
    ...EVENT_TYPES.filter((t) => themes.some((m) => m.eventTypes.includes(t))).map((t) => ({
      key: t as ThemeFilter,
      label: EVENT_INFO[t].label,
    })),
  ];
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as ThemeFilter)} className={className}>
      <TabsList aria-label="Filter tema" className="h-auto flex-wrap justify-center rounded-full">
        {filters.map((f) => (
          <TabsTrigger key={f.key} value={f.key} className="rounded-full px-4">
            {f.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

/** Kartu tema + filter jenis acara. "Coba tema" → /preview/{tema}. */
export function Showcase({ themes }: { themes: ThemeManifest[] }) {
  const [filter, setFilter] = useState<ThemeFilter>("all");
  const shown = themes.filter((t) => filter === "all" || t.eventTypes.includes(filter));
  return (
    <div>
      <ThemeFilterTabs
        value={filter}
        onChange={setFilter}
        themes={themes}
        className="items-center"
      />
      <ul className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-10">
        {shown.map((t) => (
          <li key={t.id} className="group w-[calc(50%-0.5rem)] sm:w-[220px]" data-theme-card={t.id}>
            <div className="mx-auto max-w-[220px]">
              <ThemeCard theme={t} />
              <Button asChild variant="outline" className="mt-4 w-full rounded-full bg-transparent">
                <Link
                  href={`/preview/${t.id}${eventQueryFor(t.eventTypes, filter === "all" ? null : filter)}`}
                >
                  Coba tema ini
                </Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
