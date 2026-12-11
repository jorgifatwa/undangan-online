import { deskAddGuest, deskCheckIn, deskGuests, deskUndo } from "@/lib/checkin/service";

import { authorizedDesk, errorResponse, json, readJson } from "./_shared";

/**
 * Halaman panitia (Buku Tamu Digital):
 *  GET              → daftar tamu + status hadir
 *  POST {key}       → check-in (scan QR / pilih dari daftar)
 *  POST {name}      → tamu dadakan, langsung hadir
 *  DELETE ?key=     → batalkan check-in
 */
export const runtime = "nodejs";
type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const d = await authorizedDesk((await params).slug);
  if ("error" in d) return d.error;
  return json({ guests: await deskGuests(d.inv.id) });
}

export async function POST(req: Request, { params }: Ctx) {
  const d = await authorizedDesk((await params).slug);
  if ("error" in d) return d.error;
  const body = await readJson(req);
  if (!body) return json({ error: "Format kiriman tidak valid." }, 400);
  try {
    if (typeof body.key === "string" && body.key)
      return json(await deskCheckIn(d.inv.id, body.key));
    if (typeof body.name === "string")
      return json({ already: false, guest: await deskAddGuest(d.inv.id, body.name) });
    return json({ error: "Format kiriman tidak valid." }, 400);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const d = await authorizedDesk((await params).slug);
  if ("error" in d) return d.error;
  const key = new URL(req.url).searchParams.get("key") ?? "";
  try {
    await deskUndo(d.inv.id, key);
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
