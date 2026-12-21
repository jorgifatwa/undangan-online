import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

import type { SupportedEvent } from "@/lib/event-types";
import { notifyPaidOrder } from "@/lib/admin/notify";
import { newPassword } from "@/lib/admin/password";
import { claimUrl, customerLoginUrl } from "@/lib/claims/messages";
import { createClaim } from "@/lib/claims/service";
import { db } from "@/lib/db";
import { checkVoucher, findVoucher } from "@/lib/vouchers";
import { emailConfigured, sendEmail } from "@/lib/email";
import { claimLinkEmail } from "@/lib/email-templates";
import { normalizeWaNumber } from "@/lib/invitations/share";
import {
  createQrisCharge,
  createSnapTransaction,
  isSnapUrl,
  MidtransChannelInactiveError,
  midtransProduction,
  fetchTransactionStatus,
  midtransConfigured,
  outcomeOf,
  type MidtransNotification,
  type PaymentOutcome,
} from "@/lib/midtrans";
import { themePrice } from "@/lib/pricing";
import { MAX_EVENTS } from "@/schemas/common";
import { siteConfig } from "@/lib/site";
import { isSupportedEventType, parseInvitationData } from "@/schemas";
import { getManifest } from "@/themes/registry";

import { open, seal } from "./secret-box";

/**
 * PESANAN WEBSITE: isian form dari browser → pesanan PENDING → bayar (Midtrans)
 * → LUNAS → undangan draf + link khusus (source WEBSITE) berisi isian tadi →
 * link dikirim via email & tampil di halaman hasil → selanjutnya sama dengan
 * alur marketplace (/isi/{token}).
 */
export class WebOrderError extends Error {}

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newOrderId = () =>
  `WEB-${[...randomBytes(8)].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join("")}`;
const hashKey = (k: string) => createHash("sha256").update(k).digest("hex");

/** Simulasi bayar tanpa Midtrans hanya di development. */
export const simulationAllowed = () =>
  process.env.NODE_ENV !== "production" && !midtransConfigured();

export interface CreateWebOrderInput {
  themeId: string;
  colorVariant: string | null;
  eventType: SupportedEvent;
  data: unknown;
  buyerName: string;
  buyerPhone?: string | null;
  buyerEmail: string;
  /** Kode voucher (opsional); potongan dihitung ulang di server. */
  voucherCode?: string | null;
}

/** Buat pesanan + transaksi Midtrans. viewKey hanya dikembalikan sekali (disimpan browser). */
export async function createWebOrder(input: CreateWebOrderInput) {
  const manifest = getManifest(input.themeId);
  const price = themePrice(input.themeId);
  if (!manifest || price === null || !manifest.eventTypes.includes(input.eventType))
    throw new WebOrderError("Tema tidak tersedia.");
  const variant =
    manifest.variants.find((v) => v.id === input.colorVariant)?.id ??
    manifest.variants[0]?.id ??
    null;
  const parsed = parseInvitationData(input.eventType, input.data, { strict: true });
  if (!parsed.ok) throw new WebOrderError("Ada isian undangan yang belum valid.");
  // batas yang sama dengan editor (agar undangan hasil pesanan tetap bisa disimpan)
  const events = parsed.value.data.events;
  if (events.length > MAX_EVENTS) throw new WebOrderError(`Maksimal ${MAX_EVENTS} acara.`);
  if (new Set(events.map((e) => e.id)).size !== events.length)
    throw new WebOrderError("Ada isian undangan yang belum valid.");
  // foto baru bisa diunggah setelah lunas
  if (parsed.value.data.gallery.length > 0)
    throw new WebOrderError("Ada isian undangan yang belum valid.");
  const phone = input.buyerPhone?.trim() ? normalizeWaNumber(input.buyerPhone) : null;
  if (input.buyerPhone?.trim() && !phone) throw new WebOrderError("Nomor WhatsApp tidak valid.");
  // pembatas spam: maks. 5 pesanan belum dibayar per email per jam
  const recent = await db.webOrder.count({
    where: {
      buyerEmail: input.buyerEmail,
      status: "PENDING",
      createdAt: { gte: new Date(Date.now() - 3600_000) },
    },
  });
  if (recent >= 5)
    throw new WebOrderError("Terlalu banyak pesanan belum dibayar. Coba lagi dalam 1 jam.");
  if (!midtransConfigured() && !simulationAllowed())
    throw new WebOrderError("Pembayaran online belum aktif. Silakan hubungi kami lewat WhatsApp.");

  // voucher: dihitung ulang di server (harga di browser hanya tampilan)
  let voucher: { id: string; code: string; discount: number } | null = null;
  if (input.voucherCode?.trim()) {
    const v = checkVoucher(await findVoucher(input.voucherCode), price);
    if (!v.ok) throw new WebOrderError(v.error);
    voucher = { id: v.voucher.id, code: v.voucher.code, discount: v.discount };
  }
  const amount = price - (voucher?.discount ?? 0);

  const viewKey = randomBytes(24).toString("base64url");
  const order = await db.webOrder.create({
    data: {
      midtransOrderId: newOrderId(),
      themeId: manifest.id,
      colorVariant: variant,
      eventType: input.eventType,
      data: parsed.value.data as unknown as Prisma.InputJsonValue,
      buyerName: input.buyerName,
      buyerPhone: phone,
      buyerEmail: input.buyerEmail,
      amount,
      listPrice: price,
      discount: voucher?.discount ?? 0,
      voucherId: voucher?.id ?? null,
      voucherCode: voucher?.code ?? null,
      viewKeyHash: hashKey(viewKey),
    },
  });
  const finishUrl = `${siteConfig.appUrl}/pesan/selesai?order_id=${order.midtransOrderId}`;
  if (!midtransConfigured()) return { order, viewKey, redirectUrl: finishUrl };

  const req = {
    orderId: order.midtransOrderId,
    amount,
    // Midtrans mewajibkan jumlah item = amount → potongan voucher sebagai item negatif
    items: [
      { id: manifest.id, name: `Undangan tema ${manifest.name}`, price, quantity: 1 },
      ...(voucher
        ? [
            {
              id: "voucher",
              name: `Voucher ${voucher.code}`,
              price: -voucher.discount,
              quantity: 1,
            },
          ]
        : []),
    ],
    customer: { name: input.buyerName, email: input.buyerEmail, phone },
  };
  try {
    // QRIS (Core API): halaman bayar milik sendiri = halaman status pesanan
    const qr = await createQrisCharge(req);
    await db.webOrder.update({
      where: { id: order.id },
      data: { qrString: qr.qrString, qrExpiresAt: qr.expiresAt, redirectUrl: qr.qrImageUrl },
    });
    return { order, viewKey, redirectUrl: finishUrl };
  } catch (e) {
    if (e instanceof MidtransChannelInactiveError) {
      // Core API belum diaktifkan Midtrans → cadangan Snap (halaman bayar Midtrans);
      // otomatis kembali ke QR buatan sendiri begitu Core API aktif.
      const snap = await createSnapTransaction(req, finishUrl).catch(async (e2) => {
        await db.webOrder.delete({ where: { id: order.id } }).catch(() => null);
        throw e2;
      });
      await db.webOrder.update({
        where: { id: order.id },
        data: { qrExpiresAt: snap.expiresAt, redirectUrl: snap.redirectUrl },
      });
      return { order, viewKey, redirectUrl: snap.redirectUrl };
    }
    await db.webOrder.delete({ where: { id: order.id } }).catch(() => null);
    throw e;
  }
}

/**
 * Terapkan hasil pembayaran (webhook / cek status / simulasi). Idempoten:
 * notifikasi ganda tidak membuat link ganda.
 */
export async function applyPaymentOutcome(
  midtransOrderId: string,
  outcome: PaymentOutcome,
  raw?: MidtransNotification | null,
) {
  const order = await db.webOrder.findUnique({ where: { midtransOrderId } });
  if (!order) return null;
  if (outcome === "paid") {
    if (order.status !== "PAID") {
      // updateMany bersyarat = kunci: webhook ganda tidak menghitung voucher dua kali
      const moved = await db.webOrder.updateMany({
        where: { id: order.id, status: { not: "PAID" } },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentType: raw?.payment_type ?? order.paymentType,
          rawNotification: (raw ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      });
      if (moved.count === 1 && order.voucherId)
        await db.voucher
          .update({ where: { id: order.voucherId }, data: { usedCount: { increment: 1 } } })
          .catch(() => null); // voucher sudah dihapus admin → abaikan
    }
    await fulfil(order.id);
  } else if (outcome !== "pending" && order.status === "PENDING") {
    await db.webOrder.update({
      where: { id: order.id },
      data: {
        status: outcome === "expired" ? "EXPIRED" : "FAILED",
        rawNotification: (raw ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });
  }
  return db.webOrder.findUnique({ where: { id: order.id } });
}

/** Lunas → undangan draf + link khusus berisi isian pesanan, lalu kirim email. */
async function fulfil(orderId: string) {
  // kunci: hanya satu proses yang memenuhi pesanan
  const lock = await db.webOrder.updateMany({
    where: { id: orderId, status: "PAID", fulfilledAt: null },
    data: { fulfilledAt: new Date() },
  });
  if (lock.count === 0) return;
  const order = await db.webOrder.findUniqueOrThrow({ where: { id: orderId } });
  try {
    const { claim, token } = await createClaim({
      source: "WEBSITE",
      themeId: order.themeId,
      customerName: order.buyerName,
      customerPhone: order.buyerPhone,
      customerEmail: order.buyerEmail,
      // tema bisa mendukung beberapa jenis acara → ikuti jenis acara pesanan
      eventType: isSupportedEventType(order.eventType) ? order.eventType : null,
    });
    await db.$transaction([
      db.invitation.update({
        where: { id: claim.invitationId },
        data: { data: order.data as Prisma.InputJsonValue, colorVariant: order.colorVariant },
      }),
      // isian sudah terisi saat memesan, foto & musik belum (unggah baru bisa
      // setelah bayar) → link dibuka di langkah ke-2 "Mempelai / Yang berulang
      // tahun" (urutan Editor: tema, profil, …) dengan daftar "tinggal sedikit lagi"
      db.claimLink.update({ where: { id: claim.id }, data: { step: 1 } }),
      db.webOrder.update({
        where: { id: order.id },
        // isian sudah pindah ke undangan → salinan di pesanan dikosongkan
        data: { claimId: claim.id, claimTokenEnc: seal(token), data: {} },
      }),
    ]);
    const login = await issueBuyerLogin(claim.invitationId, order.buyerEmail);
    if (emailConfigured()) {
      const r = await sendEmail({
        to: order.buyerEmail,
        ...claimLinkEmail({
          customerName: order.buyerName,
          themeId: order.themeId,
          themeName: getManifest(order.themeId)?.name ?? order.themeId,
          url: claimUrl(token),
          expiresAt: claim.expiresAt,
          paid: true,
          login: login && { ...login, url: customerLoginUrl() },
        }),
      });
      if (r.ok)
        await db.webOrder.update({ where: { id: order.id }, data: { emailSentAt: new Date() } });
    }
    // beri tahu admin (gagal kirim tidak membatalkan pesanan)
    const fresh = await db.webOrder.findUnique({ where: { id: order.id } });
    if (fresh)
      await notifyPaidOrder(fresh).catch((e) =>
        console.error("[web-order] notifikasi admin gagal", e),
      );
  } catch (e) {
    console.error("[web-order] gagal memenuhi pesanan", order.midtransOrderId, e);
    const fresh = await db.webOrder.findUnique({ where: { id: order.id } });
    // belum sempat membuat link → buka kunci agar dicoba lagi (webhook berikutnya / halaman hasil)
    if (!fresh?.claimId)
      await db.webOrder.update({ where: { id: order.id }, data: { fulfilledAt: null } });
  }
}

/**
 * Pesanan website: akun login pembeli langsung dibuat saat lunas (email pemesan
 * + kata sandi acak, dikirim di email pembayaran). Email sudah dipakai akun
 * lain (mis. pesanan sebelumnya) → dilewati; admin bisa membuatkan manual.
 */
async function issueBuyerLogin(invitationId: string, rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const inv = await db.invitation.findUnique({
    where: { id: invitationId },
    select: { user: { select: { id: true, role: true, email: true } } },
  });
  if (!inv || inv.user.role !== "CUSTOMER" || inv.user.email) return null;
  const password = newPassword();
  try {
    await db.user.update({
      where: { id: inv.user.id },
      data: { email, passwordHash: await bcrypt.hash(password, 10) },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      console.warn("[web-order] email pembeli sudah dipakai akun lain, akun tidak dibuat", email);
      return null;
    }
    throw e;
  }
  return { email, password };
}

export interface WebOrderView {
  orderId: string;
  status: "PENDING" | "PAID" | "FAILED" | "EXPIRED";
  amount: number;
  themeName: string;
  buyerEmail: string;
  claimUrl: string | null;
  emailSent: boolean;
  canSimulate: boolean;
  /** Cadangan Snap: halaman bayar Midtrans untuk melanjutkan pembayaran (PENDING). */
  payUrl: string | null;
  /** QRIS yang harus dibayar (hanya saat PENDING). */
  qr: {
    /** Isi QR untuk digambar sendiri (null bila Midtrans hanya memberi gambar). */
    string: string | null;
    /** URL gambar QR dari Midtrans — dipakai bila `string` kosong. */
    imageUrl: string | null;
    expiresAt: string;
    /** Sandbox saja: URL gambar QR untuk ditempel di simulator Midtrans. */
    sandboxImageUrl: string | null;
  } | null;
}

/**
 * Halaman hasil: hanya pemegang viewKey (browser pemesan). Pesanan yang masih
 * PENDING dicek langsung ke Midtrans (webhook bisa terlambat / tidak sampai ke localhost).
 */
export async function getWebOrderView(
  midtransOrderId: string,
  viewKey: string,
): Promise<WebOrderView | null> {
  let order = await db.webOrder.findUnique({ where: { midtransOrderId: String(midtransOrderId) } });
  if (!order || typeof viewKey !== "string") return null;
  const a = Buffer.from(order.viewKeyHash);
  const b = Buffer.from(hashKey(viewKey));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  if (order.status === "PENDING" && midtransConfigured()) {
    const st = await fetchTransactionStatus(order.midtransOrderId).catch(() => null);
    if (st && st.order_id === order.midtransOrderId)
      order = (await applyPaymentOutcome(order.midtransOrderId, outcomeOf(st), st)) ?? order;
  }
  // lunas tapi pemenuhan sempat gagal → coba lagi
  if (order.status === "PAID" && !order.claimId) {
    await fulfil(order.id);
    order = (await db.webOrder.findUnique({ where: { id: order.id } })) ?? order;
  }
  const token = order.claimTokenEnc ? open(order.claimTokenEnc) : null;
  return {
    orderId: order.midtransOrderId,
    status: order.status,
    amount: order.amount,
    themeName: getManifest(order.themeId)?.name ?? order.themeId,
    buyerEmail: order.buyerEmail,
    claimUrl: token ? claimUrl(token) : null,
    emailSent: !!order.emailSentAt,
    canSimulate: order.status === "PENDING" && simulationAllowed(),
    payUrl:
      order.status === "PENDING" &&
      isSnapUrl(order.redirectUrl) &&
      (!order.qrExpiresAt || order.qrExpiresAt.getTime() > Date.now())
        ? order.redirectUrl
        : null,
    qr:
      // qrString: QR digambar sendiri; tanpa itu (kanal QRIS/GoPay) → gambar QR Midtrans
      order.status === "PENDING" &&
      (order.qrString || (order.redirectUrl && !isSnapUrl(order.redirectUrl))) &&
      order.qrExpiresAt
        ? {
            string: order.qrString,
            imageUrl: order.redirectUrl,
            expiresAt: order.qrExpiresAt.toISOString(),
            sandboxImageUrl: midtransProduction() ? null : order.redirectUrl,
          }
        : null,
  };
}

/** Pesanan tidak dibayar > 2 hari dihapus (beserta isian form-nya). */
export async function purgeUnpaidWebOrders(now = new Date()) {
  const r = await db.webOrder.deleteMany({
    where: {
      status: { in: ["PENDING", "FAILED", "EXPIRED"] },
      createdAt: { lte: new Date(now.getTime() - 2 * 86400_000) },
    },
  });
  return { deleted: r.count };
}

// ------------------------------- Admin -------------------------------------

/**
 * Admin: perbarui pesanan — PENDING dicek ke Midtrans; LUNAS tapi link belum
 * dibuat → dipenuhi ulang. Mengembalikan pesanan terbaru.
 */
export async function adminRefreshOrder(id: string) {
  const order = await db.webOrder.findUnique({ where: { id } });
  if (!order) return null;
  if (order.status === "PENDING" && midtransConfigured()) {
    const st = await fetchTransactionStatus(order.midtransOrderId).catch(() => null);
    if (st && st.order_id === order.midtransOrderId)
      await applyPaymentOutcome(order.midtransOrderId, outcomeOf(st), st);
  }
  const now = await db.webOrder.findUnique({ where: { id } });
  if (now?.status === "PAID" && !now.claimId) await fulfil(id);
  return db.webOrder.findUnique({ where: { id } });
}

/** Link khusus pesanan (dibuka dari token terenkripsi), atau null. */
export function orderClaimUrl(order: { claimTokenEnc: string | null }) {
  const token = order.claimTokenEnc ? open(order.claimTokenEnc) : null;
  return token ? claimUrl(token) : null;
}

/** Admin: kirim ulang email link khusus ke pemesan. */
export async function resendOrderEmail(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!emailConfigured()) return { ok: false, error: "SMTP belum diisi di env." };
  const order = await db.webOrder.findUnique({ where: { id } });
  const url = order ? orderClaimUrl(order) : null;
  if (!order || !url || !order.claimId)
    return { ok: false, error: "Link khusus pesanan belum ada." };
  const claim = await db.claimLink.findUnique({
    where: { id: order.claimId },
    include: { invitation: { select: { user: { select: { email: true } } } } },
  });
  if (!claim) return { ok: false, error: "Link khusus tidak ditemukan." };
  const loginEmail = claim.invitation.user.email;
  const r = await sendEmail({
    to: order.buyerEmail,
    ...claimLinkEmail({
      customerName: order.buyerName,
      themeId: order.themeId,
      themeName: getManifest(order.themeId)?.name ?? order.themeId,
      url,
      expiresAt: claim.expiresAt,
      paid: true,
      login: loginEmail ? { email: loginEmail, password: null, url: customerLoginUrl() } : null,
    }),
  });
  if (!r.ok) return r;
  await db.webOrder.update({ where: { id }, data: { emailSentAt: new Date() } });
  return { ok: true };
}
