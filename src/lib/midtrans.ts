import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

/**
 * MIDTRANS — pembayaran pesanan website lewat QRIS (Core API, kanal "qris"), tampilan bayar
 * buatan sendiri di /pesan/selesai. Kunci diisi pemilik di env:
 *   MIDTRANS_SERVER_KEY (izin Core API: Write), MIDTRANS_IS_PRODUCTION
 *   ("true" = production, selain itu sandbox), MIDTRANS_SIGNATURE_KEY (opsional).
 * Notifikasi (webhook) diverifikasi dengan signature_key SHA-512.
 * Set URL notifikasi di dashboard Midtrans: {APP_URL}/api/midtrans/notification
 */
export function midtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

export const midtransProduction = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const apiBase = () =>
  midtransProduction() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";
const authHeader = () =>
  `Basic ${Buffer.from(`${process.env.MIDTRANS_SERVER_KEY ?? ""}:`).toString("base64")}`;

export class MidtransError extends Error {}

/**
 * Kanal Core API belum diaktifkan Midtrans untuk akun ini (402). Core API di
 * production perlu permintaan aktivasi terpisah — selama belum aktif, pesanan
 * dialihkan ke Snap (halaman bayar Midtrans). Lihat createSnapTransaction.
 */
export class MidtransChannelInactiveError extends MidtransError {}

/** Lama QR berlaku (menit). */
export const QRIS_EXPIRY_MINUTES = 30;

export interface QrisRequest {
  orderId: string;
  amount: number;
  items: { id: string; name: string; price: number; quantity: number }[];
  customer: { name: string; email: string; phone?: string | null };
}

/** Kanal QR Core API, urut prioritas: QRIS dulu, GoPay (QR-nya juga QRIS) sebagai cadangan. */
type QrChannel = "qris" | "gopay";
const QR_CHANNELS: readonly QrChannel[] = ["qris", "gopay"];

/**
 * Buat transaksi QR → isi QR (qrString, digambar sendiri di halaman bayar) bila
 * Midtrans mengirimnya, URL gambar QR dari Midtrans & batas waktu bayar.
 *
 * Kanal utama "qris" (acquirer GoPay): tercatat sebagai QRIS di Midtrans dengan
 * tarif QRIS. Bila kanal itu belum aktif di akun (402 "Payment channel is not
 * activated"), dicoba kanal "gopay" — QR-nya juga berstandar QRIS, bisa dibayar
 * dari e-wallet & m-banking apa pun. Respons keduanya tidak selalu memuat
 * qr_string, jadi halaman bayar memakai gambar QR dari URL "generate-qr-code".
 * Kedua kanal 402 → MidtransChannelInactiveError (pemanggil beralih ke Snap).
 */
export async function createQrisCharge(req: QrisRequest) {
  if (!midtransConfigured()) throw new MidtransError("Midtrans belum dikonfigurasi.");
  for (const channel of QR_CHANNELS) {
    const res = await chargeQr(req, channel);
    if (res !== "inactive") return res;
  }
  throw new MidtransChannelInactiveError("Kanal Core API belum aktif.");
}

async function chargeQr(req: QrisRequest, channel: QrChannel) {
  const res = await fetch(`${apiBase()}/v2/charge`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({
      payment_type: channel,
      transaction_details: { order_id: req.orderId, gross_amount: req.amount },
      item_details: req.items.map((i) => ({ ...i, name: i.name.slice(0, 50) })),
      customer_details: {
        first_name: req.customer.name.slice(0, 50),
        email: req.customer.email,
        ...(req.customer.phone ? { phone: req.customer.phone } : {}),
      },
      ...(channel === "qris"
        ? { qris: { acquirer: "gopay" } }
        : { gopay: { enable_callback: false } }),
      custom_expiry: { expiry_duration: QRIS_EXPIRY_MINUTES, unit: "minute" },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.json().catch(() => null)) as {
    status_code?: string;
    status_message?: string;
    qr_string?: string;
    expiry_time?: string;
    actions?: { name: string; url: string }[];
  } | null;
  const qrImageUrl = body?.actions?.find((a) => a.name === "generate-qr-code")?.url ?? null;
  const qrString = body?.qr_string ?? null;
  if (!res.ok || (!qrString && !qrImageUrl) || !String(body?.status_code).startsWith("2")) {
    console.error(
      `[midtrans] charge QR (${channel}) gagal`,
      res.status,
      body?.status_code,
      body?.status_message,
    );
    if (String(body?.status_code) === "402") return "inactive" as const;
    throw new MidtransError("Gagal membuat QRIS. Coba lagi sebentar lagi.");
  }
  // expiry_time Midtrans: "YYYY-MM-DD HH:mm:ss" waktu Jakarta (UTC+7)
  const exp = body?.expiry_time
    ? new Date(`${body.expiry_time.replace(" ", "T")}+07:00`)
    : new Date(Date.now() + QRIS_EXPIRY_MINUTES * 60_000);
  return {
    channel,
    qrString,
    qrImageUrl,
    expiresAt: Number.isNaN(exp.getTime())
      ? new Date(Date.now() + QRIS_EXPIRY_MINUTES * 60_000)
      : exp,
  };
}

const snapBase = () =>
  midtransProduction() ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com";

/** URL halaman bayar Snap (bukan gambar QR) — keduanya disimpan di kolom yang sama. */
export const isSnapUrl = (url: string | null | undefined): url is string =>
  !!url && /^https:\/\/app\.(sandbox\.)?midtrans\.com\/snap\//.test(url);

/**
 * CADANGAN: transaksi Snap (halaman bayar milik Midtrans, semua metode yang
 * aktif di dashboard) — dipakai selama Core API belum diaktifkan. Pembeli
 * dialihkan ke `redirectUrl`, lalu kembali ke `finishUrl`. Kunci server butuh
 * izin "Snap Checkout: Write".
 */
export async function createSnapTransaction(req: QrisRequest, finishUrl: string) {
  if (!midtransConfigured()) throw new MidtransError("Midtrans belum dikonfigurasi.");
  const res = await fetch(`${snapBase()}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({
      transaction_details: { order_id: req.orderId, gross_amount: req.amount },
      item_details: req.items.map((i) => ({ ...i, name: i.name.slice(0, 50) })),
      customer_details: {
        first_name: req.customer.name.slice(0, 50),
        email: req.customer.email,
        ...(req.customer.phone ? { phone: req.customer.phone } : {}),
      },
      expiry: { unit: "minutes", duration: QRIS_EXPIRY_MINUTES },
      callbacks: { finish: finishUrl },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.json().catch(() => null)) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  } | null;
  if (!res.ok || !body?.redirect_url || !isSnapUrl(body.redirect_url)) {
    console.error("[midtrans] Snap gagal", res.status, body?.error_messages?.join("; "));
    throw new MidtransError("Gagal membuat pembayaran. Coba lagi sebentar lagi.");
  }
  return {
    redirectUrl: body.redirect_url,
    expiresAt: new Date(Date.now() + QRIS_EXPIRY_MINUTES * 60_000),
  };
}

export interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
}

/** signature_key = SHA512(order_id + status_code + gross_amount + server_key). */
export function verifySignature(
  n: Pick<MidtransNotification, "order_id" | "status_code" | "gross_amount" | "signature_key">,
) {
  if (typeof n.signature_key !== "string") return false;
  const b = Buffer.from(n.signature_key);
  // Akun lama menandatangani dengan Server Key; dasbor Midtrans baru juga punya
  // "Signature Secret Key" terpisah (MIDTRANS_SIGNATURE_KEY) — terima salah satunya.
  const keys = [process.env.MIDTRANS_SERVER_KEY, process.env.MIDTRANS_SIGNATURE_KEY].filter(
    (k): k is string => Boolean(k?.trim()),
  );
  return keys.some((key) => {
    const a = Buffer.from(
      createHash("sha512")
        .update(`${n.order_id}${n.status_code}${n.gross_amount}${key.trim()}`)
        .digest("hex"),
    );
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

/** Cek status transaksi langsung ke Midtrans (halaman hasil / cadangan webhook). */
export async function fetchTransactionStatus(orderId: string) {
  if (!midtransConfigured()) return null;
  const res = await fetch(`${apiBase()}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: "application/json", Authorization: authHeader() },
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json().catch(() => null)) as MidtransNotification | null;
}

export type PaymentOutcome = "paid" | "pending" | "failed" | "expired";

/** Petakan status Midtrans → hasil pesanan. */
export function outcomeOf(
  n: Pick<MidtransNotification, "transaction_status" | "fraud_status">,
): PaymentOutcome {
  const s = n.transaction_status;
  if (s === "settlement") return "paid";
  if (s === "capture") return n.fraud_status === "accept" || !n.fraud_status ? "paid" : "pending";
  if (s === "expire") return "expired";
  if (s === "cancel" || s === "deny" || s === "failure") return "failed";
  return "pending";
}
