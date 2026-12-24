"use client";

import { isGroupEvent } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { parentNames } from "../../_shared/format";
import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import { DarkPhoto, closingPhoto } from "./parts";

/**
 * Penutup Kertas Kopi: kalimat penutup & tanda tangan di bagian gelap, lalu
 * foto penuh hitam-putih bertuliskan "Sampai jumpa" huruf sambung.
 * Isi teks sama dengan penutup default (aqiqah/khitanan: nama orang tua;
 * reuni/komunitas: "Salam hangat, panitia").
 */
export function KertasKopiPenutup() {
  const { inv } = useInvitation();
  const { title } = useInvitationTitle();
  const islami = inv.data.greeting?.style === "islami";
  const photo = closingPhoto(inv);
  const signature = isCouple(inv) ? inv.data.signature : undefined;
  const fallback = useThemeCopy("closing");
  const parents =
    inv.eventType === "AQIQAH" || inv.eventType === "KHITANAN"
      ? parentNames(inv.data.celebrant.father, inv.data.celebrant.mother)
      : [];
  const sign =
    signature?.text ??
    (inv.eventType === "BIRTHDAY"
      ? "Dengan penuh sayang"
      : isGroupEvent(inv.eventType)
        ? "Salam hangat, panitia"
        : "Kami yang berbahagia");
  // baris kedua tulisan di atas foto, mengikuti jenis acara
  const farewell = isCouple(inv)
    ? "dengan cinta!"
    : isGroupEvent(inv.eventType)
      ? "di hari yang dinanti!"
      : "dengan penuh sayang!";

  return (
    <SectionShell id="penutup" className="kk-sec kk-dark !p-0 text-center">
      <div className="px-8 pt-20 pb-14">
        <Reveal
          variant="rise"
          as="p"
          className="mx-auto max-w-[19rem] text-[14.5px] leading-[1.85]"
        >
          {inv.data.greeting?.closingText ?? fallback}
        </Reveal>
        {islami && (
          <Reveal variant="fade" as="p" className="mt-6 text-sm italic">
            Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </Reveal>
        )}
        <Reveal variant="fade" as="p" className="inv-kicker kk-kicker mt-10">
          {sign}
        </Reveal>
        {parents.length > 0 ? (
          <Reveal variant="blur" className="kk-sign mt-2">
            {parents.map((n) => (
              <h2 key={n}>{n}</h2>
            ))}
            <p className="kk-kicker mt-2">beserta keluarga besar</p>
          </Reveal>
        ) : (
          <Reveal variant="blur" as="h2" className="kk-sign mt-2">
            {title}
          </Reveal>
        )}
        {signature && signature.families.length > 0 && (
          <Reveal variant="fade" className="kk-small kk-soft mt-4 flex flex-col gap-1">
            {signature.families.map((f) => (
              <p key={f}>{f}</p>
            ))}
          </Reveal>
        )}
      </div>
      <div className="kk-hero kk-closing relative flex aspect-[3/4] max-h-[620px] w-full flex-col justify-end overflow-hidden">
        <DarkPhoto photo={photo} />
        <Reveal variant="blur" as="p" className="kk-farewell relative px-8 pb-14">
          Sampai jumpa,
          <span className="block">{farewell}</span>
        </Reveal>
      </div>
    </SectionShell>
  );
}
