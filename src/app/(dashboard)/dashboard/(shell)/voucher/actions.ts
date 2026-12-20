"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { CODE_RE, normalizeVoucherCode } from "@/lib/vouchers";

/** Aksi admin voucher & mitra (dicatat di AdminAudit). Voucher tidak dihapus — dinonaktifkan. */
type R<T = object> = ({ ok: true } & T) | { ok: false; error: string };

export interface VoucherInput {
  id?: string;
  code: string;
  kind: "PERCENT" | "AMOUNT";
  value: string;
  maxDiscount?: string;
  minAmount?: string;
  quota?: string;
  validFrom?: string;
  validUntil?: string;
  partnerName?: string;
  partnerContact?: string;
  commissionPercent?: string;
  note?: string;
}

/** "25.000" / "Rp 25.000" → 25000; kosong → null. */
const num = (s: string | undefined): number | null => {
  const d = String(s ?? "").replace(/\D/g, "");
  return d ? Number(d) : null;
};
const text = (s: string | undefined, max: number): string | null =>
  String(s ?? "")
    .trim()
    .slice(0, max) || null;
/** "2026-12-31" → awal/akhir hari WIB. */
const day = (s: string | undefined, end: boolean): Date | null | "bad" => {
  const v = String(s ?? "").trim();
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "bad";
  const d = new Date(`${v}T${end ? "23:59:59" : "00:00:00"}+07:00`);
  return Number.isNaN(d.getTime()) ? "bad" : d;
};

function parse(input: VoucherInput): R<{ data: Prisma.VoucherCreateInput }> {
  const code = normalizeVoucherCode(String(input.code ?? ""));
  if (!CODE_RE.test(code))
    return { ok: false, error: "Kode 3–24 karakter: huruf, angka, atau tanda hubung." };
  const kind = input.kind === "AMOUNT" ? "AMOUNT" : "PERCENT";
  const value = num(input.value);
  if (kind === "PERCENT" && (!value || value < 1 || value > 90))
    return { ok: false, error: "Potongan persen harus 1–90%." };
  if (kind === "AMOUNT" && (!value || value < 1_000 || value > 1_000_000))
    return { ok: false, error: "Potongan nominal Rp1.000 – Rp1.000.000." };
  const quota = num(input.quota);
  if (quota !== null && quota < 1)
    return { ok: false, error: "Kuota minimal 1 (kosong = tanpa batas)." };
  const commission = num(input.commissionPercent);
  if (commission !== null && commission > 50)
    return { ok: false, error: "Komisi mitra maksimal 50%." };
  const validFrom = day(input.validFrom, false);
  const validUntil = day(input.validUntil, true);
  if (validFrom === "bad" || validUntil === "bad")
    return { ok: false, error: "Format tanggal tidak dikenal." };
  if (validFrom && validUntil && validUntil < validFrom)
    return { ok: false, error: "Tanggal berakhir harus setelah tanggal mulai." };
  const partnerName = text(input.partnerName, 80);
  return {
    ok: true,
    data: {
      code,
      kind,
      value: value!,
      maxDiscount: kind === "PERCENT" ? num(input.maxDiscount) || null : null,
      minAmount: num(input.minAmount) || null,
      quota,
      validFrom,
      validUntil,
      partnerName,
      partnerContact: text(input.partnerContact, 120),
      commissionPercent: partnerName ? commission || null : null,
      note: text(input.note, 300),
    },
  };
}

export async function saveVoucherAction(input: VoucherInput): Promise<R<{ code: string }>> {
  const admin = await requireAdmin();
  const p = parse(input);
  if (!p.ok) return p;
  try {
    const v = input.id
      ? await db.voucher.update({ where: { id: String(input.id) }, data: p.data })
      : await db.voucher.create({ data: p.data });
    await db.adminAudit.create({
      data: {
        actor: admin.email ?? admin.id,
        action: input.id ? "voucher.update" : "voucher.create",
        detail: { code: v.code, kind: v.kind, value: v.value, partner: v.partnerName },
      },
    });
    revalidatePath("/dashboard/voucher");
    return { ok: true, code: v.code };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { ok: false, error: `Kode ${p.data.code} sudah dipakai voucher lain.` };
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025")
      return { ok: false, error: "Voucher tidak ditemukan." };
    throw e;
  }
}

export async function setVoucherActiveAction(id: string, active: boolean): Promise<R> {
  const admin = await requireAdmin();
  const v = await db.voucher
    .update({ where: { id: String(id) }, data: { active: !!active } })
    .catch(() => null);
  if (!v) return { ok: false, error: "Voucher tidak ditemukan." };
  await db.adminAudit.create({
    data: {
      actor: admin.email ?? admin.id,
      action: active ? "voucher.activate" : "voucher.deactivate",
      detail: { code: v.code },
    },
  });
  revalidatePath("/dashboard/voucher");
  return { ok: true };
}
