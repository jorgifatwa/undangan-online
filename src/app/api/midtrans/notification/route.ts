import { outcomeOf, verifySignature, type MidtransNotification } from "@/lib/midtrans";
import { applyPaymentOutcome } from "@/lib/web-orders/service";

/**
 * Webhook notifikasi Midtrans (HTTP notification URL di dashboard Midtrans):
 *   {APP_URL}/api/midtrans/notification
 * Keaslian dicek lewat signature_key (SHA-512 dengan server key). Nominal
 * dicocokkan dengan pesanan. Idempoten (notifikasi ganda aman).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const n = (await req.json().catch(() => null)) as MidtransNotification | null;
  if (!n?.order_id) return Response.json({ error: "payload tidak valid" }, { status: 400 });
  // Pesanan website (WEB-…) & add-on per undangan (UO-…). order_id lain — tombol
  // "Test notification URL" Midtrans & transaksi usaha lain di merchant yang sama —
  // dijawab 200 tanpa mengubah data apa pun (aman sebelum cek signature; mencegah retry).
  const addon = n.order_id.startsWith("UO-");
  if (!n.order_id.startsWith("WEB-") && !addon) return Response.json({ ok: true, ignored: true });
  if (!verifySignature(n))
    return Response.json({ error: "signature tidak valid" }, { status: 401 });

  const { db } = await import("@/lib/db");
  if (addon) {
    const order = await db.order.findUnique({ where: { midtransOrderId: n.order_id } });
    if (!order) return Response.json({ ok: true, ignored: true });
    if (Math.round(Number(n.gross_amount)) !== order.amount) {
      console.error("[midtrans] nominal tidak cocok", n.order_id, n.gross_amount, order.amount);
      return Response.json({ error: "nominal tidak cocok" }, { status: 400 });
    }
    const { applyOrderOutcome } = await import("@/lib/orders/addon-checkout");
    await applyOrderOutcome(n.order_id, outcomeOf(n), n);
    return Response.json({ ok: true });
  }
  const order = await db.webOrder.findUnique({ where: { midtransOrderId: n.order_id } });
  if (!order) return Response.json({ ok: true, ignored: true });
  if (Math.round(Number(n.gross_amount)) !== order.amount) {
    console.error("[midtrans] nominal tidak cocok", n.order_id, n.gross_amount, order.amount);
    return Response.json({ error: "nominal tidak cocok" }, { status: 400 });
  }
  await applyPaymentOutcome(n.order_id, outcomeOf(n), n);
  return Response.json({ ok: true });
}
