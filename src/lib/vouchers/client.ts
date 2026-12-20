/**
 * Kode voucher dari link mitra (?voucher=KODE) disimpan di browser 30 hari,
 * agar tetap terbawa dari landing/tema sampai checkout. Hanya pengisian
 * otomatis — keabsahan & potongan selalu dicek server.
 */
const KEY = "undangku:voucher";
const TTL_MS = 30 * 86400_000;

export function rememberVoucher(code: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {
    /* mode privat */
  }
}

export function recallVoucher(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { code?: string; at?: number };
    return v?.code && v.at && Date.now() - v.at < TTL_MS ? v.code : null;
  } catch {
    return null;
  }
}

export function forgetVoucher() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}

/** Baca ?voucher= (atau ?kode=) dari URL saat ini lalu simpan. */
export function captureVoucherFromUrl(): string | null {
  try {
    const p = new URLSearchParams(window.location.search);
    const raw = (p.get("voucher") ?? p.get("kode") ?? "").trim();
    const code = raw.toUpperCase().replace(/\s+/g, "").slice(0, 24);
    if (/^[A-Z0-9-]{3,24}$/.test(code)) {
      rememberVoucher(code);
      return code;
    }
  } catch {
    /* abaikan */
  }
  return null;
}
