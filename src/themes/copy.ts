import { isHostEvent, occasionKind, type SupportedEvent } from "@/lib/event-types";
import { isCouple, type AnyInvitationData } from "@/schemas/sections";

import { couple, shortName } from "./_shared/format";
import type { ThemeCopyText, ThemeManifest } from "./types";

/**
 * Teks bawaan pembuka, penutup & pengantar amplop: satu sumber untuk tema (bila pengguna tidak
 * menulis sendiri) dan form editor (ditampilkan + isi awal "Ubah teks").
 */
const GIFT =
  "Doa restu dan kehadiran Anda adalah hadiah terindah bagi kami. Namun, jika memberi adalah ungkapan tanda kasih, Anda dapat memberi melalui:";

const GROUP_GIFT =
  "Kehadiran Anda adalah yang terpenting bagi kami. Namun, jika ingin berbagi tanda kasih, Anda dapat memberi melalui:";

/** Amplop mode "Iuran / HTM" (reuni & komunitas berbayar). */
const FEE =
  "Untuk kelancaran acara, iuran / HTM dapat ditransfer melalui rekening berikut. Mohon konfirmasi kepada panitia setelah transfer.";

const CHILD_GIFT =
  "Doa dan kehadiran Anda adalah hadiah terindah bagi kami. Namun, jika memberi adalah ungkapan tanda kasih, Anda dapat memberi melalui:";

export const SHARED_COPY: Required<NonNullable<ThemeManifest["copy"]>> = {
  opening: {
    islami:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan kami.",
    umum: "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami.",
    birthday:
      "Dengan penuh sukacita, kami mengundang kamu untuk hadir dan merayakan hari spesial ini bersama kami!",
    aqiqah:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir pada tasyakuran aqiqah putra/putri kami.",
    khitanan:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir pada walimatul khitan putra/putri kami.",
    lamaran:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara lamaran putra-putri kami.",
    lamaran_umum:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara lamaran putra-putri kami.",
    syukuran:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara {acara} kami.",
    syukuran_umum:
      "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara {acara} kami.",
    reuni:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang rekan-rekan sekalian untuk hadir pada acara {acara} kami. Mari kita sambung kembali silaturahmi yang telah lama terjalin.",
    reuni_umum:
      "Dengan penuh kerinduan, kami mengundang rekan-rekan sekalian untuk hadir pada acara {acara} kami. Mari bertemu kembali dan merajut kenangan bersama.",
    komunitas:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara {acara} kami.",
    komunitas_umum:
      "Dengan penuh semangat kebersamaan, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara {acara} kami.",
  },
  closing: {
    wedding:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.",
    birthday: "Kehadiranmu akan membuat hari spesial ini semakin meriah. Sampai jumpa di pesta!",
    aqiqah:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa untuk buah hati kami.",
    khitanan:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa untuk putra/putri kami.",
    lamaran:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu atas niat baik ini.",
    syukuran:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    reuni:
      "Kehadiran rekan-rekan adalah kebahagiaan bagi kami. Sampai jumpa, mari kita ukir kenangan baru bersama!",
    komunitas:
      "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Sampai jumpa di acara kami!",
  },
  gift: {
    wedding: GIFT,
    birthday: GIFT,
    aqiqah: CHILD_GIFT,
    khitanan: CHILD_GIFT,
    lamaran: GIFT,
    syukuran: CHILD_GIFT,
    reuni: GROUP_GIFT,
    komunitas: GROUP_GIFT,
    iuran: FEE,
  },
};

export type CopyKind = "opening" | "closing" | "gift";

export interface CopyContext {
  eventType: SupportedEvent;
  /** Gaya salam (greeting.style) — pernikahan, lamaran & syukuran. */
  style?: "islami" | "umum";
  /** Bahasa teks dekoratif (decorLang), hanya tema yang mendukung. */
  lang?: "en" | "id";
  /** Aqiqah/khitanan: "putra"/"putri" menggantikan "putra/putri" di teks bawaan. */
  child?: "putra" | "putri";
  /** Syukuran/reuni/komunitas: nama acara untuk token {acara}, mis. "syukuran rumah baru". */
  occasion?: string;
  /** Amplop mode "Iuran / HTM" → teks gift "iuran". */
  fee?: boolean;
  /** Nama panggilan pasangan (urutan tampil) untuk token {pasangan}. */
  names?: readonly [string, string];
}

function pick(text: ThemeCopyText | undefined, c: CopyContext): string | undefined {
  if (!text) return undefined;
  if (c.fee && text.iuran) return text.iuran;
  if (c.eventType === "WEDDING") return text[c.style ?? "umum"] ?? text.wedding;
  if (c.eventType === "LAMARAN")
    return (c.style === "umum" ? text.lamaran_umum : undefined) ?? text.lamaran;
  if (c.eventType === "SYUKURAN")
    return (c.style === "umum" ? text.syukuran_umum : undefined) ?? text.syukuran;
  if (c.eventType === "REUNI")
    return (c.style === "umum" ? text.reuni_umum : undefined) ?? text.reuni;
  if (c.eventType === "KOMUNITAS")
    return (c.style === "umum" ? text.komunitas_umum : undefined) ?? text.komunitas;
  // teks ulang tahun tema (mis. "sampai jumpa di pesta") tidak dipakai untuk aqiqah/khitanan
  if (c.eventType === "AQIQAH") return text.aqiqah;
  if (c.eventType === "KHITANAN") return text.khitanan;
  return (c.lang === "en" ? text.birthday_en : undefined) ?? text.birthday;
}

/** Konteks teks bawaan dari data undangan (tema & editor memakai yang sama). */
export function copyContextOf(inv: AnyInvitationData): CopyContext {
  const style = inv.data.greeting?.style === "islami" ? "islami" : "umum";
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    return {
      eventType: inv.eventType,
      style: inv.data.greeting?.style === "islami" ? "islami" : "umum",
      names: [shortName(a), shortName(b)],
    };
  }
  const fee = inv.data.gift?.mode === "fee" || undefined;
  if (isHostEvent(inv.eventType))
    return {
      eventType: inv.eventType,
      style,
      occasion: occasionKind(inv.eventType, inv.data.occasion).title.toLowerCase(),
      fee: inv.eventType !== "SYUKURAN" ? fee : undefined,
    };
  if (inv.eventType !== "BIRTHDAY") {
    const g = inv.data.celebrant.gender;
    return {
      eventType: inv.eventType,
      style: "islami",
      child: g === "L" ? "putra" : g === "P" ? "putri" : undefined,
    };
  }
  return { eventType: "BIRTHDAY", lang: inv.data.decorLang === "id" ? "id" : "en" };
}

/**
 * Teks bawaan tema untuk konteks ini (cadangan: teks bawaan umum). String
 * kosong = tema tidak memakai teks bawaan (mis. Klise Hitam tanpa pembuka).
 */
export function themeCopy(
  manifest: Pick<ThemeManifest, "copy"> | undefined,
  kind: CopyKind,
  c: CopyContext,
): string {
  let raw = pick(manifest?.copy?.[kind], c) ?? pick(SHARED_COPY[kind], c) ?? "";
  if (c.child) raw = raw.replace("putra/putri", c.child);
  if (raw.includes("{acara}")) raw = raw.replace("{acara}", c.occasion ?? "tasyakuran");
  if (!raw.includes("{pasangan}")) return raw;
  const [a, b] = c.names ?? [];
  return raw.replace("{pasangan}", a && b ? `${a} dan ${b}` : "kami");
}
