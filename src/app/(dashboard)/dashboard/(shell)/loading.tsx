import { Skeleton } from "@/components/ui/skeleton";

/**
 * Tampil seketika saat berpindah halaman admin (sidebar & header tetap) sampai
 * data halaman tujuan selesai dimuat — bentuknya meniru kerangka umum halaman
 * admin: judul, deret kartu angka, lalu tabel.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-8" role="status" aria-label="Memuat halaman">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3 rounded-xl border p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-32" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-xl border p-5">
        <div className="flex gap-3">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 w-32" />
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
