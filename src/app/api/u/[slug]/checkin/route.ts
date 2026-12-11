import {
  CheckinError,
  createSelfPass,
  passLookup,
  publicCheckinInvitation,
} from "@/lib/checkin/service";

/**
 * QR check-in tamu (Buku Tamu Digital):
 *  GET  ?g=kunci        → QR tersimpan di HP masih berlaku? (404 = dihapus pemilik)
 *  POST {name, g?}      → QR baru dari link grup / link umum
 */
export const runtime = "nodejs";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const notFound = () =>
  Response.json({ error: "Tidak ditemukan" }, { status: 404, headers: HEADERS });

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const inv = await publicCheckinInvitation((await params).slug);
  if (!inv) return notFound();
  const key = new URL(req.url).searchParams.get("g")?.trim();
  if (!key) return notFound();
  const found = await passLookup(inv.id, key);
  return found ? Response.json(found, { headers: HEADERS }) : notFound();
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const inv = await publicCheckinInvitation((await params).slug);
  if (!inv) return notFound();
  if (Number(req.headers.get("content-length") ?? 0) > 2_000)
    return Response.json({ error: "Kiriman terlalu besar." }, { status: 413, headers: HEADERS });
  let body: { name?: unknown; g?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Format kiriman tidak valid." },
      { status: 400, headers: HEADERS },
    );
  }
  try {
    const pass = await createSelfPass(
      inv.id,
      typeof body.name === "string" ? body.name : "",
      typeof body.g === "string" && body.g ? body.g : undefined,
    );
    return Response.json({ name: pass.name, key: pass.slug }, { headers: HEADERS });
  } catch (e) {
    if (e instanceof CheckinError)
      return Response.json({ error: e.message }, { status: e.status, headers: HEADERS });
    throw e;
  }
}
