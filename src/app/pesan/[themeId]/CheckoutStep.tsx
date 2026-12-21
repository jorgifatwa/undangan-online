"use client";

import { useEffect, useRef, useState } from "react";

import type { SupportedEvent } from "@/lib/event-types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmailSuggestion } from "@/components/forms/EmailSuggestion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ThemeManifest } from "@/themes/types";

import { sendVisit } from "@/components/analytics/VisitBeacon";

import { deletePendingMusic, isBlobUrl, tagPendingMusic } from "@/lib/upload/pending-music";
import { captureVoucherFromUrl, forgetVoucher, recallVoucher } from "@/lib/vouchers/client";

import { checkVoucherAction, createWebOrderAction } from "../actions";
import { readOrderDraft, rememberOrder } from "./order-storage";

/**
 * Langkah terakhir pemesanan website: ringkasan tema + harga, data pemesan,
 * lalu "Pesan & bayar" → halaman pembayaran Midtrans.
 */
export function CheckoutStep({
  eventType,
  defaultThemeId,
  themes,
  flushSave,
  paymentReady,
  simulation,
}: {
  eventType: SupportedEvent;
  /** Tema awal (bila belum ada isian tersimpan di browser). */
  defaultThemeId: string;
  themes: ThemeManifest[];
  flushSave: () => Promise<boolean>;
  paymentReady: boolean;
  simulation: boolean;
}) {
  const [themeId, setThemeId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // voucher: potongan dari server; dicek ulang saat pesanan dibuat
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucher, setVoucher] = useState<{ code: string; discount: number; total: number } | null>(
    null,
  );
  const [voucherMsg, setVoucherMsg] = useState<string | null>(null);
  const [voucherBusy, setVoucherBusy] = useState(false);

  useEffect(() => {
    setThemeId(readOrderDraft(eventType)?.themeId ?? defaultThemeId);
  }, [eventType, defaultThemeId]);
  const theme = themes.find((t) => t.id === themeId);
  const total = voucher ? voucher.total : theme?.price;

  const applyVoucher = async (code: string, silent = false) => {
    if (!themeId || !code.trim()) return;
    setVoucherBusy(true);
    setVoucherMsg(null);
    const r = await checkVoucherAction(themeId, code).catch(() => null);
    setVoucherBusy(false);
    if (r?.ok) {
      setVoucher({ code: r.code, discount: r.discount, total: r.total });
      setVoucherInput(r.code);
      setVoucherOpen(true);
    } else {
      setVoucher(null);
      if (silent) forgetVoucher();
      else setVoucherMsg(r?.error ?? "Gagal memeriksa voucher. Coba lagi.");
    }
  };

  // kode dari link mitra (?voucher=) atau tersimpan sebelumnya → pasang otomatis
  useEffect(() => {
    if (!themeId) return;
    const code = captureVoucherFromUrl() ?? recallVoucher();
    if (code) void applyVoucher(code, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sekali per tema
  }, [themeId]);

  const submit = async () => {
    // bukan <form> (berada di dalam form editor) → validasi bawaan dipanggil manual
    const invalid = [...(box.current?.querySelectorAll("input") ?? [])].find(
      (i) => !i.checkValidity(),
    );
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    setBusy(true);
    setError(null);
    if (!(await flushSave())) {
      setBusy(false);
      setError("Masih ada isian yang belum valid. Periksa langkah sebelumnya.");
      return;
    }
    const d = readOrderDraft(eventType);
    if (!d) {
      setBusy(false);
      setError("Isian tidak ditemukan di browser. Muat ulang halaman.");
      return;
    }
    // Lagu sendiri masih di browser (blob URL) → pesanan memakai musik bawaan;
    // lagunya diunggah otomatis saat link khusus dibuka di browser ini.
    const music = d.data.music as { tracks?: { url?: string }[] } | undefined;
    const ownSong = isBlobUrl(music?.tracks?.[0]?.url);
    const data = ownSong ? { ...d.data, music: undefined } : d.data;
    const r = await createWebOrderAction({
      themeId: d.themeId,
      colorVariant: d.variantId,
      eventType,
      data,
      buyer: { name, email, phone },
      voucherCode: voucher?.code ?? null,
    }).catch(() => null);
    if (!r || !r.ok) {
      setBusy(false);
      setError(r?.error ?? "Gagal membuat pesanan. Periksa koneksi lalu coba lagi.");
      return;
    }
    rememberOrder(r.orderId, r.viewKey, eventType);
    if (ownSong) await tagPendingMusic(eventType, r.orderId);
    else await deletePendingMusic(eventType);
    sendVisit("pesan_bayar");
    window.location.href = r.redirectUrl;
  };

  return (
    <section className="space-y-6">
      <p className="text-muted-foreground text-sm leading-relaxed">
        Periksa pratinjau undangan. Setelah pembayaran berhasil, kami kirim{" "}
        <strong className="text-foreground">link khusus</strong> ke email Anda untuk mengunggah
        foto, memilih alamat undangan, dan menayangkannya.
      </p>
      <div className="bg-muted/60 space-y-1.5 rounded-xl px-4 py-3 text-sm">
        <div className="flex items-center justify-between">
          <span>Undangan tema {theme?.name ?? "…"}</span>
          <strong
            className={cn(
              "font-heading text-xl font-normal",
              voucher && "text-muted-foreground text-base line-through",
            )}
            data-testid="order-price"
          >
            {theme ? formatRupiah(theme.price) : "…"}
          </strong>
        </div>
        {voucher && (
          <>
            <div className="flex items-center justify-between text-emerald-700">
              <span>Voucher {voucher.code}</span>
              <span data-testid="order-discount">−{formatRupiah(voucher.discount)}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-1.5">
              <span className="font-medium">Total bayar</span>
              <strong className="font-heading text-xl font-normal" data-testid="order-total">
                {formatRupiah(voucher.total)}
              </strong>
            </div>
          </>
        )}
      </div>
      <div className="text-sm" data-voucher>
        {!voucherOpen ? (
          <button
            type="button"
            className="text-primary underline underline-offset-4"
            onClick={() => setVoucherOpen(true)}
          >
            Punya kode voucher?
          </button>
        ) : (
          <div className="grid gap-2">
            <Label htmlFor="voucher-code">Kode voucher</Label>
            <div className="flex gap-2">
              <Input
                id="voucher-code"
                value={voucherInput}
                onChange={(e) => {
                  setVoucherInput(e.target.value.toUpperCase());
                  setVoucherMsg(null);
                }}
                onKeyDown={(e) => {
                  // di dalam form editor: Enter jangan mengirim form
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void applyVoucher(voucherInput);
                  }
                }}
                maxLength={24}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder="mis. WOMELATI10"
                disabled={!!voucher}
              />
              {voucher ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setVoucher(null);
                    setVoucherInput("");
                    forgetVoucher();
                  }}
                >
                  Hapus
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  disabled={voucherBusy || !voucherInput.trim()}
                  onClick={() => void applyVoucher(voucherInput)}
                >
                  {voucherBusy ? "Memeriksa…" : "Pakai"}
                </Button>
              )}
            </div>
            {voucherMsg && (
              <p role="alert" className="text-destructive text-xs">
                {voucherMsg}
              </p>
            )}
            {voucher && (
              <p className="text-xs text-emerald-700">
                Hemat {formatRupiah(voucher.discount)} dengan voucher {voucher.code}.
              </p>
            )}
          </div>
        )}
      </div>
      <div ref={box} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="buyer-name">Nama pemesan</Label>
          <Input
            id="buyer-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="buyer-email">Email</Label>
          <Input
            id="buyer-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <EmailSuggestion value={email} onAccept={setEmail} />
          <p className="text-muted-foreground text-xs">
            Link khusus, bukti pesanan & data login akun dikirim ke email ini — pastikan benar.
          </p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="buyer-phone">No. WhatsApp (opsional)</Label>
          <Input
            id="buyer-phone"
            name="phone"
            inputMode="tel"
            placeholder="08…"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
          />
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        {!paymentReady && (
          <Alert>
            <AlertDescription>
              Pembayaran online belum aktif. Silakan hubungi kami lewat WhatsApp.
            </AlertDescription>
          </Alert>
        )}
        <Button
          type="button"
          size="lg"
          className="h-11"
          onClick={() => void submit()}
          data-testid="order-submit"
          disabled={busy || !paymentReady || !theme}
        >
          {busy
            ? "Memproses…"
            : `Pesan & bayar${total !== undefined ? ` ${formatRupiah(total)}` : ""}`}
        </Button>
        {simulation && (
          <p className="text-muted-foreground text-center text-[11px]">
            Mode development tanpa Midtrans: pembayaran bisa disimulasikan di halaman berikutnya.
          </p>
        )}
      </div>
    </section>
  );
}
