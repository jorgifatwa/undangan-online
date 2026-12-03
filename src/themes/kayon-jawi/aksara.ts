/**
 * Transliterasi sederhana Latin → aksara Jawa (Hanacaraka, Unicode A980–A9DF)
 * untuk nama panggilan di tema Kayon Jawi. Ejaan mengikuti kebiasaan modern:
 *  - vokal awal / vokal beruntun → ha (ꦲ) + sandhangan
 *  - "e" → pepet (ꦼ, "Sekar"); "é"/"è" → taling (ꦺ, "Dewi" bisa ditulis "Déwi")
 *  - "o" → taling-tarung (ꦺ…ꦴ)
 *  - konsonan rangkap → pasangan (pangkon ꧀ di antara; font yang membentuk)
 *  - r/y setelah konsonan → cakra ꦿ / pengkal ꦾ ("Sri", "Hendra")
 *  - r/h/ng penutup suku kata → layar ꦂ / wignyan ꦃ / cecak ꦁ
 *  - f, v, z, kh, dz → huruf dasar + cecak telu ꦳; "sy"/"sh" → sa murda ꦯ
 * Mengembalikan null bila nama memuat huruf/angka yang tidak bisa dialihkan,
 * agar tema cukup menyembunyikan baris aksara (tanpa hasil yang keliru).
 */
const BASE: Record<string, string> = {
  h: "ꦲ",
  n: "ꦤ",
  c: "ꦕ",
  r: "ꦫ",
  k: "ꦏ",
  q: "ꦏ",
  d: "ꦢ",
  t: "ꦠ",
  s: "ꦱ",
  w: "ꦮ",
  l: "ꦭ",
  p: "ꦥ",
  dh: "ꦝ",
  j: "ꦗ",
  y: "ꦪ",
  ny: "ꦚ",
  m: "ꦩ",
  g: "ꦒ",
  b: "ꦧ",
  th: "ꦛ",
  ng: "ꦔ",
  sy: "ꦯ",
  sh: "ꦯ",
  f: "ꦥ꦳",
  v: "ꦮ꦳",
  z: "ꦗ꦳",
  kh: "ꦏ꦳",
  dz: "ꦢ꦳",
};
const VOWEL: Record<string, string> = {
  a: "",
  i: "ꦶ",
  u: "ꦸ",
  e: "ꦼ",
  é: "ꦺ",
  è: "ꦺ",
  o: "ꦺꦴ",
};
const PANGKON = "꧀";
const DIGRAPHS = ["ng", "ny", "dh", "th", "sy", "sh", "kh", "dz"];

type Tok = { c: string } | { v: string };

function tokenize(word: string): Tok[] | null {
  const out: Tok[] = [];
  for (let i = 0; i < word.length;) {
    const two = word.slice(i, i + 2);
    if (DIGRAPHS.includes(two)) {
      out.push({ c: two });
      i += 2;
      continue;
    }
    const ch = word[i];
    if (ch === "x") out.push({ c: "k" }, { c: "s" });
    else if (ch in VOWEL) out.push({ v: ch });
    else if (ch in BASE) out.push({ c: ch });
    else return null;
    i++;
  }
  return out;
}

function word(w: string): string | null {
  const toks = tokenize(w);
  if (!toks || toks.length === 0) return null;
  let out = "";
  let prevV: string | null = null;
  let i = 0;
  while (i < toks.length) {
    // kumpulkan gugus konsonan sampai vokal (atau akhir kata)
    const cons: string[] = [];
    while (i < toks.length && "c" in toks[i]) cons.push((toks[i++] as { c: string }).c);
    const v = i < toks.length ? (toks[i++] as { v: string }).v : null;

    if (v === null) {
      // konsonan penutup kata
      cons.forEach((c, k) => {
        const last = k === cons.length - 1;
        if (last && k === 0 && out && c === "r") out += "ꦂ";
        else if (last && k === 0 && out && c === "h") out += "ꦃ";
        else if (last && k === 0 && out && c === "ng") out += "ꦁ";
        else out += BASE[c] + PANGKON;
      });
      break;
    }

    let group = cons;
    // penutup suku kata sebelumnya: r/h/ng → sandhangan panyigeg
    if (out && group.length >= 2) {
      const c0 = group[0];
      if (c0 === "r") out += "ꦂ";
      else if (c0 === "h") out += "ꦃ";
      else if (c0 === "ng") out += "ꦁ";
      if (c0 === "r" || c0 === "h" || c0 === "ng") group = group.slice(1);
    }
    let medial = "";
    if (group.length >= 2) {
      const lastC = group[group.length - 1];
      if (lastC === "r") medial = "ꦿ";
      else if (lastC === "y") medial = "ꦾ";
      if (medial) group = group.slice(0, -1);
    }
    if (group.length === 0) {
      // vokal beruntun: "ia" → iya, "ua" → uwa; selain itu ha
      const glide =
        prevV === "i" || prevV === "é" ? "ꦪ" : prevV === "u" || prevV === "o" ? "ꦮ" : "ꦲ";
      out += glide + medial + VOWEL[v];
      prevV = v;
      continue;
    }
    // konsonan depan gugus → pangkon (membentuk pasangan dengan berikutnya)
    group.forEach((c, k) => {
      out += BASE[c] + (k < group.length - 1 ? PANGKON : "");
    });
    out += medial + VOWEL[v];
    prevV = v;
  }
  return out;
}

export function toAksara(name: string | undefined | null): string | null {
  if (!name) return null;
  const words = name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.'’-]/g, "")
    // "y" di akhir kata setelah konsonan dibaca i ("Rizky")
    .replace(/([^aiueoéè\s])y\b/g, "$1i")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0 || words.length > 3) return null;
  const parts = words.map(word);
  if (parts.some((p) => p === null)) return null;
  return parts.join(" ");
}
