"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { EVENT_TYPES, type SupportedEvent } from "@/lib/event-types";
import { clientIp } from "@/lib/guestbook/ip";
import { MidtransError } from "@/lib/midtrans";
import { themePrice } from "@/lib/pricing";
import { checkVoucher, findVoucher, normalizeVoucherCode } from "@/lib/vouchers";
import {
  applyPaymentOutcome,
  createWebOrder,
  getWebOrderView,
  simulationAllowed,
  WebOrderError,
  type WebOrderView,
} from "@/lib/web-orders/service";

/** Aksi publik pemesanan website (tanpa login). Semua isian divalidasi ulang di server. */
type R<T> = ({ ok: true } & T) | { ok: false; error: string };

const buyerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 huruf").max(80),
  email: z.string().trim().toLowerCase().pipe(z.email("Email tidak valid")),
  phone: z.string().trim().max(30).optional(),
});

export async function createWebOrderAction(input: {
  themeId: string;
  colorVariant: string | null;
  eventType: SupportedEvent;
  data: unknown;
  buyer: { name: string; email: string; phone?: string };
  voucherCode?: string | null;
}): Promise<R<{ orderId: string; viewKey: string; redirectUrl: string }>> {
  const buyer = buyerSchema.safeParse(input?.buyer);
  if (!buyer.success) return { ok: false, error: buyer.error.issues[0].message };
  if (!(EVENT_TYPES as readonly string[]).includes(input.eventType))
    return { ok: false, error: "Jenis acara tidak valid." };
  try {
    const r = await createWebOrder({
      themeId: String(input.themeId),
      colorVariant: input.colorVariant ? String(input.colorVariant) : null,
      eventType: input.eventType,
      data: input.data,
      buyerName: buyer.data.name,
      buyerEmail: buyer.data.email,
      buyerPhone: buyer.data.phone || null,
      voucherCode: input.voucherCode ? String(input.voucherCode).slice(0, 40) : null,
    });
    return {
      ok: true,
      orderId: r.order.midtransOrderId,
      viewKey: r.viewKey,
      redirectUrl: r.redirectUrl,
    };
  } catch (e) {
    if (e instanceof WebOrderError || e instanceof MidtransError)
      return { ok: false, error: e.message };
    console.error("[pesan]", e);
    return { ok: false, error: "Terjadi kesalahan. Coba lagi." };
  }
}

export async function webOrderViewAction(
  orderId: string,
  viewKey: string,
): Promise<R<{ order: WebOrderView }>> {
  const order = await getWebOrderView(String(orderId).slice(0, 40), String(viewKey).slice(0, 100));
  return order ? { ok: true, order } : { ok: false, error: "Pesanan tidak ditemukan." };
}

/** DEVELOPMENT tanpa Midtrans: tandai lunas untuk menguji alur. */
export async function simulatePayAction(
  orderId: string,
  viewKey: string,
): Promise<R<{ order: WebOrderView }>> {
  if (!simulationAllowed()) return { ok: false, error: "Simulasi tidak tersedia." };
  const view = await getWebOrderView(String(orderId).slice(0, 40), String(viewKey).slice(0, 100));
  if (!view) return { ok: false, error: "Pesanan tidak ditemukan." };
  await applyPaymentOutcome(view.orderId, "paid");
  const fresh = await getWebOrderView(view.orderId, viewKey);
  return fresh ? { ok: true, order: fresh } : { ok: false, error: "Pesanan tidak ditemukan." };
}

// Pembatas cek voucher per IP (memori per instance): cegah tebak kode massal.
const VOUCHER_TRIES = 12;
const VOUCHER_WINDOW_MS = 10 * 60_000;
const voucherTries = ((globalThis as { __voucherTries?: Map<string, number[]> }).__voucherTries ??=
  new Map<string, number[]>());

/** Cek kode voucher untuk tema ini → potongan & total (dihitung ulang saat memesan). */
export async function checkVoucherAction(
  themeId: string,
  code: string,
): Promise<R<{ code: string; discount: number; total: number }>> {
  const ip = clientIp(await headers());
  const now = Date.now();
  const recent = (voucherTries.get(ip) ?? []).filter((t) => now - t < VOUCHER_WINDOW_MS);
  if (recent.length >= VOUCHER_TRIES)
    return { ok: false, error: "Terlalu banyak percobaan kode. Coba lagi dalam beberapa menit." };
  voucherTries.set(ip, [...recent, now]);
  if (voucherTries.size > 5000) voucherTries.clear();

  const price = themePrice(String(themeId));
  if (price === null) return { ok: false, error: "Tema tidak tersedia." };
  const normalized = normalizeVoucherCode(String(code ?? ""));
  if (!normalized) return { ok: false, error: "Masukkan kode voucher." };
  const r = checkVoucher(await findVoucher(normalized), price);
  return r.ok
    ? { ok: true, code: r.voucher.code, discount: r.discount, total: r.total }
    : { ok: false, error: r.error };
}
