import { childKicker, isHostEvent, occasionKind, type SupportedEvent } from "@/lib/event-types";
import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { isCouple, type AnyInvitationData } from "@/schemas";
import { coupleNames } from "@/themes/_shared/format";

/**
 * Bahan berbagi undangan: judul/deskripsi pratinjau link (OG) dan pesan
 * WhatsApp dari template yang bisa diubah pemilik. Aman dipakai di client.
 */
export interface ShareInfo {
  eventType: SupportedEvent;
  /** "Kirana & Galih" / "Aira" */
  names: string;
  /** "Undangan Pernikahan" / "Undangan Ulang Tahun ke-6" */
  heading: string;
  /** "Sabtu, 12 Desember 2026" */
  dateLabel: string;
  city?: string;
  greeting: "islami" | "umum";
  /** Syukuran/reuni/komunitas: nama acara huruf kecil untuk pesan WA, mis. "reuni akbar". */
  occasion?: string;
  /** Judul & deskripsi pratinjau link buatan pemilik (kosong = otomatis). */
  custom?: { title?: string; description?: string };
}

export function shareInfo(inv: AnyInvitationData): ShareInfo {
  const ev = firstEvent(inv.data.events);
  const city = ev.city ?? inv.data.events.find((e) => e.city)?.city;
  const greeting = inv.data.greeting?.style ?? "umum";
  const sp = inv.data.sharePreview;
  const custom =
    sp?.title || sp?.description ? { title: sp.title, description: sp.description } : undefined;
  if (isCouple(inv))
    return {
      eventType: inv.eventType,
      names: coupleNames(inv.data),
      heading: inv.eventType === "LAMARAN" ? "Undangan Lamaran" : "Undangan Pernikahan",
      dateLabel: eventDateLabel(ev),
      city,
      greeting,
      custom,
    };
  const c = inv.data.celebrant;
  return {
    eventType: inv.eventType,
    names: c.nickname ?? c.name,
    heading:
      inv.eventType === "BIRTHDAY"
        ? c.age
          ? `Undangan Ulang Tahun ke-${c.age}`
          : "Undangan Ulang Tahun"
        : `Undangan ${childKicker(inv.eventType, undefined, inv.data.occasion)}`,
    dateLabel: eventDateLabel(ev),
    city,
    greeting,
    custom,
    ...(isHostEvent(inv.eventType)
      ? { occasion: occasionKind(inv.eventType, inv.data.occasion).title.toLowerCase() }
      : {}),
  };
}

/** Isi sisipan {nama_tamu} / {nama_acara} / {tanggal} di judul/deskripsi pratinjau. */
function fillPreview(text: string, i: ShareInfo, guestName?: string | null) {
  const v: Record<string, string> = {
    "{nama_tamu}": guestName?.trim() || DEFAULT_GUEST,
    "{nama_acara}": i.names,
    "{tanggal}": i.dateLabel,
  };
  return text.replace(/\{(nama_tamu|nama_acara|tanggal)\}/g, (k) => v[k]).trim();
}

/** "Undangan Pernikahan Kirana & Galih" (atau judul buatan pemilik). */
export const metaTitle = (i: ShareInfo) =>
  i.custom?.title ? fillPreview(i.custom.title, i) : `${i.heading} ${i.names}`;

/** Judul & deskripsi otomatis (tanpa buatan pemilik) — untuk "Kembalikan bawaan". */
export const autoTitle = (i: ShareInfo) => `${i.heading} ${i.names}`;

export function metaDescription(i: ShareInfo, guestName?: string | null) {
  if (i.custom?.description) return fillPreview(i.custom.description, i, guestName);
  const when = [i.dateLabel, i.city].filter(Boolean).join(" · ");
  const to = guestName ? `Kepada ${guestName}. ` : "";
  return `${to}${when}. Buka untuk detail acara, lokasi & konfirmasi kehadiran.`;
}

// ------------------------------ Pesan WhatsApp ------------------------------

export const MAX_TEMPLATE = 2000;
/** Sapaan pengganti {nama_tamu} bila nama tamu dikosongkan. */
export const DEFAULT_GUEST = "Bapak/Ibu/Saudara/i";

export const PLACEHOLDERS = [
  { key: "{nama_tamu}", label: "Nama tamu" },
  { key: "{link}", label: "Link undangan" },
  { key: "{nama_acara}", label: "Nama mempelai / anak / tuan rumah" },
  { key: "{tanggal}", label: "Tanggal acara" },
] as const;

export function defaultTemplate(i: Pick<ShareInfo, "eventType" | "greeting" | "occasion">): string {
  if (i.eventType === "BIRTHDAY")
    return [
      "Halo {nama_tamu}! 🎉",
      "",
      "Dengan senang hati kami mengundang kamu ke pesta ulang tahun *{nama_acara}* pada {tanggal}.",
      "",
      "Detail acara & konfirmasi kehadiran:",
      "{link}",
      "",
      "Sampai jumpa di sana!",
    ].join("\n");
  const islami = i.greeting === "islami";
  if (i.eventType === "AQIQAH" || i.eventType === "KHITANAN")
    return [
      islami ? "Assalamu'alaikum Warahmatullahi Wabarakatuh" : "Salam sejahtera,",
      "",
      "Kepada Yth.",
      "{nama_tamu}",
      "",
      `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri ${
        i.eventType === "AQIQAH" ? "tasyakuran aqiqah" : "walimatul khitan"
      } putra/putri kami:`,
      "",
      "*{nama_acara}*",
      "{tanggal}",
      "",
      "Informasi lengkap acara dapat dilihat melalui tautan berikut:",
      "{link}",
      "",
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa.",
      "",
      islami ? "Wassalamu'alaikum Warahmatullahi Wabarakatuh" : "Terima kasih.",
    ].join("\n");
  if (i.eventType === "REUNI" || i.eventType === "KOMUNITAS")
    return [
      islami ? "Assalamu'alaikum Warahmatullahi Wabarakatuh" : "Halo,",
      "",
      "Kepada Yth.",
      "{nama_tamu}",
      "",
      i.eventType === "REUNI"
        ? `Dengan penuh kerinduan, kami mengundang rekan-rekan untuk hadir di acara ${
            i.occasion ?? "reuni"
          } {nama_acara} pada {tanggal}.`
        : `Dengan senang hati, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara ${
            i.occasion ?? "komunitas"
          } {nama_acara} pada {tanggal}.`,
      "",
      "Informasi lengkap acara & konfirmasi kehadiran ada di tautan berikut:",
      "{link}",
      "",
      i.eventType === "REUNI"
        ? "Sampai jumpa, mari kita ukir kenangan baru bersama!"
        : "Sampai jumpa di acara kami!",
      "",
      islami ? "Wassalamu'alaikum Warahmatullahi Wabarakatuh" : "Salam hangat,",
      "Panitia",
    ].join("\n");
  if (i.eventType === "SYUKURAN")
    return [
      islami ? "Assalamu'alaikum Warahmatullahi Wabarakatuh" : "Salam sejahtera,",
      "",
      "Kepada Yth.",
      "{nama_tamu}",
      "",
      `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara ${
        i.occasion ?? "tasyakuran"
      } kami pada {tanggal}.`,
      "",
      "Informasi lengkap acara dapat dilihat melalui tautan berikut:",
      "{link}",
      "",
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      "",
      islami ? "Wassalamu'alaikum Warahmatullahi Wabarakatuh" : "Terima kasih.",
      "",
      "Kami yang berbahagia,",
      "{nama_acara}",
    ].join("\n");
  return [
    islami ? "Assalamu'alaikum Warahmatullahi Wabarakatuh" : "Salam sejahtera,",
    "",
    "Kepada Yth.",
    "{nama_tamu}",
    "",
    `Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara ${
      i.eventType === "LAMARAN" ? "lamaran" : "pernikahan"
    } kami:`,
    "",
    "*{nama_acara}*",
    "{tanggal}",
    "",
    "Informasi lengkap acara dapat dilihat melalui tautan berikut:",
    "{link}",
    "",
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    "",
    islami ? "Wassalamu'alaikum Warahmatullahi Wabarakatuh" : "Terima kasih.",
    "",
    "Kami yang berbahagia,",
    "{nama_acara}",
  ].join("\n");
}

export function renderShareMessage(
  template: string,
  v: { guestName?: string | null; link: string; info: ShareInfo },
): string {
  const values: Record<string, string> = {
    "{nama_tamu}": v.guestName?.trim() || DEFAULT_GUEST,
    "{link}": v.link,
    "{nama_acara}": v.info.names,
    "{tanggal}": v.info.dateLabel,
  };
  return template.replace(/\{(nama_tamu|link|nama_acara|tanggal)\}/g, (k) => values[k]);
}

/**
 * Nomor WA → format internasional tanpa "+" (08xx → 628xx). null bila kosong
 * atau tidak masuk akal.
 */
export function normalizeWaNumber(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (!d) return null;
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00"))
    d = d.slice(2); // awalan internasional 00
  else if (d.startsWith("0")) d = `62${d.slice(1)}`;
  else if (d.startsWith("8")) d = `62${d}`;
  // "+62 (0)812…" / "62 0812…" → buang 0 setelah kode negara
  if (d.startsWith("620")) d = `62${d.slice(3)}`;
  return /^\d{8,15}$/.test(d) ? d : null;
}

/** Link wa.me: dengan nomor → langsung ke chat tamu; tanpa nomor → pilih kontak. */
export function waLink(message: string, phone?: string | null): string {
  return `https://wa.me/${phone ?? ""}?text=${encodeURIComponent(message)}`;
}
