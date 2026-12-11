import "server-only";

import { randomBytes } from "node:crypto";

import { z } from "zod";

import { db } from "@/lib/db";
import { normalizeWaNumber } from "@/lib/invitations/share";

/**
 * DAFTAR TAMU milik pemilik undangan (pembeli / admin) untuk mengirim
 * undangan personal lewat WhatsApp. Semua fungsi memeriksa kepemilikan.
 */
export const MAX_GUESTS = 2000;
export const MAX_BULK = 500;

export class GuestError extends Error {}

async function owned(userId: string, invitationId: string) {
  const inv = await db.invitation.findFirst({
    where: { id: String(invitationId), userId },
    select: { id: true },
  });
  if (!inv) throw new GuestError("Undangan tidak ditemukan.");
  return inv;
}

export const guestNameSchema = z
  .string()
  .transform((v) =>
    v
      .replace(/[\u0000-\u001f\u007f<>]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  )
  .pipe(z.string().min(1, "Nama tamu wajib diisi").max(80, "Nama maksimal 80 karakter"));
const groupSchema = z
  .string()
  .transform((v) =>
    v
      .replace(/[\u0000-\u001f\u007f<>]/g, "")
      .trim()
      .slice(0, 40),
  )
  .optional();

export type GuestKindInput = "PERSONAL" | "GROUP" | "PAPER";
export interface GuestInput {
  name: string;
  phone?: string | null;
  group?: string | null;
  /** Bawaan PERSONAL. GROUP = satu link untuk grup WA; PAPER = undangan cetak. */
  kind?: GuestKindInput;
  /** Nomor baris di teks tempel massal (untuk pesan galat). */
  line?: number;
}

export function slugBase(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 30) || "tamu"
  );
}

function clean(input: GuestInput) {
  const name = guestNameSchema.parse(input.name);
  const phoneRaw = input.phone?.trim();
  const phone = phoneRaw ? normalizeWaNumber(phoneRaw) : null;
  if (phoneRaw && !phone) throw new GuestError(`Nomor WA "${phoneRaw}" tidak valid.`);
  const group = groupSchema.parse(input.group ?? undefined) || null;
  const kind: GuestKindInput =
    input.kind === "GROUP" || input.kind === "PAPER" ? input.kind : "PERSONAL";
  // undangan grup dikirim ke grup WA → tidak punya nomor pribadi
  return { name, phone: kind === "GROUP" ? null : phone, group, kind };
}

export function guestView(g: {
  id: string;
  name: string;
  slug: string;
  group: string | null;
  phone: string | null;
  sentAt: Date | null;
  createdAt: Date;
  kind: GuestKindInput;
  parentId: string | null;
  selfAdded: boolean;
  attendance: "HADIR" | "TIDAK_HADIR" | "RAGU" | null;
  pax: number | null;
  respondedAt: Date | null;
}) {
  return {
    id: g.id,
    name: g.name,
    slug: g.slug,
    group: g.group,
    phone: g.phone,
    sentAt: g.sentAt?.toISOString() ?? null,
    createdAt: g.createdAt.toISOString(),
    kind: g.kind,
    parentId: g.parentId,
    selfAdded: g.selfAdded,
    attendance: g.attendance,
    pax: g.pax,
    respondedAt: g.respondedAt?.toISOString() ?? null,
  };
}
export type GuestView = ReturnType<typeof guestView>;

export async function listGuests(userId: string, invitationId: string) {
  await owned(userId, invitationId);
  const rows = await db.guest.findMany({
    where: { invitationId },
    orderBy: [{ createdAt: "desc" }],
    take: MAX_GUESTS,
  });
  return rows.map(guestView);
}

/** Tambah satu / banyak tamu. Baris yang gagal dilaporkan, sisanya tetap masuk. */
export async function addGuests(
  userId: string,
  invitationId: string,
  inputs: GuestInput[],
  /** Tempel massal: lewati tamu yang sudah ada (nama + nomor sama). */
  skipExisting = false,
) {
  await owned(userId, invitationId);
  if (inputs.length === 0) throw new GuestError("Tidak ada tamu untuk ditambahkan.");
  if (inputs.length > MAX_BULK) throw new GuestError(`Maksimal ${MAX_BULK} tamu sekali tambah.`);
  const count = await db.guest.count({ where: { invitationId } });
  if (count + inputs.length > MAX_GUESTS)
    throw new GuestError(`Maksimal ${MAX_GUESTS} tamu per undangan.`);

  const errors: string[] = [];
  const rows: {
    name: string;
    phone: string | null;
    group: string | null;
    kind: GuestKindInput;
    slug: string;
  }[] = [];
  // tamu yang sama (nama + nomor) tidak dimasukkan dua kali — mis. daftar ditempel ulang
  const key = (name: string, phone: string | null) => `${name.toLowerCase()}|${phone ?? ""}`;
  const seen = new Set(
    (skipExisting
      ? await db.guest.findMany({
          where: { invitationId },
          select: { name: true, phone: true },
          take: MAX_GUESTS,
        })
      : []
    ).map((g) => key(g.name, g.phone)),
  );
  let skipped = 0;
  for (const [i, input] of inputs.entries()) {
    try {
      const c = clean(input);
      if (skipExisting && seen.has(key(c.name, c.phone))) {
        skipped++;
        continue;
      }
      seen.add(key(c.name, c.phone));
      rows.push({ ...c, slug: `${slugBase(c.name)}-${randomBytes(3).toString("hex")}` });
    } catch (e) {
      const msg =
        e instanceof GuestError
          ? e.message
          : e instanceof z.ZodError
            ? e.issues[0].message
            : "tidak valid";
      errors.push(`Baris ${input.line ?? i + 1}: ${msg}`);
    }
  }
  if (rows.length)
    await db.guest.createMany({
      data: rows.map((r) => ({ ...r, invitationId })),
      skipDuplicates: true,
    });
  return { added: rows.length, skipped, errors };
}

export async function updateGuest(
  userId: string,
  invitationId: string,
  guestId: string,
  input: GuestInput,
) {
  await owned(userId, invitationId);
  const cur = await db.guest.findFirst({
    where: { id: guestId, invitationId },
    select: { kind: true },
  });
  if (!cur) throw new GuestError("Tamu tidak ditemukan.");
  // undangan grup tetap grup (anggotanya terhubung ke link-nya); tamu biasa
  // hanya bisa pindah antara pribadi ↔ cetak
  const wantKind = cur.kind === "GROUP" ? "GROUP" : input.kind === "PAPER" ? "PAPER" : input.kind;
  const { kind, ...rest } = clean({ ...input, kind: wantKind ?? cur.kind });
  const data = wantKind && wantKind !== "GROUP" ? { ...rest, kind } : rest;
  if (cur.kind === "GROUP") data.phone = null;
  await db.guest.update({ where: { id: guestId }, data });
}

export async function deleteGuests(userId: string, invitationId: string, ids: string[]) {
  await owned(userId, invitationId);
  const r = await db.guest.deleteMany({
    where: { id: { in: ids.slice(0, MAX_GUESTS) }, invitationId },
  });
  return r.count;
}

/** Tandai terkirim (sent=true) atau reset (sent=false). */
export async function markGuestsSent(
  userId: string,
  invitationId: string,
  ids: string[],
  sent: boolean,
) {
  await owned(userId, invitationId);
  const r = await db.guest.updateMany({
    where: { id: { in: ids.slice(0, MAX_GUESTS) }, invitationId },
    data: { sentAt: sent ? new Date() : null },
  });
  return r.count;
}

/** Pemilik mengisi kehadiran sendiri (mis. tamu undangan cetak yang konfirmasi lewat telepon). */
export async function setGuestAttendance(
  userId: string,
  invitationId: string,
  ids: string[],
  attendance: "HADIR" | "TIDAK_HADIR" | null,
  pax?: number,
) {
  await owned(userId, invitationId);
  const r = await db.guest.updateMany({
    where: { id: { in: ids.slice(0, MAX_GUESTS) }, invitationId, kind: { not: "GROUP" } },
    data: {
      attendance,
      pax: attendance === "HADIR" ? Math.min(10, Math.max(1, pax ?? 1)) : null,
      respondedAt: attendance ? new Date() : null,
    },
  });
  return r.count;
}

/**
 * RSVP/ucapan lewat link tamu (?g={slug}) → kehadiran tercatat di daftar tamu.
 *  - PERSONAL / PAPER: kehadiran tamu itu diperbarui.
 *  - GROUP: yang mengisi dicatat sebagai anggota grup (dicari dari nama yang
 *    sama di grup itu, atau dibuat baru) — undangan grupnya sendiri tidak berubah.
 * Mengembalikan id tamu untuk Rsvp.guestId, atau null bila link tidak dikenal.
 */
export async function recordGuestResponse(
  invitationId: string,
  guestKey: string,
  input: { name: string; attendance?: "HADIR" | "TIDAK_HADIR" | "RAGU"; pax?: number },
): Promise<string | null> {
  const key = String(guestKey).slice(0, 60);
  const g = await db.guest.findUnique({
    where: { invitationId_slug: { invitationId, slug: key } },
    select: { id: true, kind: true, name: true, group: true },
  });
  if (!g) return null;
  const att = input.attendance
    ? {
        attendance: input.attendance,
        pax: input.attendance === "HADIR" ? (input.pax ?? 1) : null,
        respondedAt: new Date(),
      }
    : {};
  if (g.kind !== "GROUP") {
    if (input.attendance) await db.guest.update({ where: { id: g.id }, data: att });
    return g.id;
  }
  // anggota grup: hanya dicatat saat mengisi kehadiran (ucapan saja tidak menambah tamu)
  if (!input.attendance) return null;
  const name = guestNameSchema.safeParse(input.name);
  if (!name.success) return null;
  const existing = await db.guest.findFirst({
    where: { invitationId, parentId: g.id, name: { equals: name.data, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) {
    await db.guest.update({ where: { id: existing.id }, data: att });
    return existing.id;
  }
  if ((await db.guest.count({ where: { invitationId } })) >= MAX_GUESTS) return null;
  const member = await db.guest.create({
    data: {
      invitationId,
      name: name.data,
      slug: `${slugBase(name.data)}-${randomBytes(3).toString("hex")}`,
      group: g.group ?? g.name,
      kind: "PERSONAL",
      parentId: g.id,
      selfAdded: true,
      ...att,
    },
    select: { id: true },
  });
  return member.id;
}

/**
 * Tempel massal: satu tamu per baris — "Nama", "Nama, 08xx", atau
 * "Nama, 08xx, Grup". Baris kosong diabaikan.
 */
export function parseBulk(text: string): GuestInput[] {
  const out: GuestInput[] = [];
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((x) => x.trim());
    // gelar setelah koma ("Budi, S.Kom", "Dr. Ani, S.T., M.T.") tetap bagian nama
    let n = 1;
    while (n < parts.length && isTitle(parts[n])) n++;
    const name = parts.slice(0, n).filter(Boolean).join(", ");
    const [phone = "", ...rest] = parts.slice(n);
    out.push({ name, phone: phone || null, group: rest.join(" ").trim() || null, line: i + 1 });
  }
  return out;
}

/** Potongan berupa gelar (S.Kom, M.T., S.H., Ph.D) — bukan nomor/grup. */
function isTitle(part: string) {
  return /^[A-Za-z][A-Za-z.\s]{0,11}$/.test(part) && part.includes(".");
}
