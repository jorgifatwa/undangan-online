"use client";

import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import { BigNames, Chevron, DarkPhoto, HeartRing, Tear, heroPhoto, numericDate } from "./parts";

/**
 * Pembuka: adegan foto gelap yang sama dengan sampul (judul, nama, tanggal,
 * "gulir ke bawah"), lalu kertas krem bertepi sobek berisi sapaan & kalimat undangan.
 */
export function KertasKopiSalam() {
  const { inv } = useInvitation();
  const { kicker, title } = useInvitationTitle();
  const islami = inv.data.greeting?.style === "islami";
  const fallback = useThemeCopy("opening");

  return (
    <SectionShell id="salam" className="kk-sec kk-cream !p-0 text-center">
      <div className="kk-hero relative flex min-h-[min(100svh,860px)] flex-col overflow-hidden">
        <DarkPhoto photo={heroPhoto(inv)} />
        <p className="kk-hero-kicker relative mt-[max(3.5rem,9svh)] px-8">{kicker}</p>
        <div className="relative mt-auto px-7 pb-20">
          <BigNames inv={inv} title={title} />
          <p className="kk-hero-date mt-3">{numericDate(inv)}</p>
          <p className="kk-scroll mt-8">
            Gulir ke bawah
            <Chevron className="kk-bob mx-auto mt-1 size-6" />
          </p>
        </div>
      </div>

      <div className="relative px-8 pt-16 pb-20">
        <Tear tone="cream" />
        <Reveal variant="blur" as="h2" className="kk-script-title">
          {islami ? "Assalamu'alaikum" : "Para Tamu Terkasih"}
        </Reveal>
        {islami && (
          <Reveal variant="fade" as="p" className="kk-small mt-2 italic">
            Warahmatullahi Wabarakatuh
          </Reveal>
        )}
        <div className="kk-rule mx-auto mt-6" aria-hidden />
        {islami && (
          <Reveal
            variant="fade"
            as="p"
            className="mt-6 text-2xl"
            style={{ fontFamily: "var(--inv-font-arabic)" }}
          >
            <span dir="rtl" lang="ar">
              بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
            </span>
          </Reveal>
        )}
        <Reveal
          variant="rise"
          as="p"
          className="mx-auto mt-6 max-w-[19rem] text-[14.5px] leading-[1.85] whitespace-pre-line"
        >
          {inv.data.greeting?.openingText ?? fallback}
        </Reveal>
        <div className="kk-rule kk-rule-heart mx-auto mt-8" aria-hidden>
          <HeartRing className="size-4" />
        </div>
      </div>
    </SectionShell>
  );
}
