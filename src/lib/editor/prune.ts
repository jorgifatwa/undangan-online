/**
 * Bersihkan nilai form sebelum divalidasi/disimpan:
 *  - string kosong / spasi → undefined
 *  - NaN (input angka kosong) → undefined
 *  - objek yang semua isinya kosong (mis. data ayah yang tidak diisi:
 *    { name: "", deceased: false }) → undefined
 *  - item array yang seluruhnya kosong dibuang
 *  - KECUALI subtree sakelar (photoDecor): `false` di sana disimpan apa adanya
 * Dengan begitu field opsional yang dibiarkan kosong tidak dianggap salah.
 */
/** Subtree tempat `false` BERMAKNA (sakelar yang dimatikan), bukan isian kosong. */
const FALSE_MEANINGFUL = new Set(["photoDecor"]);

export function prune(value: unknown, keepFalse = false): unknown {
  return walk(value, keepFalse).v;
}

/**
 * Peta posisi: item array yang kosong dibuang → indeks setelah prune bergeser.
 * `kept[j]` = indeks ASLI item ke-j hasil prune (agar galat tampil di baris yang benar).
 */
export interface IndexTree {
  kept?: number[];
  items?: (IndexTree | undefined)[];
  keys?: Record<string, IndexTree | undefined>;
}

/** prune + peta posisi aslinya. */
export function pruneWithIndex(value: unknown): { value: unknown; tree: IndexTree | undefined } {
  const r = walk(value, false);
  return { value: r.v, tree: r.t };
}

function walk(value: unknown, keepFalse: boolean): { v: unknown; t?: IndexTree } {
  if (typeof value === "string") return { v: value.trim() === "" ? undefined : value };
  if (typeof value === "number") return { v: Number.isNaN(value) ? undefined : value };
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    const kept: number[] = [];
    const items: (IndexTree | undefined)[] = [];
    value.forEach((item, i) => {
      const r = walk(item, keepFalse);
      if (r.v === undefined) return;
      out.push(r.v);
      kept.push(i);
      items.push(r.t);
    });
    return { v: out, t: { kept, items } };
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    const keys: Record<string, IndexTree | undefined> = {};
    let meaningful = false;
    for (const [k, v] of Object.entries(value)) {
      const r = walk(v, keepFalse || FALSE_MEANINGFUL.has(k));
      const p = r.v;
      if (p === undefined) continue;
      out[k] = p;
      keys[k] = r.t;
      // boolean false & array kosong saja tidak membuat objek "terisi" — kecuali
      // di subtree sakelar (photoDecor: { coverHat: { show: false } } harus tersimpan)
      if ((p !== false || keepFalse) && !(Array.isArray(p) && p.length === 0)) meaningful = true;
    }
    const keep = meaningful || (Object.keys(out).length > 0 && isTopLevelish(out));
    return keep ? { v: out, t: { keys } } : { v: undefined };
  }
  return { v: value };
}

/** Path galat atas data hasil prune ("gift.accounts.0.number") → path di form asli. */
export function originalPath(path: string, tree: IndexTree | undefined): string {
  const out: string[] = [];
  let t = tree;
  for (const seg of path.split(".")) {
    if (t?.kept && /^\d+$/.test(seg)) {
      const j = Number(seg);
      out.push(String(t.kept[j] ?? j));
      t = t.items?.[j];
    } else {
      out.push(seg);
      t = t?.keys?.[seg];
    }
  }
  return out.join(".");
}

/** Objek galat react-hook-form (bersarang) atas data hasil prune → posisi asli. */
export function remapErrors<T>(errors: T, tree: IndexTree | undefined): T {
  if (!tree || !errors || typeof errors !== "object") return errors;
  if (Array.isArray(errors) && tree.kept) {
    const res: unknown[] = [];
    errors.forEach((e, j) => {
      if (e !== undefined) res[tree.kept![j] ?? j] = remapErrors(e, tree.items?.[j]);
    });
    for (const k of Object.keys(errors))
      if (!/^\d+$/.test(k))
        (res as unknown as Record<string, unknown>)[k] = (
          errors as unknown as Record<string, unknown>
        )[k];
    return res as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(errors as Record<string, unknown>))
    out[k] = k === "ref" ? v : remapErrors(v, tree.keys?.[k]);
  return out as T;
}

/** Objek tingkat atas yang hanya berisi array kosong tetap dipertahankan (mis. { strip: [] }). */
function isTopLevelish(o: Record<string, unknown>) {
  return Object.values(o).every((v) => Array.isArray(v));
}
