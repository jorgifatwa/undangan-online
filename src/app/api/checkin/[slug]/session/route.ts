import { deskLogin } from "@/lib/checkin/service";
import { endDeskSession } from "@/lib/checkin/session";

import { deskInvitation, errorResponse, json, readJson } from "../_shared";

/** Masuk (PIN 6 angka) / keluar halaman panitia di HP ini. */
export const runtime = "nodejs";
type Ctx = { params: Promise<{ slug: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const inv = await deskInvitation((await params).slug);
  if (!inv) return json({ error: "Buku tamu digital tidak aktif." }, 404);
  const body = await readJson(req);
  try {
    await deskLogin(inv.id, typeof body?.pin === "string" ? body.pin : "");
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const inv = await deskInvitation((await params).slug);
  if (inv) await endDeskSession(inv.id);
  return json({ ok: true });
}
