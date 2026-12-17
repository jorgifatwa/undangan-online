"use client";

import { Download, ScanLine, Smartphone, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Halaman bayar QRIS buatan sendiri: QR digambar di browser dari qr_string
 * Midtrans (library dimuat hanya di sini) — atau, bila Midtrans hanya memberi
 * gambar (kanal QRIS/GoPay), gambar QR itu ditampilkan di bingkai yang sama —
 * hitung mundur, unduh/simpan QR untuk bayar dari HP yang sama, dan cara bayar.
 * Status dicek ulang oleh OrderResult.
 */
export function QrisPanel({
  orderId,
  amount,
  themeName,
  qr,
}: {
  orderId: string;
  amount: number;
  themeName: string;
  qr: {
    string: string | null;
    imageUrl: string | null;
    expiresAt: string;
    sandboxImageUrl: string | null;
  };
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [png, setPng] = useState<string | null>(null);
  const [left, setLeft] = useState(() => new Date(qr.expiresAt).getTime() - Date.now());

  useEffect(() => {
    let alive = true;
    const text = qr.string;
    if (!text) return;
    void import("qrcode").then(async (QR) => {
      if (!alive || !canvas.current) return;
      const opts = { margin: 1, errorCorrectionLevel: "M" as const };
      await QR.toCanvas(canvas.current, text, { ...opts, width: 264 });
      // versi unduhan: lebih besar & berbingkai putih agar mudah dipindai dari galeri
      setPng(await QR.toDataURL(text, { ...opts, width: 720, margin: 3 }));
    });
    return () => {
      alive = false;
    };
  }, [qr.string]);

  useEffect(() => {
    const end = new Date(qr.expiresAt).getTime();
    const t = window.setInterval(() => setLeft(end - Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [qr.expiresAt]);

  const expired = left <= 0;
  const mins = Math.max(0, Math.floor(left / 60000));
  const secs = Math.max(0, Math.floor((left % 60000) / 1000));

  return (
    <div className="text-left">
      <h1 className="font-heading text-center text-3xl">Bayar dengan QRIS</h1>
      <p className="text-muted-foreground mt-2 text-center text-sm">
        Tema {themeName} · <span className="font-mono text-xs">{orderId}</span>
      </p>
      <p
        className="font-heading text-primary mt-3 text-center text-4xl tabular-nums"
        data-testid="qris-amount"
      >
        {formatRupiah(amount)}
      </p>

      <div className="relative mx-auto mt-5 w-fit rounded-3xl border bg-white p-4 shadow-[0_20px_50px_-30px_rgb(80_40_20/0.45)]">
        <div className="mb-2 flex items-center justify-between gap-6 px-1">
          <span className="text-[13px] font-extrabold tracking-tight text-neutral-900">QRIS</span>
          <span className="text-[10px] font-medium text-neutral-500">
            Semua e-wallet & m-banking
          </span>
        </div>
        {qr.string ? (
          <canvas
            ref={canvas}
            width={264}
            height={264}
            aria-label="Kode QRIS pembayaran"
            role="img"
            data-testid="qris-canvas"
            className={cn(expired && "opacity-15 blur-[2px]")}
            style={{ width: 264, height: 264 }}
          />
        ) : (
          // gambar QR dari Midtrans (kanal QRIS/GoPay) — bukan aset statis, jadi <img> biasa
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qr.imageUrl ?? ""}
            width={264}
            height={264}
            alt="Kode QRIS pembayaran"
            data-testid="qris-image"
            className={cn("object-contain", expired && "opacity-15 blur-[2px]")}
            style={{ width: 264, height: 264 }}
          />
        )}
        {expired && (
          <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm font-semibold">
            QR sudah kedaluwarsa
          </p>
        )}
      </div>

      <p
        className={`mt-4 flex items-center justify-center gap-1.5 text-sm ${expired ? "text-destructive" : "text-muted-foreground"}`}
        aria-live="polite"
      >
        <Timer className="size-4" />
        {expired ? (
          "Waktu bayar habis"
        ) : (
          <>
            Bayar dalam{" "}
            <span className="text-foreground font-semibold tabular-nums">
              {pad(mins)}:{pad(secs)}
            </span>
          </>
        )}
      </p>

      {!expired && png && (
        <Button asChild variant="outline" className="mt-4 h-11 w-full rounded-full">
          <a href={png} download={`QRIS-${orderId}.png`}>
            <Download /> Unduh QR
          </a>
        </Button>
      )}
      {!expired && !qr.string && qr.imageUrl && (
        <Button asChild variant="outline" className="mt-4 h-11 w-full rounded-full">
          {/* gambar dari domain Midtrans: atribut download diabaikan browser, jadi dibuka
              di tab baru untuk disimpan (tekan lama → simpan gambar) */}
          <a href={qr.imageUrl} target="_blank" rel="noreferrer">
            <Download /> Buka & simpan QR
          </a>
        </Button>
      )}

      <ol className="bg-sand/60 mt-5 space-y-3 rounded-2xl p-4 text-sm">
        <li className="flex gap-3">
          <ScanLine className="text-primary mt-0.5 size-4 shrink-0" />
          <span>
            Buka GoPay, OVO, DANA, ShopeePay, LinkAja, atau m-banking, lalu pilih{" "}
            <b>Scan / Bayar QRIS</b>.
          </span>
        </li>
        <li className="flex gap-3">
          <Smartphone className="text-primary mt-0.5 size-4 shrink-0" />
          <span>
            Memesan dari HP ini?{" "}
            {qr.string ? (
              <>
                Tekan <b>Unduh QR</b>
              </>
            ) : (
              <>
                Tekan lama gambar QR (atau <b>Buka &amp; simpan QR</b>) lalu simpan
              </>
            )}
            , lalu di aplikasi pembayaran pilih unggah / ambil QR dari galeri.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="text-primary mt-0.5 grid size-4 shrink-0 place-items-center text-xs font-bold">
            ✓
          </span>
          <span>
            Halaman ini otomatis berubah setelah pembayaran diterima — tidak perlu dimuat ulang.
          </span>
        </li>
      </ol>

      {qr.sandboxImageUrl && (
        <div
          className="mt-4 rounded-xl border border-dashed p-3 text-xs"
          data-testid="qris-sandbox"
        >
          <p className="font-semibold">Mode uji (sandbox)</p>
          <p className="text-muted-foreground mt-1">
            Buka{" "}
            <a
              href="https://simulator.sandbox.midtrans.com/v2/qris/index"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              simulator QRIS Midtrans
            </a>{" "}
            lalu tempel URL gambar QR ini:
          </p>
          <input
            readOnly
            value={qr.sandboxImageUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="bg-background mt-2 w-full rounded-md border px-2 py-1.5 font-mono text-[11px]"
            aria-label="URL gambar QR sandbox"
          />
        </div>
      )}
    </div>
  );
}
