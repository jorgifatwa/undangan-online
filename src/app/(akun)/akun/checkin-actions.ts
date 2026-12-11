"use server";

import { revalidatePath } from "next/cache";

import { requireCustomer } from "@/lib/auth-guard";
import { CheckinError, checkinEnabled, deskGuests, setDeskPin } from "@/lib/checkin/service";
import { db } from "@/lib/db";
import { MidtransError } from "@/lib/midtrans";
import { startAddonCheckout } from "@/lib/orders/addon-checkout";
import { PricingError } from "@/lib/orders/service";
import { CHECKIN_ADDON_ID } from "@/lib/pricing/addons";
import { siteConfig } from "@/lib/site";

/** Aksi tab Check-in (Buku Tamu Digital) di akun pembeli. */
type R<T = object> = ({ ok: true } & T) | { ok: false; error: string };

async function owned(userId: string, invitationId: string) {
  const inv = await db.invitation.findFirst({
    where: { id: String(invitationId).slice(0, 40), userId },
    select: { id: true },
  });
  if (!inv) throw new CheckinError("Undangan tidak ditemukan.", 404);
  return inv;
}

async function run<T extends object>(fn: () => Promise<T>): Promise<R<T>> {
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    if (e instanceof CheckinError || e instanceof PricingError)
      return { ok: false, error: e.message };
    if (e instanceof MidtransError)
      return { ok: false, error: "Pembayaran sedang tidak bisa dibuka. Coba lagi sebentar lagi." };
    console.error("[checkin]", e);
    return { ok: false, error: "Terjadi kesalahan. Coba lagi." };
  }
}

/** Beli add-on: URL halaman bayar Midtrans, atau langsung aktif (simulasi development). */
export async function buyCheckinAction(invitationId: string) {
  const user = await requireCustomer();
  return run(async () => {
    const inv = await owned(user.id, invitationId);
    const res = await startAddonCheckout({
      invitationId: inv.id,
      addonId: CHECKIN_ADDON_ID,
      user: { id: user.id, name: user.name ?? null, email: user.email ?? null },
      returnUrl: `${siteConfig.appUrl}/akun/undangan/${inv.id}?tab=checkin&bayar=1`,
    });
    if ("simulated" in res) revalidatePath(`/akun/undangan/${inv.id}`);
    return "redirectUrl" in res ? { redirectUrl: res.redirectUrl } : { redirectUrl: null };
  });
}

/** Atur / ganti PIN panitia (6 angka). HP panitia yang sudah masuk akan keluar. */
export async function setCheckinPinAction(invitationId: string, pin: string) {
  const user = await requireCustomer();
  return run(async () => {
    const inv = await owned(user.id, invitationId);
    if (!(await checkinEnabled(inv.id)))
      throw new CheckinError("Aktifkan Buku Tamu Digital terlebih dahulu.");
    await setDeskPin(inv.id, pin);
    return {};
  });
}

/** Rekap kedatangan tamu (tabel & CSV). */
export async function checkinListAction(invitationId: string) {
  const user = await requireCustomer();
  return run(async () => {
    const inv = await owned(user.id, invitationId);
    if (!(await checkinEnabled(inv.id))) return { guests: [] };
    return { guests: await deskGuests(inv.id) };
  });
}
