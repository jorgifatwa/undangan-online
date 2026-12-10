"use client";

import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Preset = "7" | "30" | "90" | "custom";

const PRESETS = [
  { value: "7", label: "7 hari" },
  { value: "30", label: "30 hari" },
  { value: "90", label: "90 hari" },
] as const;

/**
 * Pilih periode (7/30/90 hari atau rentang tanggal) + isi yang bergantung pada
 * periode. Pindah periode di route yang sama tidak memicu loading.tsx, jadi
 * selama data baru dimuat: tombol yang dipilih langsung aktif, muncul
 * "Memuat data…", dan isi diredupkan (tidak diganti kerangka agar halaman
 * panjang tidak melompat).
 */
export function PeriodPicker({
  period,
  base,
  children,
}: {
  period: { preset: Preset; fromYmd: string; toYmd: string };
  base: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<Preset | null>(null);
  const [from, setFrom] = useState(period.fromYmd);
  const [to, setTo] = useState(period.toYmd);
  // Periode dari server berubah (mis. pilih "7 hari") → isian tanggal ikut
  const key = `${period.fromYmd}_${period.toYmd}`;
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) {
    setShownKey(key);
    setFrom(period.fromYmd);
    setTo(period.toYmd);
  }
  const active = pending && target ? target : period.preset;
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10); // WIB
  const rangeChanged = from !== period.fromYmd || to !== period.toYmd;
  const rangeValid = !!from && !!to && from <= to;

  const go = (preset: Preset, href: string) => {
    setTarget(preset);
    start(() => router.push(href, { scroll: false }));
  };

  return (
    <>
      <div className="bg-card flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border p-2 shadow-xs">
        <div role="group" aria-label="Periode cepat" className="flex gap-1">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              type="button"
              aria-pressed={active === p.value}
              onClick={() => active !== p.value && go(p.value, `${base}?p=${p.value}`)}
              className={cn(
                "focus-visible:ring-ring/50 inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3",
                active === p.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {pending && target === p.value && <Loader2 className="size-3.5 animate-spin" />}
              {p.label}
            </button>
          ))}
        </div>

        <span className="bg-border hidden h-6 w-px sm:block" aria-hidden />

        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (rangeValid) go("custom", `${base}?from=${from}&to=${to}`);
          }}
        >
          <div
            className={cn(
              "bg-background flex h-9 items-center gap-2 rounded-lg border px-2.5 text-sm transition-colors",
              active === "custom" && "border-primary ring-primary/15 ring-3",
            )}
          >
            <CalendarDays className="text-muted-foreground size-4 shrink-0" />
            <input
              type="date"
              value={from}
              max={to || today}
              onChange={(e) => setFrom(e.target.value)}
              aria-label="Dari tanggal"
              className="w-[7.5rem] bg-transparent tabular-nums outline-none"
            />
            <ArrowRight className="text-muted-foreground size-3.5 shrink-0" />
            <input
              type="date"
              value={to}
              min={from}
              max={today}
              onChange={(e) => setTo(e.target.value)}
              aria-label="Sampai tanggal"
              className="w-[7.5rem] bg-transparent tabular-nums outline-none"
            />
          </div>
          <Button
            type="submit"
            className="h-9"
            variant={rangeChanged ? "default" : "outline"}
            disabled={!rangeValid || (!rangeChanged && period.preset === "custom")}
          >
            {pending && target === "custom" && <Loader2 className="animate-spin" />}
            Terapkan
          </Button>
        </form>

        <span
          role="status"
          className={cn(
            "text-muted-foreground ml-auto items-center gap-1.5 pr-2 text-xs",
            pending ? "flex" : "hidden",
          )}
        >
          <Loader2 className="size-3.5 animate-spin" /> Memuat data…
        </span>
      </div>

      <div
        aria-busy={pending}
        className={cn(
          "space-y-8 transition-opacity duration-200",
          pending && "pointer-events-none opacity-45",
        )}
      >
        {children}
      </div>
    </>
  );
}
