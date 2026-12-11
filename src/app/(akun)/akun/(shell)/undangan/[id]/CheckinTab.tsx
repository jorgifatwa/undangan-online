"use client";

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Loader2,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  Send,
  Tablet,
  UserPlus,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { ClientPagination } from "@/components/data/ClientPagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { waLink } from "@/lib/invitations/share";
import { cn } from "@/lib/utils";

import { buyCheckinAction, checkinListAction, setCheckinPinAction } from "../../../checkin-actions";

interface Row {
  key: string;
  name: string;
  group: string | null;
  kind: "PERSONAL" | "PAPER";
  self: boolean;
  desk: boolean;
  checkedInAt: string | null;
}
type Filter = "semua" | "hadir" | "belum" | "dadakan";

const PAGE = 20;
const jam = (iso: string) =>
  new Date(iso)
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    .replace(".", ":");
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

function asal(r: Row) {
  if (r.desk) return "Tamu dadakan (meja tamu)";
  if (r.group) return r.group;
  return r.kind === "PAPER" ? "Undangan cetak" : "—";
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    const s = String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = "﻿" + rows.map((r) => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Tab Check-in (Buku Tamu Digital) di akun pembeli: beli add-on, atur PIN
 * panitia, bagikan link halaman panitia, rekap kedatangan + CSV.
 */
export function CheckinTab(props: {
  invitationId: string;
  slug: string;
  enabled: boolean;
  live: boolean;
  pinSet: boolean;
  priceLabel: string;
  deskUrl: string;
  /** Pembayaran yang belum selesai (lanjutkan, bukan tagihan baru). */
  pendingPayUrl: string | null;
  names: string;
  /** Tema & warna undangan ini: tautan contoh memakai tampilannya. */
  themeId: string;
  variantId: string | null;
}) {
  return props.enabled ? <Active {...props} /> : <Offer {...props} />;
}

function Offer({
  invitationId,
  live,
  priceLabel,
  pendingPayUrl,
  themeId,
  variantId,
}: Parameters<typeof CheckinTab>[0]) {
  const v = variantId ? `&variant=${encodeURIComponent(variantId)}` : "";
  const w = variantId ? `&warna=${encodeURIComponent(variantId)}` : "";
  const router = useRouter();
  const [busy, start] = useTransition();
  const buy = () =>
    start(async () => {
      const r = await buyCheckinAction(invitationId);
      if (!r.ok) return void toast.error(r.error);
      if (r.redirectUrl) window.location.assign(r.redirectUrl);
      else {
        toast.success("Buku Tamu Digital aktif.");
        router.refresh();
      }
    });
  const points = [
    { icon: QrCode, text: "Tiap tamu mendapat QR pribadi di undangannya — di semua tema." },
    { icon: ScanLine, text: "Panitia memindai QR dengan HP sendiri, tanpa aplikasi tambahan." },
    { icon: UserPlus, text: "Tamu tanpa QR? Cari namanya, atau catat sebagai tamu dadakan." },
    {
      icon: Tablet,
      text: "Mode kiosk: tablet di meja, tamu memindai sendiri & disambut namanya.",
    },
    { icon: Users, text: "Rekap kedatangan langsung terlihat di sini & bisa diunduh (CSV)." },
  ];
  return (
    <Card data-checkin-offer>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="font-heading text-xl font-normal">
            Buku Tamu Digital (QR Check-in)
          </CardTitle>
          <Badge variant="secondary">Add-on</Badge>
        </div>
        <CardDescription>
          Meja penerima tamu tanpa buku tulis: tamu menunjukkan QR, panitia memindai, kehadiran
          tercatat otomatis.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <ul className="grid gap-3">
          {points.map((p) => (
            <li key={p.text} className="flex items-start gap-3 text-sm">
              <span className="bg-sand text-primary grid size-8 shrink-0 place-items-center rounded-lg">
                <p.icon className="size-4" />
              </span>
              <span className="pt-1.5">{p.text}</span>
            </li>
          ))}
          <li className="text-muted-foreground pt-1 text-sm" data-checkin-demo-links>
            Lihat contohnya dengan tema undangan Anda:{" "}
            <a
              href={`/preview/${themeId}?checkin=1&to=Budi%20Santoso${v}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-4"
            >
              QR di undangan
            </a>{" "}
            ·{" "}
            <a
              href={`/checkin/demo?tema=${themeId}${w}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-4"
            >
              halaman penerima tamu &amp; mode kiosk
            </a>{" "}
            ·{" "}
            <a
              href="/buku-tamu"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-4"
              data-checkin-guide
            >
              cara kerjanya
            </a>
          </li>
        </ul>
        <div className="bg-sand/60 grid gap-3 rounded-2xl border p-5 text-center md:min-w-64">
          <p className="font-heading text-3xl tabular-nums">{priceLabel}</p>
          <p className="text-muted-foreground -mt-2 text-xs">sekali bayar untuk undangan ini</p>
          {pendingPayUrl ? (
            <Button asChild className="rounded-full">
              <a href={pendingPayUrl}>Lanjutkan pembayaran</a>
            </Button>
          ) : (
            <Button className="rounded-full" onClick={buy} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Aktifkan sekarang
            </Button>
          )}
          {!live && (
            <p className="text-muted-foreground text-xs">QR tamu tampil setelah undangan tayang.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Active({
  invitationId,
  slug,
  pinSet,
  deskUrl,
  names,
  live,
}: Parameters<typeof CheckinTab>[0]) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [savingPin, startPin] = useTransition();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loading, startLoad] = useTransition();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    () =>
      startLoad(async () => {
        const r = await checkinListAction(invitationId);
        if (!r.ok) return void toast.error(r.error);
        setRows(r.guests);
      }),
    [invitationId],
  );
  useEffect(() => {
    load();
    // diperbarui berkala selama acara berlangsung (tab terlihat)
    const t = window.setInterval(() => !document.hidden && load(), 30_000);
    return () => window.clearInterval(t);
  }, [load]);

  const savePin = () =>
    startPin(async () => {
      const r = await setCheckinPinAction(invitationId, pin);
      if (!r.ok) return void toast.error(r.error);
      toast.success(pinSet ? "PIN diganti. HP panitia perlu masuk lagi." : "PIN panitia disimpan.");
      setPin("");
      router.refresh();
    });

  const copy = async () => {
    await navigator.clipboard.writeText(deskUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  const waMessage = `Halo, terima kasih sudah membantu menjadi penerima tamu di acara ${names}.\n\nBuka halaman penerima tamu ini di HP saat acara:\n${deskUrl}\n\nPIN akan saya kirim terpisah. Pindai QR tamu dengan tombol "Scan QR Tamu"; tamu tanpa QR bisa dicari namanya.`;

  const list = useMemo(() => rows ?? [], [rows]);
  const hadir = list.filter((r) => r.checkedInAt).length;
  const dadakan = list.filter((r) => r.desk).length;
  const filtered = useMemo(() => {
    const nq = norm(q);
    return list
      .filter((r) =>
        filter === "hadir"
          ? r.checkedInAt
          : filter === "belum"
            ? !r.checkedInAt
            : filter === "dadakan"
              ? r.desk
              : true,
      )
      .filter((r) => !nq || norm(r.name).includes(nq) || norm(r.group ?? "").includes(nq))
      .sort(
        (a, b) =>
          (b.checkedInAt ?? "").localeCompare(a.checkedInAt ?? "") ||
          a.name.localeCompare(b.name, "id"),
      );
  }, [list, q, filter]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const curPage = Math.min(page, pages);
  const shown = filtered.slice((curPage - 1) * PAGE, curPage * PAGE);

  const exportCsv = () =>
    downloadCsv(`kedatangan-${slug}.csv`, [
      ["Nama", "Asal / grup", "Status", "Jam datang"],
      ...filtered.map((r) => [
        r.name,
        asal(r),
        r.checkedInAt ? "Hadir" : "Belum hadir",
        r.checkedInAt ? new Date(r.checkedInAt).toLocaleString("id-ID") : "",
      ]),
    ]);

  return (
    <div className="grid gap-4" data-checkin-active>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2 text-xl font-normal">
              <ScanLine className="text-primary size-5" /> Halaman penerima tamu
            </CardTitle>
            <CardDescription>
              Bagikan ke panitia. Dibuka di HP saat acara, lalu masuk dengan PIN.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="bg-muted/50 flex items-center gap-2 rounded-xl border p-2 pl-3">
              <span className="min-w-0 flex-1 truncate text-sm font-medium" data-desk-url>
                {deskUrl.replace(/^https?:\/\//, "")}
              </span>
              <Button size="sm" variant="outline" onClick={copy}>
                {copied ? <Check /> : <Copy />} {copied ? "Tersalin" : "Salin"}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={deskUrl} target="_blank" rel="noreferrer">
                  <ExternalLink /> Buka halaman panitia
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={waLink(waMessage)} target="_blank" rel="noreferrer">
                  <Send /> Kirim ke panitia (WhatsApp)
                </a>
              </Button>
            </div>
            {!live && (
              <p className="text-muted-foreground text-xs">
                Halaman panitia & QR tamu aktif setelah undangan tayang.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2 text-xl font-normal">
              <KeyRound className="text-primary size-5" /> PIN panitia
              {pinSet ? (
                <Badge className="bg-emerald-100 text-emerald-900">Sudah diatur</Badge>
              ) : (
                <Badge variant="destructive">Belum diatur</Badge>
              )}
            </CardTitle>
            <CardDescription>
              6 angka. Kirim ke panitia terpisah dari link. Mengganti PIN membuat semua HP panitia
              harus masuk lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                savePin();
              }}
            >
              <Input
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="off"
                placeholder={pinSet ? "PIN baru (6 angka)" : "6 angka, mis. 482915"}
                aria-label="PIN panitia"
                className={cn("w-52", pin && "tracking-[0.3em]")}
                name="checkin-pin"
              />
              <Button type="submit" disabled={pin.length !== 6 || savingPin}>
                {savingPin && <Loader2 className="animate-spin" />}
                {pinSet ? "Ganti PIN" : "Simpan PIN"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl font-normal">Rekap kedatangan</CardTitle>
          <CardDescription>
            <span className="text-foreground font-medium tabular-nums" data-checkin-summary>
              {rows ? `${hadir} dari ${list.length} tamu sudah hadir` : "Memuat…"}
            </span>
            {dadakan > 0 && ` · ${dadakan} tamu dadakan`}. Diperbarui otomatis tiap 30 detik.
          </CardDescription>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <div className="relative min-w-52 flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama atau grup…"
                aria-label="Cari tamu"
                className="pl-8"
              />
            </div>
            <Select
              value={filter}
              onValueChange={(v) => {
                setFilter(v as Filter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-44" aria-label="Filter kedatangan">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua tamu</SelectItem>
                <SelectItem value="hadir">Sudah hadir</SelectItem>
                <SelectItem value="belum">Belum hadir</SelectItem>
                <SelectItem value="dadakan">Tamu dadakan</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={load}
              aria-label="Muat ulang"
              disabled={loading}
            >
              <RefreshCw className={loading ? "animate-spin" : undefined} />
            </Button>
            <Button variant="outline" onClick={exportCsv} disabled={!rows?.length}>
              <Download /> Unduh CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!rows ? (
            <div className="grid gap-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead className="hidden sm:table-cell">Asal / grup</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Jam</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((r) => (
                    <TableRow key={r.key}>
                      <TableCell className="max-w-48 truncate font-medium">{r.name}</TableCell>
                      <TableCell className="text-muted-foreground hidden max-w-56 truncate sm:table-cell">
                        {asal(r)}
                      </TableCell>
                      <TableCell>
                        {r.checkedInAt ? (
                          <Badge className="bg-emerald-100 text-emerald-900">Hadir</Badge>
                        ) : (
                          <Badge variant="outline">Belum</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {r.checkedInAt ? jam(r.checkedInAt) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                  {shown.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-muted-foreground py-8 text-center">
                        {list.length === 0
                          ? "Belum ada tamu di daftar. Tamu dari link grup/umum & tamu dadakan muncul di sini."
                          : "Tidak ada tamu yang cocok."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <ClientPagination
                page={curPage}
                total={filtered.length}
                pageSize={PAGE}
                onPage={setPage}
                unit="tamu"
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
