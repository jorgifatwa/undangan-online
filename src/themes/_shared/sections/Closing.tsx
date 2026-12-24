"use client";

import { isGroupEvent } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { Reveal } from "../motion/Reveal";
import { useInvitation } from "../runtime/context";
import { useThemeCopy } from "../runtime/useThemeCopy";
import { SectionShell } from "../runtime/SectionShell";
import { parentNames } from "../format";
import { useInvitationTitle } from "./Cover";
import { FillPhoto } from "./ui";

export function DefaultPenutup() {
  const { inv } = useInvitation();
  const { title } = useInvitationTitle();
  const islami = inv.data.greeting?.style === "islami";
  const photo = isCouple(inv) ? inv.data.photos.closing : inv.data.closingPhoto;
  const signature = isCouple(inv) ? inv.data.signature : undefined;

  const fallback = useThemeCopy("closing");
  // aqiqah/khitanan: yang mengundang orang tua → tanda tangan nama orang tua
  const parents =
    inv.eventType === "AQIQAH" || inv.eventType === "KHITANAN"
      ? parentNames(inv.data.celebrant.father, inv.data.celebrant.mother)
      : [];

  return (
    <SectionShell id="penutup" className="px-7 pt-20 pb-28 text-center">
      {photo && (
        <Reveal
          variant="zoom"
          className="relative mx-auto mb-10 aspect-[3/4] w-64 overflow-hidden rounded-[999px_999px_1.5rem_1.5rem]"
        >
          <FillPhoto photo={photo} sizes="260px" />
        </Reveal>
      )}
      <Reveal
        variant="rise"
        as="p"
        className="mx-auto max-w-sm text-[15px] leading-relaxed opacity-90"
      >
        {inv.data.greeting?.closingText ?? fallback}
      </Reveal>
      {islami && (
        <Reveal variant="fade" as="p" className="mt-6 text-sm font-semibold italic">
          Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
        </Reveal>
      )}
      <Reveal
        variant="fade"
        as="p"
        className="mt-10 text-xs tracking-[0.25em] uppercase opacity-70"
      >
        {signature?.text ??
          (inv.eventType === "BIRTHDAY"
            ? "Dengan penuh sayang"
            : isGroupEvent(inv.eventType)
              ? "Salam hangat, panitia"
              : "Kami yang berbahagia")}
      </Reveal>
      {parents.length > 0 ? (
        <Reveal
          variant="blur"
          className="inv-title mt-3 flex flex-col gap-1 text-3xl leading-snug"
          style={{
            fontFamily: "var(--inv-font-script)",
            color: "var(--inv-title, var(--inv-primary))",
          }}
        >
          {parents.map((n) => (
            <h2 key={n}>{n}</h2>
          ))}
          <p className="mt-2 font-sans text-xs tracking-[0.2em] uppercase opacity-70">
            beserta keluarga besar
          </p>
        </Reveal>
      ) : (
        <Reveal
          variant="blur"
          as="h2"
          className="inv-title mt-2 text-5xl leading-tight"
          style={{
            fontFamily: "var(--inv-font-script)",
            color: "var(--inv-title, var(--inv-primary))",
          }}
        >
          {title}
        </Reveal>
      )}
      {signature && signature.families.length > 0 && (
        <Reveal variant="fade" className="mt-4 flex flex-col gap-1 text-xs opacity-80">
          {signature.families.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </Reveal>
      )}
    </SectionShell>
  );
}
