import type { z } from "zod";

/**
 * Aturan tambahan yang HANYA berlaku saat menyimpan (editor & server). Tidak
 * dimasukkan ke schema dasar karena schema dasar juga dipakai membaca data
 * yang sudah tersimpan — data lama yang melanggar aturan baru tetap tampil.
 */
type Issue = { path: (string | number)[]; message: string };

const isRealDate = (d: unknown) => {
  if (typeof d !== "string") return true;
  const t = new Date(`${d}T12:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
};
const digits = (s: string) => s.replace(/\D/g, "").length;
const PHONE_CHARS = /^[\d\s()+.-]+$/;
const ACCOUNT_CHARS = /^[\d\s.+-]+$/;

export function saveRuleIssues(data: unknown): Issue[] {
  const out: Issue[] = [];
  const d = (data ?? {}) as {
    events?: {
      date?: string;
      startTime?: string;
      endTime?: string;
      untilFinished?: boolean;
    }[];
    gift?: {
      accounts?: { number?: string }[];
      confirmContacts?: { phone?: string }[];
      physical?: { phone?: string };
    };
  };
  d.events?.forEach((e, i) => {
    if (!isRealDate(e.date))
      out.push({ path: ["events", i, "date"], message: "Tanggal tidak valid." });
    // "00:00" = sampai tengah malam (boleh)
    if (
      e.startTime &&
      e.endTime &&
      !e.untilFinished &&
      e.endTime !== "00:00" &&
      e.endTime <= e.startTime
    )
      out.push({
        path: ["events", i, "endTime"],
        message: "Jam selesai harus setelah jam mulai.",
      });
  });
  d.gift?.accounts?.forEach((a, i) => {
    if (a.number && (!ACCOUNT_CHARS.test(a.number) || digits(a.number) < 5))
      out.push({
        path: ["gift", "accounts", i, "number"],
        message: "Nomor rekening/e-wallet hanya berisi angka.",
      });
  });
  const phone = (v: string | undefined, path: Issue["path"]) => {
    if (v && (!PHONE_CHARS.test(v) || digits(v) < 8 || digits(v) > 15))
      out.push({ path, message: "Nomor HP tidak valid (contoh 0812 3456 7890)." });
  };
  d.gift?.confirmContacts?.forEach((c, i) =>
    phone(c.phone, ["gift", "confirmContacts", i, "phone"]),
  );
  phone(d.gift?.physical?.phone, ["gift", "physical", "phone"]);
  return out;
}

/** Schema + aturan saat-simpan (untuk resolver editor & simpan di server). */
export function withSaveRules<T extends z.ZodType>(schema: T) {
  return schema.superRefine((data, ctx) => {
    for (const i of saveRuleIssues(data))
      ctx.addIssue({ code: "custom", path: i.path, message: i.message });
  });
}
