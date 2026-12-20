import type { Voucher } from "@prisma/client";

import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/format";

/**
 * KODE VOUCHER pesanan website. Satu sumber aturan untuk checkout (/pesan),
 * pembuatan pesanan (server), dan halaman admin (/dashboard/voucher).
 *  - Potongan dihitung di SERVER dari harga tema; browser hanya menampilkan.
 *  - Kuota = jumlah pesanan LUNAS (usedCount naik sekali saat lunas), jadi
 *    pesanan yang tidak dibayar tidak menghabiskan kuota.
 *  - Voucher mitra (WO / afiliasi): komisi % dari nominal yang dibayar.
 */

/** Pembayaran minimum setelah potongan (QRIS/Midtrans menolak nominal sangat kecil). */
export const MIN_PAYABLE = 1_000;

export const CODE_RE = /^[A-Z0-9-]{3,24}$/;

/** "  womelati 10 " → "WOMELATI10" */
export function normalizeVoucherCode(raw: string): string {
  return raw.toUpperCase().replace(/\s+/g, "").slice(0, 24);
}

type Rule = Pick<Voucher, "kind" | "value" | "maxDiscount">;

/** Potongan untuk harga ini (rupiah, dibulatkan ke bawah, sisa bayar ≥ MIN_PAYABLE). */
export function voucherDiscount(v: Rule, price: number): number {
  const raw =
    v.kind === "PERCENT" ? Math.floor((price * Math.min(Math.max(v.value, 0), 90)) / 100) : v.value;
  const capped = v.kind === "PERCENT" && v.maxDiscount != null ? Math.min(raw, v.maxDiscount) : raw;
  return Math.max(0, Math.min(capped, price - MIN_PAYABLE));
}

/** Label singkat potongan, mis. "10% (maks. Rp5.000)" / "Rp5.000". */
export function voucherLabel(v: Rule): string {
  if (v.kind === "AMOUNT") return formatRupiah(v.value);
  return v.maxDiscount != null
    ? `${v.value}% (maks. ${formatRupiah(v.maxDiscount)})`
    : `${v.value}%`;
}

export type VoucherCheck =
  { ok: true; voucher: Voucher; discount: number; total: number } | { ok: false; error: string };

/** Cek kelayakan voucher (tanpa menandai terpakai). */
export function checkVoucher(v: Voucher | null, price: number, now = new Date()): VoucherCheck {
  if (!v || !v.active)
    return { ok: false, error: "Kode voucher tidak ditemukan atau tidak aktif." };
  if (v.validFrom && now < v.validFrom) return { ok: false, error: "Voucher belum berlaku." };
  if (v.validUntil && now > v.validUntil)
    return { ok: false, error: "Masa berlaku voucher sudah habis." };
  if (v.quota != null && v.usedCount >= v.quota)
    return { ok: false, error: "Kuota voucher sudah habis." };
  if (v.minAmount != null && price < v.minAmount)
    return {
      ok: false,
      error: `Voucher berlaku untuk tema seharga minimal ${formatRupiah(v.minAmount)}.`,
    };
  const discount = voucherDiscount(v, price);
  if (discount <= 0) return { ok: false, error: "Voucher tidak memberi potongan untuk tema ini." };
  return { ok: true, voucher: v, discount, total: price - discount };
}

export async function findVoucher(rawCode: string): Promise<Voucher | null> {
  const code = normalizeVoucherCode(rawCode);
  if (!CODE_RE.test(code)) return null;
  return db.voucher.findUnique({ where: { code } });
}

/** Komisi mitra (rupiah) dari nominal yang dibayar. */
export function commissionOf(amount: number, percent: number | null | undefined): number {
  return percent ? Math.round((amount * percent) / 100) : 0;
}
