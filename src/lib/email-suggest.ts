/**
 * Saran perbaikan salah ketik domain email yang umum ("budi@gmial.com" →
 * "budi@gmail.com"). Murni (tanpa server), dipakai di form klien.
 */
const DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.id",
  "ymail.com",
  "hotmail.com",
  "outlook.com",
  "outlook.co.id",
  "live.com",
  "icloud.com",
  "me.com",
  "rocketmail.com",
  "proton.me",
  "protonmail.com",
];
/** Domain asli yang mirip domain di atas — jangan dianggap salah ketik. */
const ALSO_VALID = [
  "mail.com",
  "email.com",
  "gmx.com",
  "aol.com",
  "zoho.com",
  "yandex.com",
  "msn.com",
  "qq.com",
  "mac.com",
  "fb.com",
  "live.cn",
  "yahoo.co.uk",
  "yahoo.com.sg",
  "yahoo.com.my",
  "hotmail.co.uk",
  "outlook.co.uk",
];

/** Jarak Damerau–Levenshtein (dengan transposisi bersebelahan). */
function distance(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** Email yang disarankan, atau null bila tidak ada yang mencurigakan. */
export function suggestEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!domain || DOMAINS.includes(domain) || ALSO_VALID.includes(domain)) return null;
  // "gmail" / "yahoo" tanpa akhiran
  const bare = DOMAINS.find((d) => d.split(".")[0] === domain);
  if (bare) return `${local}@${bare}`;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const d of DOMAINS) {
    const n = distance(domain, d);
    if (n < bestDist) {
      best = d;
      bestDist = n;
    }
  }
  // cukup dekat untuk dianggap salah ketik, bukan domain kantor/sekolah lain
  // domain pendek (≤6 huruf, mis. "abc.id") terlalu mudah "mirip" — hanya beda 1 yang disarankan
  const limit = domain.length <= 6 ? 1 : 2;
  return best && bestDist <= limit ? `${local}@${best}` : null;
}
