import {
  Baby,
  Cake,
  Gem,
  GraduationCap,
  Heart,
  LayoutGrid,
  type LucideIcon,
  Moon,
  Sparkles,
  Users,
} from "lucide-react";

import type { SupportedEvent } from "@/lib/event-types";
import { cn } from "@/lib/utils";

/** Ikon per jenis acara (tab katalog & chip hero). */
export const EVENT_ICON: Record<SupportedEvent | "ALL", LucideIcon> = {
  WEDDING: Heart,
  LAMARAN: Gem,
  BIRTHDAY: Cake,
  AQIQAH: Baby,
  KHITANAN: Moon,
  SYUKURAN: Sparkles,
  REUNI: GraduationCap,
  KOMUNITAS: Users,
  ALL: LayoutGrid,
};

/** Gaya tab jenis acara (Home & /tema memakai yang sama). */
export const tabClass = (active: boolean) =>
  cn(
    "inline-flex h-10 shrink-0 snap-start items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
    active
      ? "bg-primary text-primary-foreground border-primary shadow-sm"
      : "bg-background/70 hover:bg-muted text-foreground",
  );

export function TabInner({
  type,
  label,
  count,
  active,
}: {
  type: SupportedEvent | "ALL";
  label: string;
  count?: number;
  active: boolean;
}) {
  const Icon = EVENT_ICON[type];
  return (
    <>
      <Icon className="size-4" aria-hidden />
      {label}
      {count !== undefined && (
        <span
          className={cn(
            "rounded-full px-1.5 text-[11px] tabular-nums",
            active ? "bg-white/20" : "bg-muted text-muted-foreground",
          )}
        >
          {count}
        </span>
      )}
    </>
  );
}

/** Chip kecil (harga / urutkan). */
export const smallChipClass = (active: boolean) =>
  cn(
    "inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-xs whitespace-nowrap transition-colors",
    active ? "bg-foreground text-background border-foreground" : "hover:bg-muted text-foreground",
  );
