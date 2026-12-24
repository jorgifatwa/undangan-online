import { z } from "zod";

import { EVENT_INFO, isHostEvent, occasionId, occasionKind } from "@/lib/event-types";
import { getQuotePreset } from "@/lib/quotes";
import {
  birthdayDataSchema,
  dateString,
  OCCASION_IDS,
  timezoneSchema,
  weddingDataSchema,
  type AnyInvitationData,
} from "@/schemas";

/**
 * Data awal undangan dari wizard (TANPA data contoh): hanya yang diisi user,
 * plus kutipan siap pakai yang DIPILIH user di wizard (src/lib/quotes.ts;
 * bisa diubah/dihapus di editor). Dipakai server
 * action pembuatan undangan & preview ?minimal=1 (cek tampilan data minim).
 */

const realDate = z
  .string("Tanggal acara wajib diisi")
  .min(1, "Tanggal acara wajib diisi")
  .pipe(dateString)
  .refine((d) => {
    const t = new Date(`${d}T12:00:00Z`);
    return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
  }, "Tanggal tidak valid");
const name = (label: string) =>
  z.string().trim().min(1, `${label} wajib diisi`).max(120, "Maksimal 120 karakter");
const nick = z
  .string()
  .trim()
  .max(40, "Maksimal 40 karakter")
  .optional()
  .transform((v) => v || undefined);
const city = z.string().trim().min(1, "Kota wajib diisi").max(80, "Maksimal 80 karakter");
const themeId = z.string().min(1, "Pilih tema").max(60);
/** Id kutipan siap pakai (src/lib/quotes.ts) atau "" = tanpa kutipan. */
const quoteId = z
  .string()
  .max(60)
  .optional()
  .refine((v) => !v || !!getQuotePreset(v), "Kutipan tidak dikenal");

export const wizardSchema = z.discriminatedUnion("eventType", [
  z.object({
    eventType: z.enum(["WEDDING", "LAMARAN"]),
    brideName: name("Nama mempelai wanita"),
    brideNickname: nick,
    groomName: name("Nama mempelai pria"),
    groomNickname: nick,
    date: realDate,
    timezone: timezoneSchema,
    city,
    greeting: z.enum(["islami", "umum"]),
    quoteId,
    themeId,
  }),
  z.object({
    eventType: z.enum(["BIRTHDAY", "AQIQAH", "KHITANAN", "SYUKURAN", "REUNI", "KOMUNITAS"]),
    name: name("Nama"),
    nickname: nick,
    age: z.coerce
      .number<string | number>()
      .int("Usia harus bilangan bulat")
      .min(1, "Usia minimal 1")
      .max(120, "Usia maksimal 120")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    /** Aqiqah/khitanan: "Putra/Putri dari". */
    gender: z
      .enum(["L", "P"])
      .optional()
      .or(z.literal("").transform(() => undefined)),
    /** Aqiqah: tanggal lahir anak. */
    birthDate: realDate.optional().or(z.literal("").transform(() => undefined)),
    /** Syukuran/reuni/komunitas: jenis acara (kosong = jenis umum). */
    occasion: z
      .enum(OCCASION_IDS)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    /** Syukuran/reuni/komunitas: gaya salam (acara anak islami selalu islami, ulang tahun umum). */
    greeting: z.enum(["islami", "umum"]).optional(),
    date: realDate,
    timezone: timezoneSchema,
    city,
    quoteId,
    themeId,
  }),
]);
export type WizardInput = z.input<typeof wizardSchema>;
export type WizardValues = z.output<typeof wizardSchema>;

/** Teks dasar untuk slug: nama panggilan (atau kata pertama nama lengkap). */
export function slugBase(v: WizardValues): string {
  const first = (s: string) => s.trim().split(/\s+/)[0];
  return "brideName" in v
    ? `${v.brideNickname ?? first(v.brideName)} ${v.groomNickname ?? first(v.groomName)} ${
        EVENT_INFO[v.eventType].slugSuffix
      }`.trim()
    : `${v.nickname ?? first(v.name)} ${EVENT_INFO[v.eventType].slugSuffix}`;
}

function presetQuote(id: string | undefined) {
  const p = id ? getQuotePreset(id) : undefined;
  return p ? { arabic: p.arabic, translation: p.translation, source: p.source } : undefined;
}

export function buildInitialData(v: WizardValues): AnyInvitationData {
  if ("brideName" in v) {
    return {
      eventType: v.eventType,
      data: weddingDataSchema.parse({
        bride: { fullName: v.brideName, nickname: v.brideNickname },
        groom: { fullName: v.groomName, nickname: v.groomNickname },
        order: "bride-first",
        // Pernikahan: dua acara (akad lalu resepsi, tempat sama), salah satunya boleh dihapus.
        // Lamaran: satu acara.
        events:
          v.eventType === "LAMARAN"
            ? [
                {
                  id: "lamaran",
                  name: EVENT_INFO.LAMARAN.defaultEventName,
                  date: v.date,
                  timezone: v.timezone,
                  city: v.city,
                },
              ]
            : [
                { id: "akad", name: "Akad", date: v.date, timezone: v.timezone, city: v.city },
                {
                  id: "resepsi",
                  name: "Resepsi",
                  date: v.date,
                  timezone: v.timezone,
                  city: v.city,
                  sameVenueAsFirst: true,
                },
              ],
        greeting: { style: v.greeting },
        quote: presetQuote(v.quoteId),
      }),
    };
  }
  const host = isHostEvent(v.eventType) ? v.eventType : null;
  const child = v.eventType === "AQIQAH" || v.eventType === "KHITANAN";
  return {
    eventType: v.eventType,
    data: birthdayDataSchema.parse({
      celebrant: {
        name: v.name,
        nickname: v.nickname,
        age: v.eventType === "BIRTHDAY" || v.eventType === "KHITANAN" ? v.age : undefined,
        gender: child ? v.gender : undefined,
        birthDate: v.eventType === "AQIQAH" ? v.birthDate : undefined,
      },
      occasion: host ? occasionId(host, v.occasion) : undefined,
      events: [
        {
          id: host ? host.toLowerCase() : child ? "walimah" : "pesta",
          name: host
            ? occasionKind(host, v.occasion).title
            : EVENT_INFO[v.eventType].defaultEventName,
          date: v.date,
          timezone: v.timezone,
          city: v.city,
        },
      ],
      // salam bawaan: syukuran islami, reuni & komunitas umum (bisa diganti)
      greeting: {
        style: host
          ? (v.greeting ?? (host === "SYUKURAN" ? "islami" : "umum"))
          : child
            ? "islami"
            : "umum",
      },
      quote: presetQuote(v.quoteId),
    }),
  };
}
