"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { PAGE_SIZE, pageList } from "./list-params";
import { useBusyCard } from "./use-busy-card";

/**
 * Pagination tabel server (shadcn Pagination) — tautan mempertahankan
 * parameter pencarian & filter. Klik ditangani di sisi klien (tanpa memuat
 * ulang seluruh halaman) dan tabel diredupkan selama halaman baru dimuat.
 */
export function DataPagination({
  basePath,
  params,
  page,
  total,
  pageSize = PAGE_SIZE,
  unit = "data",
}: {
  basePath: string;
  params: Record<string, string | string[] | undefined>;
  page: number;
  total: number;
  pageSize?: number;
  unit?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      const val = Array.isArray(v) ? v[0] : v;
      if (val && k !== "page") sp.set(k, val);
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const router = useRouter();
  const [pending, start] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  useBusyCard(root, pending);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div
      ref={root}
      className="flex flex-wrap items-center justify-between gap-3 pt-4"
      onClickCapture={(e) => {
        const a = (e.target as HTMLElement).closest("a");
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (a.getAttribute("aria-disabled") === "true" || a.dataset.active === "true") return;
        const href = a.getAttribute("href");
        if (href) start(() => router.push(href, { scroll: false }));
      }}
    >
      <p className="text-muted-foreground text-xs tabular-nums">
        {total === 0 ? `0 ${unit}` : `${from}–${to} dari ${total} ${unit}`}
      </p>
      {pages > 1 && (
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                text="Sebelumnya"
                href={href(Math.max(1, page - 1))}
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-40" : ""}
              />
            </PaginationItem>
            {pageList(page, pages).map((p, i) =>
              p === "…" ? (
                <PaginationItem key={`e${i}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink href={href(p)} isActive={p === page}>
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}
            <PaginationItem>
              <PaginationNext
                text="Berikutnya"
                href={href(Math.min(pages, page + 1))}
                aria-disabled={page >= pages}
                className={page >= pages ? "pointer-events-none opacity-40" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
