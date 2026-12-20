import type { Prisma } from "@prisma/client";
import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/PageHeader";
import { DataPagination } from "@/components/data/DataPagination";
import { DataToolbar } from "@/components/data/DataToolbar";
import { listParams } from "@/components/data/list-params";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import { siteConfig } from "@/lib/site";
import { commissionOf, voucherLabel } from "@/lib/vouchers";

import { NewVoucherButton, type VoucherFormValue } from "./VoucherDialog";
import { VoucherRowActions } from "./VoucherRowActions";

export const metadata: Metadata = { title: "Voucher & mitra" };

const STATUS = [
  { value: "aktif", label: "Aktif" },
  { value: "nonaktif", label: "Nonaktif" },
  { value: "habis", label: "Habis / kedaluwarsa" },
] as const;

/** "YYYY-MM-DD" menurut WIB (untuk isian tanggal & tampilan). */
const wibDay = (d: Date | null) =>
  d ? new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10) : "";
const fmtDay = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);

/** Admin: kode voucher pesanan website + rekap pesanan lunas & komisi mitra (WO / afiliasi). */
export default async function VoucherPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const { q, page, skip, take, one } = listParams(sp);
  const status = STATUS.some((s) => s.value === one("status")) ? one("status") : "";
  const partners = (
    await db.voucher.findMany({
      where: { partnerName: { not: null } },
      distinct: ["partnerName"],
      select: { partnerName: true },
      orderBy: { partnerName: "asc" },
    })
  ).map((p) => p.partnerName!);
  const partner = partners.includes(one("mitra")) ? one("mitra") : "";
  const now = new Date();

  const where: Prisma.VoucherWhereInput = {
    ...(partner ? { partnerName: partner } : {}),
    ...(status === "aktif"
      ? { active: true, OR: [{ validUntil: null }, { validUntil: { gte: now } }] }
      : status === "nonaktif"
        ? { active: false }
        : status === "habis"
          ? { validUntil: { lt: now } }
          : {}),
    ...(q
      ? {
          AND: [
            {
              OR: [
                { code: { contains: q.toUpperCase().replace(/\s+/g, "") } },
                { partnerName: { contains: q, mode: "insensitive" } },
                { note: { contains: q, mode: "insensitive" } },
              ],
            },
          ],
        }
      : {}),
  };

  const [vouchers, total, matchingIds] = await Promise.all([
    db.voucher.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
    db.voucher.count({ where }),
    db.voucher.findMany({ where, select: { id: true, commissionPercent: true } }),
  ]);
  const monthStart = new Date(`${wibDay(now).slice(0, 8)}01T00:00:00+07:00`);
  const ids = matchingIds.map((v) => v.id);
  const [paidAll, paidMonth] = await Promise.all([
    db.webOrder.groupBy({
      by: ["voucherId"],
      where: { status: "PAID", voucherId: { in: ids } },
      _count: true,
      _sum: { amount: true, discount: true },
    }),
    db.webOrder.groupBy({
      by: ["voucherId"],
      where: { status: "PAID", voucherId: { in: ids }, paidAt: { gte: monthStart } },
      _count: true,
      _sum: { amount: true },
    }),
  ]);
  const pct = new Map(matchingIds.map((v) => [v.id, v.commissionPercent]));
  const statOf = (id: string) => {
    const a = paidAll.find((p) => p.voucherId === id);
    const m = paidMonth.find((p) => p.voucherId === id);
    return {
      orders: a?._count ?? 0,
      paid: a?._sum.amount ?? 0,
      discount: a?._sum.discount ?? 0,
      commission: commissionOf(a?._sum.amount ?? 0, pct.get(id)),
      monthCommission: commissionOf(m?._sum.amount ?? 0, pct.get(id)),
    };
  };
  const sum = ids.map(statOf).reduce(
    (t, s) => ({
      orders: t.orders + s.orders,
      paid: t.paid + s.paid,
      discount: t.discount + s.discount,
      commission: t.commission + s.commission,
      monthCommission: t.monthCommission + s.monthCommission,
    }),
    { orders: 0, paid: 0, discount: 0, commission: 0, monthCommission: 0 },
  );

  return (
    <>
      <PageHeader
        title="Voucher & mitra"
        description="Kode potongan untuk pesanan website. Bagikan link voucher ke mitra (WO / afiliasi): kodenya terpasang otomatis saat calon pembeli memesan."
        actions={<NewVoucherButton />}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4" data-voucher-summary>
        {[
          ["Pesanan lunas", String(sum.orders)],
          ["Total dibayar", formatRupiah(sum.paid)],
          ["Total potongan", formatRupiah(sum.discount)],
          [
            "Komisi mitra",
            `${formatRupiah(sum.commission)}`,
            `bulan ini ${formatRupiah(sum.monthCommission)}`,
          ],
        ].map(([label, value, sub]) => (
          <Card key={label} className="py-4">
            <CardContent className="px-4">
              <p className="text-muted-foreground text-xs">{label}</p>
              <p className="font-heading text-xl tabular-nums">{value}</p>
              {sub && <p className="text-muted-foreground text-xs">{sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent>
          <DataToolbar
            className="mb-4"
            searchPlaceholder="Cari kode, mitra, catatan"
            filters={[
              { key: "status", label: "Status", allLabel: "Semua status", options: [...STATUS] },
              {
                key: "mitra",
                label: "Mitra",
                allLabel: "Semua mitra",
                options: partners.map((p) => ({ value: p, label: p })),
              },
            ]}
          />
          {vouchers.length === 0 ? (
            <p className="text-muted-foreground py-10 text-center text-sm">
              {q || status || partner ? "Tidak ada voucher yang cocok." : "Belum ada voucher."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead className="hidden md:table-cell">Mitra</TableHead>
                  <TableHead className="hidden lg:table-cell">Berlaku</TableHead>
                  <TableHead className="text-right">Lunas</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Komisi</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {vouchers.map((v) => {
                  const s = statOf(v.id);
                  const expired = !!v.validUntil && v.validUntil < now;
                  const full = v.quota != null && v.usedCount >= v.quota;
                  const badge = !v.active
                    ? { label: "Nonaktif", className: "bg-muted text-muted-foreground" }
                    : expired
                      ? { label: "Kedaluwarsa", className: "bg-muted text-muted-foreground" }
                      : full
                        ? { label: "Kuota habis", className: "bg-amber-100 text-amber-900" }
                        : { label: "Aktif", className: "bg-emerald-100 text-emerald-900" };
                  const form: VoucherFormValue = {
                    id: v.id,
                    code: v.code,
                    kind: v.kind,
                    value: v.value,
                    maxDiscount: v.maxDiscount,
                    minAmount: v.minAmount,
                    quota: v.quota,
                    validFrom: wibDay(v.validFrom),
                    validUntil: wibDay(v.validUntil),
                    partnerName: v.partnerName ?? "",
                    partnerContact: v.partnerContact ?? "",
                    commissionPercent: v.commissionPercent,
                    note: v.note ?? "",
                  };
                  return (
                    <TableRow key={v.id} data-voucher-row={v.code}>
                      <TableCell className="align-top whitespace-normal">
                        <p className="font-mono font-medium">{v.code}</p>
                        <p className="text-muted-foreground text-xs">
                          {voucherLabel(v)}
                          {v.minAmount ? ` · min. ${formatRupiah(v.minAmount)}` : ""}
                        </p>
                        {v.note && <p className="text-muted-foreground text-xs">{v.note}</p>}
                      </TableCell>
                      <TableCell className="hidden align-top whitespace-normal md:table-cell">
                        {v.partnerName ? (
                          <>
                            <p>{v.partnerName}</p>
                            <p className="text-muted-foreground text-xs">
                              Komisi {v.commissionPercent ?? 0}%
                              {v.partnerContact && ` · ${v.partnerContact}`}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden align-top text-xs whitespace-normal lg:table-cell">
                        {v.validFrom || v.validUntil ? (
                          <p>
                            {v.validFrom ? fmtDay(v.validFrom) : "…"} –{" "}
                            {v.validUntil ? fmtDay(v.validUntil) : "…"}
                          </p>
                        ) : (
                          <p>Tanpa batas waktu</p>
                        )}
                        <p>
                          Terpakai {v.usedCount}
                          {v.quota != null ? ` / ${v.quota}` : ""}
                        </p>
                      </TableCell>
                      <TableCell className="text-right align-top tabular-nums">
                        <p className="font-medium">{s.orders}</p>
                        <p className="text-muted-foreground text-xs">{formatRupiah(s.paid)}</p>
                      </TableCell>
                      <TableCell className="hidden text-right align-top tabular-nums sm:table-cell">
                        {v.partnerName ? (
                          <>
                            <p className="font-medium">{formatRupiah(s.commission)}</p>
                            <p className="text-muted-foreground text-xs">
                              bln ini {formatRupiah(s.monthCommission)}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="secondary" className={badge.className}>
                          {badge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right align-top">
                        <VoucherRowActions
                          voucher={form}
                          active={v.active}
                          shareUrl={`${siteConfig.appUrl}/tema?voucher=${v.code}`}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
          <DataPagination
            basePath="/dashboard/voucher"
            params={sp}
            page={page}
            total={total}
            unit="voucher"
          />
        </CardContent>
      </Card>
    </>
  );
}
