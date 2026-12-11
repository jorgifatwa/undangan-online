import "server-only";

import { CheckinError, deskAuthorized, publicCheckinInvitation } from "@/lib/checkin/service";

export const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: HEADERS });

export function errorResponse(e: unknown) {
  if (e instanceof CheckinError) return json({ error: e.message }, e.status);
  throw e;
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > 2_000) return null;
  try {
    const b = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Undangan tayang + add-on aktif (404 bila tidak). */
export async function deskInvitation(slug: string) {
  return publicCheckinInvitation(slug);
}

/** Undangan + panitia yang sah (sesi PIN / pemilik / admin), atau Response galat. */
export async function authorizedDesk(slug: string) {
  const inv = await publicCheckinInvitation(slug);
  if (!inv) return { error: json({ error: "Buku tamu digital tidak aktif." }, 404) } as const;
  if (!(await deskAuthorized(inv)))
    return { error: json({ error: "Sesi panitia berakhir. Masukkan PIN lagi." }, 401) } as const;
  return { inv } as const;
}
