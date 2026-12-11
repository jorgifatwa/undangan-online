import "server-only";

import { randomUUID } from "node:crypto";

import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import {
  createSnapTransaction,
  fetchTransactionStatus,
  isSnapUrl,
  midtransConfigured,
  outcomeOf,
  type MidtransNotification,
  type PaymentOutcome,
} from "@/lib/midtrans";
import { getAddon } from "@/lib/pricing/addons";
import { isPurchased } from "@/lib/pricing";
import { siteConfig } from "@/lib/site";

import { applyPaidOrder, createOrder, invitationAddons, PricingError } from "./service";

/**
 * BELI ADD-ON dari akun pembeli: pesanan per undangan (Order "UO-…") →
 * halaman bayar Midtrans Snap → webhook / cek status → add-on aktif.
 */

/** Simulasi bayar tanpa Midtrans hanya di development. */
export const addonSimulationAllowed = () =>
  process.env.NODE_ENV !== "production" && !midtransConfigured();

/** Undangan sudah memiliki add-on ini? */
export async function hasAddon(invitationId: string, addonId: string) {
  return (await invitationAddons(invitationId)).some(
    (a) => a.addonId === addonId && a.quantity > 0,
  );
}

/**
 * Buat (atau lanjutkan) pembayaran add-on. Mengembalikan URL halaman bayar
 * Midtrans, atau `simulated: true` (development tanpa Midtrans: langsung lunas).
 */
export async function startAddonCheckout(opts: {
  invitationId: string;
  addonId: string;
  user: { id: string; name: string | null; email: string | null };
  /** Kembali ke halaman ini setelah bayar. */
  returnUrl: string;
}): Promise<{ redirectUrl: string } | { simulated: true }> {
  const def = getAddon(opts.addonId);
  if (!def || def.price === null) throw new PricingError("Add-on tidak tersedia.");
  const inv = await db.invitation.findFirst({
    where: { id: opts.invitationId, userId: opts.user.id },
    select: { id: true, purchasedAt: true },
  });
  if (!inv) throw new PricingError("Undangan tidak ditemukan.");
  if (!isPurchased(inv)) throw new PricingError("Selesaikan pembelian undangan terlebih dahulu.");
  if (def.once && (await hasAddon(inv.id, def.id)))
    throw new PricingError(`${def.label} sudah aktif di undangan ini.`);

  // pembayaran yang belum selesai (≤ 25 menit) → lanjutkan, jangan buat tagihan ganda
  const pending = await db.order.findFirst({
    where: {
      invitationId: inv.id,
      status: "PENDING",
      createdAt: { gte: new Date(Date.now() - 25 * 60_000) },
      items: { some: { kind: "ADDON", refId: def.id } },
    },
    orderBy: { createdAt: "desc" },
  });
  if (pending?.redirectUrl && isSnapUrl(pending.redirectUrl))
    return { redirectUrl: pending.redirectUrl };

  if (addonSimulationAllowed()) {
    const order = await createOrder(
      inv.id,
      { addons: [{ addonId: def.id, qty: 1 }] },
      { status: "PAID", paymentType: "simulasi" },
    );
    await applyPaidOrder(order.id);
    return { simulated: true };
  }
  if (!midtransConfigured())
    throw new PricingError("Pembayaran online belum aktif. Silakan hubungi admin lewat WhatsApp.");

  const order = await createOrder(
    inv.id,
    { addons: [{ addonId: def.id, qty: 1 }] },
    { midtransOrderId: `UO-${randomUUID()}` },
  );
  const snap = await createSnapTransaction(
    {
      orderId: order.midtransOrderId,
      amount: order.amount,
      items: order.items.map((i) => ({
        id: i.refId,
        name: i.label,
        price: i.unitPrice,
        quantity: i.qty,
      })),
      customer: {
        name: opts.user.name || "Pembeli",
        email: opts.user.email ?? `pembeli@${new URL(siteConfig.appUrl).hostname}`,
      },
    },
    opts.returnUrl,
  );
  await db.order.update({ where: { id: order.id }, data: { redirectUrl: snap.redirectUrl } });
  return { redirectUrl: snap.redirectUrl };
}

/** Terapkan hasil pembayaran Midtrans ke pesanan "UO-…" (webhook / cek status). Idempoten. */
export async function applyOrderOutcome(
  midtransOrderId: string,
  outcome: PaymentOutcome,
  raw?: MidtransNotification | null,
) {
  const order = await db.order.findUnique({ where: { midtransOrderId } });
  if (!order) return null;
  const rawJson = (raw ?? undefined) as Prisma.InputJsonValue | undefined;
  if (outcome === "paid") {
    if (order.status !== "PAID")
      await db.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentType: raw?.payment_type ?? order.paymentType,
          rawNotification: rawJson,
        },
      });
    await applyPaidOrder(order.id);
  } else if (outcome !== "pending" && order.status === "PENDING") {
    await db.order.update({
      where: { id: order.id },
      data: { status: outcome === "expired" ? "EXPIRED" : "FAILED", rawNotification: rawJson },
    });
  }
  return db.order.findUnique({ where: { id: order.id } });
}

/**
 * Pesanan add-on yang masih PENDING dicek langsung ke Midtrans (webhook bisa
 * terlambat / tidak sampai ke localhost) — dipanggil saat pembeli kembali ke akun.
 */
export async function refreshPendingOrders(invitationId: string) {
  if (!midtransConfigured()) return;
  const pending = await db.order.findMany({
    where: {
      invitationId,
      status: "PENDING",
      midtransOrderId: { startsWith: "UO-" },
      createdAt: { gte: new Date(Date.now() - 24 * 3600_000) },
    },
    select: { midtransOrderId: true },
    take: 5,
  });
  for (const o of pending) {
    const st = await fetchTransactionStatus(o.midtransOrderId).catch(() => null);
    if (st && st.order_id === o.midtransOrderId)
      await applyOrderOutcome(o.midtransOrderId, outcomeOf(st), st);
  }
}

/**
 * Admin mengaktifkan add-on untuk pembeli (mis. dibayar di marketplace):
 * pesanan LUNAS "manual" (tercatat di laporan) + AdminAudit.
 */
export async function grantAddonByAdmin(invitationId: string, addonId: string, actor: string) {
  const def = getAddon(addonId);
  if (!def || def.price === null) throw new PricingError("Add-on tidak tersedia.");
  if (def.once && (await hasAddon(invitationId, def.id)))
    throw new PricingError(`${def.label} sudah aktif.`);
  const order = await createOrder(
    invitationId,
    { addons: [{ addonId: def.id, qty: 1 }] },
    { status: "PAID", paymentType: "manual" },
  );
  await applyPaidOrder(order.id);
  await db.adminAudit.create({
    data: { actor, action: "addon.grant", invitationId, detail: { addonId: def.id } },
  });
}
