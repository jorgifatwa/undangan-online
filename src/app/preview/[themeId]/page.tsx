import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { eventFromSlug, type SupportedEvent } from "@/lib/event-types";
import { sanitizeGuestName } from "@/lib/guest";
import { buildInitialData } from "@/lib/invitations/initial-data";
import { getQuotePreset } from "@/lib/quotes";
import { isCouple, type AnyInvitationData } from "@/schemas/sections";
import { dummyFor, DUMMY_WISHES } from "@/themes/_shared/dummy";
import { withSampleCouple, wishesWithSampleCouple } from "@/themes/_shared/dummy/names";
import { THEME_COMPONENTS } from "@/themes/components.generated";
import { getManifest } from "@/themes/registry";

import { VisitBeacon } from "@/components/analytics/VisitBeacon";

import { DemoPreview } from "./DemoPreview";
import { PreviewFocus } from "./PreviewFocus";
import { PreviewRecord } from "./PreviewRecord";
import { PreviewToolbar } from "./PreviewToolbar";

/** ?quote=<id>: ganti kutipan data contoh dengan kutipan siap pakai. */
function withQuote(inv: AnyInvitationData, id: string | undefined): AnyInvitationData {
  const q = id ? getQuotePreset(id) : undefined;
  if (!q) return inv;
  return {
    ...inv,
    data: {
      ...inv.data,
      quote: { arabic: q.arabic, translation: q.translation, source: q.source },
    },
  } as AnyInvitationData;
}

/** ?galeri=N: galeri berisi N foto (foto contoh diulang) — cek tata letak 1..batas. */
function withGallery(inv: AnyInvitationData, n: string | undefined): AnyInvitationData {
  const count = Number(n);
  if (!n || !Number.isInteger(count) || count < 0 || count > 60) return inv;
  const src = inv.data.gallery;
  if (!src.length) return inv;
  const gallery = Array.from({ length: count }, (_, i) => ({
    ...src[i % src.length],
    alt: `Galeri ${i + 1}`,
  }));
  return { ...inv, data: { ...inv.data, gallery } } as AnyInvitationData;
}

/** ?umur=N: usia yang berulang tahun (uji tampilan angka, mis. 1/7/17/99). */
function withAge(inv: AnyInvitationData, n: string | undefined): AnyInvitationData {
  const age = Number(n);
  if (!n || isCouple(inv) || !Number.isInteger(age) || age < 0 || age > 150) return inv;
  return { ...inv, data: { ...inv.data, celebrant: { ...inv.data.celebrant, age } } };
}

/** ?bahasa=id: teks hiasan tema berbahasa Indonesia (decorLang). */
function withDecorLang(inv: AnyInvitationData, v: string | undefined): AnyInvitationData {
  if (v !== "id" || inv.eventType !== "BIRTHDAY") return inv;
  return { ...inv, data: { ...inv.data, decorLang: "id" } };
}

/** ?minimal=1: data persis seperti hasil wizard (nama, tanggal, kota — tanpa foto). */
function minimalData(eventType: SupportedEvent, salam: string | undefined): AnyInvitationData {
  const date = new Date(Date.now() + 40 * 86400000).toISOString().slice(0, 10);
  return eventType === "WEDDING" || eventType === "LAMARAN"
    ? buildInitialData({
        eventType,
        brideName: "Sekar Ayu Larasati",
        brideNickname: "Sekar",
        groomName: "Raka Aditya Pradipta",
        groomNickname: "Raka",
        date,
        timezone: "WIB",
        city: "Bandung",
        greeting: salam === "umum" ? "umum" : "islami",
        quoteId: salam === "umum" ? undefined : "ar-rum-21",
        themeId: "",
      })
    : buildInitialData({
        eventType,
        ...(eventType === "BIRTHDAY"
          ? { name: "Kirana Putri Maharani", nickname: "Kirana", age: 7 }
          : eventType === "AQIQAH"
            ? { name: "Muhammad Alfatih Hidayat", nickname: "Alfatih", gender: "L" as const }
            : eventType === "SYUKURAN"
              ? {
                  name: "Keluarga Bapak Ahmad Fauzi",
                  nickname: "Keluarga Ahmad Fauzi",
                  occasion: "rumahBaru" as const,
                }
              : eventType === "REUNI"
                ? {
                    name: "Alumni SMAN 3 Bandung Angkatan 2010",
                    nickname: "Angkatan 2010",
                    occasion: "sekolah" as const,
                  }
                : eventType === "KOMUNITAS"
                  ? {
                      name: "Komunitas Sepeda Bandung",
                      nickname: "Gowes Bandung",
                      occasion: "halalBihalal" as const,
                    }
                  : {
                      name: "Ahmad Rafka Pratama",
                      nickname: "Rafka",
                      age: 8,
                      gender: "L" as const,
                    }),
        date,
        timezone: "WIB",
        city: "Jakarta",
        themeId: "",
      });
}

/** Data contoh tanpa love story & dress code (tidak ada di desain referensi). */
function referenceLike(inv: AnyInvitationData): AnyInvitationData {
  if (!isCouple(inv)) return inv;
  return {
    ...inv,
    data: { ...inv.data, loveStory: [], dressCode: undefined },
  };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ themeId: string }>;
}): Promise<Metadata> {
  const { themeId } = await params;
  const m = getManifest(themeId);
  return { title: m ? `Preview ${m.name}` : "Tema tidak ditemukan", robots: { index: false } };
}

/**
 * Preview tema dengan data dummy.
 * Query: ?variant=<id> &acara=wedding|lamaran|ultah|aqiqah|khitanan|syukuran|reuni|komunitas &to=<nama tamu> &lite=1 &open=1 &k=<remount>
 *        &bare=1 (tanpa toolbar: thumbnail & /preview/banding) &focus=<sectionId>
 *        &minimal=1 [&salam=umum] (data minim seperti hasil wizard)
 *        &quote=<id kutipan siap pakai> (uji tampilan & font kutipan)
 *        &ref=1 (tanpa section yang tidak ada di desain referensi → urutan sama dengan desain)
 *        &demo=1 (demo landing page: tanpa toolbar, nama diganti lewat postMessage)
 *        &umur=N (usia ulang tahun) &bahasa=id (teks hiasan berbahasa Indonesia)
 *        &checkin=1 (demo Buku Tamu Digital: tombol QR dengan tamu contoh)
 *        &rekam=1 [&kecepatan=70] (mode rekam video: tanpa toolbar, gulir otomatis)
 */
export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ themeId: string }>;
  searchParams: SearchParams;
}) {
  const { themeId } = await params;
  const sp = await searchParams;
  const manifest = getManifest(themeId);
  const Theme = THEME_COMPONENTS[themeId];
  if (!manifest || !Theme) notFound();

  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]?.[0] : sp[k]);
  const record = one("rekam") === "1";
  const bare = record || one("bare") === "1";
  const wanted = eventFromSlug(one("acara"));
  const eventType =
    wanted && manifest.eventTypes.includes(wanted) ? wanted : manifest.eventTypes[0];
  const variantId = manifest.variants.some((v) => v.id === one("variant"))
    ? one("variant")
    : manifest.variants[0].id;

  // data contoh dengan nama pasangan khas tema (?minimal=1 tetap seperti hasil wizard)
  const sample = withSampleCouple(dummyFor(eventType, manifest.defaultMusic), themeId);

  if (one("demo") === "1")
    return <DemoPreview themeId={themeId} variantId={variantId!} invitation={sample} />;

  return (
    <>
      <Theme
        key={`${eventType}-${one("k") ?? ""}`}
        invitation={withDecorLang(
          withAge(
            withGallery(
              withQuote(
                one("minimal") === "1"
                  ? minimalData(eventType, one("salam"))
                  : one("ref") === "1"
                    ? referenceLike(sample)
                    : sample,
                one("quote"),
              ),
              one("galeri"),
            ),
            one("umur"),
          ),
          one("bahasa"),
        )}
        variantId={variantId}
        features={null}
        guestName={sanitizeGuestName(sp.to)}
        forceLite={one("lite") === "1"}
        startOpened={one("open") === "1"}
        wishes={wishesWithSampleCouple(DUMMY_WISHES[eventType], themeId)}
        preview
        checkinDemo={one("checkin") === "1"}
      />
      {one("focus") && <PreviewFocus section={one("focus")!} />}
      {record && (
        <PreviewRecord speed={Math.min(300, Math.max(20, Number(one("kecepatan")) || 70))} />
      )}
      {!bare && <VisitBeacon k="preview" />}
      {!bare && (
        <PreviewToolbar
          themeId={manifest.id}
          themeName={manifest.name}
          variants={manifest.variants.map((v) => ({
            id: v.id,
            name: v.name,
            swatch: [...v.swatch],
          }))}
          eventTypes={[...manifest.eventTypes]}
          current={{
            variantId: variantId!,
            eventType,
            guest: sanitizeGuestName(sp.to) ?? "",
            lite: one("lite") === "1",
          }}
        />
      )}
    </>
  );
}
