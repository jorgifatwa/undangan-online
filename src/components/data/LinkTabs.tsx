"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { tabBarClass, tabCountClass, tabItemClass } from "./tab-styles";

export interface LinkTab {
  value: string;
  label: string;
  href: string;
  /** Elemen ikon (mis. <Users />) — bukan komponen, agar bisa dikirim dari komponen server. */
  icon?: ReactNode;
  count?: number;
}

/**
 * Tab berbasis URL (?tab=…) untuk halaman server. Pindah tab di route yang
 * sama tidak memicu loading.tsx, jadi di sini: tab yang diklik langsung aktif
 * (ikon berputar) dan isinya diganti kerangka sampai halaman baru selesai.
 */
export function LinkTabs({
  tabs,
  value,
  children,
  label,
}: {
  tabs: LinkTab[];
  value: string;
  children: ReactNode;
  label: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<string | null>(null);
  const shown = pending && target ? target : value;

  return (
    <div className="space-y-6">
      <nav aria-label={label} className={tabBarClass}>
        {tabs.map((t) => {
          const active = t.value === shown;
          return (
            <Link
              key={t.value}
              href={t.href}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={tabItemClass(active)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                if (t.value === shown) return;
                setTarget(t.value);
                start(() => router.push(t.href, { scroll: false }));
              }}
            >
              {pending && target === t.value ? (
                <Loader2 className="size-4 animate-spin" aria-label="Memuat" />
              ) : (
                t.icon
              )}
              {t.label}
              {t.count !== undefined && <span className={tabCountClass(active)}>{t.count}</span>}
            </Link>
          );
        })}
      </nav>
      {pending ? (
        <div className="space-y-3 rounded-xl border p-5" role="status" aria-label="Memuat">
          <div className="flex gap-3">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-40" />
          </div>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
