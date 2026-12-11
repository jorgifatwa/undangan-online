import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

/**
 * Sesi HP panitia (meja penerima tamu) per undangan: cookie httpOnly berisi
 * `{invitationId}.{versiPIN}.{kedaluwarsa}.{tanda tangan HMAC}`. Mengganti PIN
 * menaikkan versi → semua HP panitia yang lama otomatis keluar.
 */
const DAYS = 3;
const cookieName = (invitationId: string) => `udk_desk_${invitationId}`;

function sign(payload: string) {
  return createHmac("sha256", `${process.env.AUTH_SECRET ?? ""}|checkin`)
    .update(payload)
    .digest("base64url");
}

export async function startDeskSession(invitationId: string, pinVersion: number) {
  const exp = Date.now() + DAYS * 86400_000;
  const payload = `${invitationId}.${pinVersion}.${exp}`;
  (await cookies()).set(cookieName(invitationId), `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endDeskSession(invitationId: string) {
  (await cookies()).delete(cookieName(invitationId));
}

/** Cookie panitia sah untuk undangan & versi PIN ini? */
export async function hasDeskSession(invitationId: string, pinVersion: number) {
  const raw = (await cookies()).get(cookieName(invitationId))?.value;
  if (!raw) return false;
  const parts = raw.split(".");
  if (parts.length !== 4) return false;
  const [id, ver, exp, sig] = parts;
  const payload = `${id}.${ver}.${exp}`;
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return false;
  return id === invitationId && Number(ver) === pinVersion && Number(exp) > Date.now();
}
