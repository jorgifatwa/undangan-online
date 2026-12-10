import { cn } from "@/lib/utils";

/**
 * Gaya tab utama halaman (garis bawah tebal warna utama, ikon, badge jumlah) —
 * dipakai LinkTabs & tab Radix agar seragam. File biasa (bukan "use client")
 * supaya bisa diimpor komponen server.
 */
export const tabBarClass = "flex gap-1 overflow-x-auto border-b";

export const tabItemClass = (active: boolean) =>
  cn(
    "relative -mb-px inline-flex shrink-0 items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
    active
      ? "border-primary text-foreground"
      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
  );

export const tabCountClass = (active: boolean) =>
  cn(
    "rounded-full px-2 py-0.5 text-xs tabular-nums",
    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
  );

/** Versi untuk TabsTrigger Radix (status aktif dari atribut data-state). */
export const radixTabItemClass = cn(
  tabItemClass(false),
  "h-auto flex-none border-0 border-b-2 shadow-none after:hidden",
  "data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none",
);
