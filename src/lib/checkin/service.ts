import "server-only";

import { randomBytes } from "node:crypto";

import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { canUseDashboard } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { guestNameSchema, MAX_GUESTS, slugBase } from "@/lib/guests/service";
import { getPublicInvitation } from "@/lib/invitations/public";
import { hasAddon } from "@/lib/orders/addon-checkout";
import { CHECKIN_ADDON_ID } from "@/lib/pricing/addons";
import { invitationUrl } from "@/lib/site";

import { hasDeskSession, startDeskSession } from "./session";

/**
 * BUKU TAMU DIGITAL (add-on "checkin"):
 *  - tamu: QR pribadi = link undangannya (…/{slug}?to=Nama&g={kunci}); link grup
 *    / link umum → tamu mengetik nama → tercatat sebagai tamu (anggota grup)
 *  - panitia: masuk dengan PIN 6 angka → scan QR / cari nama / tamu dadakan
 *  - pemilik & admin: boleh membuka halaman panitia tanpa PIN
 */
export class CheckinError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export const PIN_RE = /^\d{6}$/;
/** Salah PIN berturut-turut sebelum dikunci sementara. */
const MAX_PIN_FAILS = 8;
const PIN_LOCK_MS = 15 * 60_000;
/** Pengaman QR dari link grup/umum: maks. tamu baru per menit per undangan. */
const MAX_SELF_PER_MINUTE = 40;

export async function checkinEnabled(invitationId: string) {
  return hasAddon(invitationId, CHECKIN_ADDON_ID);
}

/** Undangan tayang + Buku Tamu Digital aktif (untuk halaman/API publik). */
export async function publicCheckinInvitation(slug: string) {
  const inv = await getPublicInvitation(slug);
  if (!inv || !(await checkinEnabled(inv.id))) return null;
  return inv;
}

/** Link yang tersimpan di QR tamu (dibuka kamera biasa → undangannya sendiri). */
export function passUrl(slug: string, guest: { name: string; slug: string }) {
  const u = new URL(invitationUrl(slug));
  u.searchParams.set("to", guest.name);
  u.searchParams.set("g", guest.slug);
  return u.toString();
}

// ── QR tamu ────────────────────────────────────────────────────────────────

/** Link ?g= dikenal? GROUP → tamu harus mengetik nama sendiri. */
export async function passLookup(invitationId: string, key: string) {
  const g = await db.guest.findUnique({
    where: { invitationId_slug: { invitationId, slug: String(key).slice(0, 60) } },
    select: { slug: true, name: true, kind: true },
  });
  if (!g) return null;
  return g.kind === "GROUP"
    ? { group: true as const, name: g.name }
    : { group: false as const, name: g.name, key: g.slug };
}

/**
 * QR dari link grup / link umum: nama yang sama di grup itu (atau di daftar
 * tamu, untuk link umum) dipakai lagi — mis. sudah tercatat lewat RSVP —
 * selain itu tamu baru dibuat (tercatat sebagai anggota grup).
 */
export async function createSelfPass(invitationId: string, rawName: string, groupKey?: string) {
  const name = guestNameSchema.safeParse(rawName);
  if (!name.success || name.data.length < 2)
    throw new CheckinError("Tulis nama Anda (minimal 2 huruf).");
  const group = groupKey
    ? await db.guest.findUnique({
        where: { invitationId_slug: { invitationId, slug: String(groupKey).slice(0, 60) } },
        select: { id: true, kind: true, name: true, group: true },
      })
    : null;
  const parent = group?.kind === "GROUP" ? group : null;
  const existing = await db.guest.findFirst({
    where: {
      invitationId,
      kind: { not: "GROUP" },
      name: { equals: name.data, mode: "insensitive" },
      ...(parent ? { parentId: parent.id } : {}),
    },
    select: { slug: true, name: true },
  });
  if (existing) return existing;

  const recent = await db.guest.count({
    where: { invitationId, selfAdded: true, createdAt: { gte: new Date(Date.now() - 60_000) } },
  });
  if (recent >= MAX_SELF_PER_MINUTE)
    throw new CheckinError("Sedang ramai. Coba lagi sebentar lagi.", 429);
  if ((await db.guest.count({ where: { invitationId } })) >= MAX_GUESTS)
    throw new CheckinError("Daftar tamu undangan ini sudah penuh. Hubungi pemilik acara.", 409);
  return db.guest.create({
    data: {
      invitationId,
      name: name.data,
      slug: `${slugBase(name.data)}-${randomBytes(3).toString("hex")}`,
      group: parent ? (parent.group ?? parent.name) : "Link umum",
      kind: "PERSONAL",
      parentId: parent?.id ?? null,
      selfAdded: true,
    },
    select: { slug: true, name: true },
  });
}

// ── Panitia (meja penerima tamu) ───────────────────────────────────────────

async function pinState(invitationId: string) {
  return db.invitation.findUniqueOrThrow({
    where: { id: invitationId },
    select: {
      checkinPinHash: true,
      checkinPinVersion: true,
      checkinPinFails: true,
      checkinPinFailAt: true,
    },
  });
}

/** Boleh memakai halaman panitia: sesi PIN sah, ATAU pemilik / admin yang sedang masuk. */
export async function deskAuthorized(inv: { id: string; userId: string }) {
  const st = await pinState(inv.id);
  if (await hasDeskSession(inv.id, st.checkinPinVersion)) return true;
  const session = await auth();
  const u = session?.user;
  if (!u?.id) return false;
  return u.id === inv.userId || canUseDashboard(u.email, u.role);
}

/** Masuk dengan PIN → cookie sesi panitia. Dikunci 15 menit setelah 8× salah. */
export async function deskLogin(invitationId: string, rawPin: string) {
  const pin = String(rawPin ?? "").trim();
  const st = await pinState(invitationId);
  if (!st.checkinPinHash)
    throw new CheckinError("PIN panitia belum diatur. Minta pemilik acara mengaturnya dulu.", 409);
  const now = Date.now();
  const recentFail = st.checkinPinFailAt && now - st.checkinPinFailAt.getTime() < PIN_LOCK_MS;
  if (recentFail && st.checkinPinFails >= MAX_PIN_FAILS)
    throw new CheckinError("Terlalu banyak PIN salah. Coba lagi 15 menit lagi.", 429);
  const ok = PIN_RE.test(pin) && (await bcrypt.compare(pin, st.checkinPinHash));
  if (!ok) {
    await db.invitation.update({
      where: { id: invitationId },
      data: {
        checkinPinFails: recentFail ? { increment: 1 } : 1,
        checkinPinFailAt: new Date(now),
      },
    });
    throw new CheckinError("PIN salah.", 401);
  }
  if (st.checkinPinFails)
    await db.invitation.update({
      where: { id: invitationId },
      data: { checkinPinFails: 0, checkinPinFailAt: null },
    });
  await startDeskSession(invitationId, st.checkinPinVersion);
}

/** Pemilik mengatur / mengganti PIN → semua HP panitia lama keluar. */
export async function setDeskPin(invitationId: string, rawPin: string) {
  const pin = String(rawPin ?? "").trim();
  if (!PIN_RE.test(pin)) throw new CheckinError("PIN harus 6 angka.");
  await db.invitation.update({
    where: { id: invitationId },
    data: {
      checkinPinHash: await bcrypt.hash(pin, 10),
      checkinPinVersion: { increment: 1 },
      checkinPinFails: 0,
      checkinPinFailAt: null,
    },
  });
}

export interface DeskGuest {
  key: string;
  name: string;
  /** Grup asal (undangan grup / "Link umum") atau grup buatan pemilik. */
  group: string | null;
  kind: "PERSONAL" | "PAPER";
  /** Dibuat tamu sendiri (QR dari link grup/umum). */
  self: boolean;
  /** Tamu dadakan yang ditambahkan panitia. */
  desk: boolean;
  checkedInAt: string | null;
}

const DESK_SELECT = {
  slug: true,
  name: true,
  group: true,
  kind: true,
  selfAdded: true,
  addedAtDesk: true,
  checkedInAt: true,
} as const;

function deskView(g: {
  slug: string;
  name: string;
  group: string | null;
  kind: string;
  selfAdded: boolean;
  addedAtDesk: boolean;
  checkedInAt: Date | null;
}): DeskGuest {
  return {
    key: g.slug,
    name: g.name,
    group: g.group,
    kind: g.kind === "PAPER" ? "PAPER" : "PERSONAL",
    self: g.selfAdded,
    desk: g.addedAtDesk,
    checkedInAt: g.checkedInAt?.toISOString() ?? null,
  };
}

/** Semua ORANG di daftar tamu (undangan grup bukan orang — anggotanya yang tercatat). */
export async function deskGuests(invitationId: string) {
  const rows = await db.guest.findMany({
    where: { invitationId, kind: { not: "GROUP" } },
    orderBy: [{ name: "asc" }],
    select: DESK_SELECT,
    take: MAX_GUESTS,
  });
  return rows.map(deskView);
}

/** Check-in lewat QR / daftar. `already` = sudah check-in sebelumnya. */
export async function deskCheckIn(invitationId: string, key: string) {
  const g = await db.guest.findUnique({
    where: { invitationId_slug: { invitationId, slug: String(key).slice(0, 60) } },
    select: { id: true, ...DESK_SELECT },
  });
  if (!g) throw new CheckinError("QR tidak dikenal: tamu tidak ada di daftar.", 404);
  if (g.kind === "GROUP")
    throw new CheckinError(
      `Ini QR undangan grup "${g.name}". Minta tamu membuat QR atas namanya, atau cari namanya.`,
    );
  if (g.checkedInAt) return { already: true, guest: deskView(g) };
  // dua HP panitia memindai bersamaan → hanya satu yang mencatat
  const r = await db.guest.updateMany({
    where: { id: g.id, checkedInAt: null },
    data: { checkedInAt: new Date() },
  });
  const fresh = await db.guest.findUniqueOrThrow({ where: { id: g.id }, select: DESK_SELECT });
  return { already: r.count === 0, guest: deskView(fresh) };
}

/** Tamu dadakan (belum ada di daftar) → langsung tercatat hadir. */
export async function deskAddGuest(invitationId: string, rawName: string) {
  const name = guestNameSchema.safeParse(rawName);
  if (!name.success || name.data.length < 2) throw new CheckinError("Nama tamu minimal 2 huruf.");
  const taken = await db.guest.findFirst({
    where: {
      invitationId,
      kind: { not: "GROUP" },
      name: { equals: name.data, mode: "insensitive" },
    },
    select: DESK_SELECT,
  });
  if (taken)
    throw new CheckinError(
      `"${taken.name}" sudah ada di daftar. Cari namanya, atau tulis nama yang berbeda (mis. tambah asal/kota).`,
      409,
    );
  if ((await db.guest.count({ where: { invitationId } })) >= MAX_GUESTS)
    throw new CheckinError("Daftar tamu sudah penuh.", 409);
  const g = await db.guest.create({
    data: {
      invitationId,
      name: name.data,
      slug: `${slugBase(name.data)}-${randomBytes(3).toString("hex")}`,
      kind: "PERSONAL",
      addedAtDesk: true,
      checkedInAt: new Date(),
    },
    select: DESK_SELECT,
  });
  return deskView(g);
}

/** Batalkan check-in yang keliru. */
export async function deskUndo(invitationId: string, key: string) {
  const r = await db.guest.updateMany({
    where: { invitationId, slug: String(key).slice(0, 60), kind: { not: "GROUP" } },
    data: { checkedInAt: null },
  });
  if (!r.count) throw new CheckinError("Tamu tidak ditemukan.", 404);
}

/** Status awal halaman panitia: sudah boleh masuk? PIN sudah diatur? */
export async function deskPageState(inv: { id: string; userId: string }) {
  const st = await pinState(inv.id);
  const viaSession = await hasDeskSession(inv.id, st.checkinPinVersion);
  const authorized = viaSession || (await deskAuthorized(inv));
  return {
    authorized,
    /** Masuk lewat akun pemilik/admin (bukan PIN): tidak ada tombol "Keluar". */
    viaAccount: authorized && !viaSession,
    pinSet: !!st.checkinPinHash,
  };
}
