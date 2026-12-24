"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Baris chip yang bisa digeser (HP). Saat dimuat, chip aktif
 * ([aria-current] / [aria-selected=true]) digeser ke dalam layar agar tab
 * yang dipilih (mis. "Komunitas" di ujung kanan) tetap terlihat.
 */
export function ScrollRow({
  children,
  className,
  label,
  role = "navigation",
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
  role?: "navigation" | "tablist" | "group";
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"],[aria-selected="true"]');
    if (!row || !active) return;
    const left = active.offsetLeft - row.offsetLeft - 16;
    if (left > 0 && active.offsetLeft + active.offsetWidth > row.clientWidth) row.scrollLeft = left;
  }, []);
  return (
    <div
      ref={ref}
      role={role}
      aria-label={label}
      className={cn("no-scrollbar flex snap-x scroll-px-4 gap-2 overflow-x-auto", className)}
    >
      {children}
    </div>
  );
}
