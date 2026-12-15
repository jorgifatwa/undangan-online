import type { AnyInvitationData } from "@/schemas/sections";

import { couple, shortName } from "./_shared/format";
import type { ThemeCopyText, ThemeManifest } from "./types";

/**
 * Teks bawaan pembuka, penutup & pengantar amplop: satu sumber untuk tema (bila pengguna tidak
 * menulis sendiri) dan form editor (ditampilkan + isi awal "Ubah teks").
 */
const GIFT =
  "Doa restu dan kehadiran Anda adalah hadiah terindah bagi kami. Namun, jika memberi adalah ungkapan tanda kasih, Anda dapat memberi melalui:";

export const SHARED_COPY: Required<NonNullable<ThemeManifest["copy"]>> = {
  opening: {
    islami:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan kami.",
    umum: "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami.",
    birthday:
      "Dengan penuh sukacita, kami mengundang kamu untuk hadir dan merayakan hari spesial ini bersama kami!",
  },
  closing: {
    wedding:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.",
    birthday: "Kehadiranmu akan membuat hari spesial ini semakin meriah. Sampai jumpa di pesta!",
  },
  gift: {
    wedding: GIFT,
    birthday: GIFT,
  },
};

export type CopyKind = "opening" | "closing" | "gift";

export interface CopyContext {
  eventType: "WEDDING" | "BIRTHDAY";
  /** Gaya salam pernikahan (greeting.style). */
  style?: "islami" | "umum";
  /** Bahasa teks dekoratif (decorLang), hanya tema yang mendukung. */
  lang?: "en" | "id";
  /** Nama panggilan pasangan (urutan tampil) untuk token {pasangan}. */
  names?: readonly [string, string];
}

function pick(text: ThemeCopyText | undefined, c: CopyContext): string | undefined {
  if (!text) return undefined;
  if (c.eventType === "WEDDING") return text[c.style ?? "umum"] ?? text.wedding;
  return (c.lang === "en" ? text.birthday_en : undefined) ?? text.birthday;
}

/** Konteks teks bawaan dari data undangan (tema & editor memakai yang sama). */
export function copyContextOf(inv: AnyInvitationData): CopyContext {
  if (inv.eventType === "WEDDING") {
    const [a, b] = couple(inv.data);
    return {
      eventType: "WEDDING",
      style: inv.data.greeting?.style === "islami" ? "islami" : "umum",
      names: [shortName(a), shortName(b)],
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
  const raw = pick(manifest?.copy?.[kind], c) ?? pick(SHARED_COPY[kind], c) ?? "";
  if (!raw.includes("{pasangan}")) return raw;
  const [a, b] = c.names ?? [];
  return raw.replace("{pasangan}", a && b ? `${a} dan ${b}` : "kami");
}
