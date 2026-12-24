"use client";

import Image from "next/image";

import { isGroupEvent } from "@/lib/event-types";
import { instagramUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import type { BirthdayData } from "@/schemas/birthday";
import type { Photo } from "@/schemas/common";
import type { Person } from "@/schemas/wedding";
import { isCouple } from "@/schemas/sections";

import { couple, displayFullName, parentNames, shortName } from "../../_shared/format";
import { whatsappLink } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { Icon } from "../../_shared/sections/ui";
import { IMG } from "../art/img";
import { Caps, Deco, IconInstagram, Petals, Rv, SeamMist, Section, Words } from "../canvas";

/**
 * Section Mempelai (sama dengan referensi): kertas gading bermotif songket
 * samar, kelopak jatuh, foto berbingkai songket dengan sudut kaluak, nama
 * panggilan miring merah, gelar adat (Marapulai / Anak Daro), nama lengkap,
 * orang tua & tombol Instagram; di antara keduanya "&" diapit pita songket.
 */
const PETALS: [number, number, number, number, number, string][] = [
  [0.1, 16.16, -3.71, 23.19, 9.77, "#d4485a"],
  [58.89, 19.35, -9.67, 7.31, 13.63, "#b8232c"],
  [32.13, 15.02, -12.63, -11.51, 13.42, "#b8232c"],
  [74.22, 16.08, -17.46, -15.17, 11.53, "#d4485a"],
  [60.32, 15.8, -3.8, -21.2, 12.7, "#b8232c"],
  [39.3, 16.29, -7.09, -6.73, 11.1, "#b8232c"],
  [70.04, 11.33, -1.24, 38.44, 13.48, "#d4485a"],
];

/** Foto berbingkai songket dengan sudut kaluak (mempelai & penyelenggara). */
function FramePhoto({ photo, alt, from }: { photo: Photo; alt: string; from: "left" | "right" }) {
  return (
    <Rv v={from} t={2}>
      <div className="relative mx-auto w-[236px]">
        <div
          className="relative aspect-[4/5]"
          style={{ filter: "drop-shadow(rgba(46,25,18,0.35) 0px 14px 18px)" }}
        >
          <div className="sg-songket absolute inset-0 rounded-[6px]" />
          <div className="absolute inset-[7px] rounded-[3px] border border-[var(--sg-gold)] bg-[var(--sg-black)]" />
          <div className="absolute inset-[10px] overflow-hidden rounded-[2px]">
            <Image
              src={photo.url}
              alt={photo.alt ?? alt}
              fill
              sizes="216px"
              className="object-cover"
              style={{
                objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 25}%`,
              }}
            />
          </div>
          <Deco
            src={IMG.kaluakCorner}
            sizes="80px"
            className="absolute -top-4 -left-4 h-auto w-20"
          />
          <Deco
            src={IMG.kaluakCorner}
            sizes="80px"
            className="absolute -right-4 -bottom-4 h-auto w-20 rotate-180"
          />
        </div>
      </div>
    </Rv>
  );
}

function Mempelai({
  p,
  isBride,
  from,
  calon,
}: {
  p: Person;
  isBride: boolean;
  from: "left" | "right";
  calon: boolean;
}) {
  const names = parentNames(p.father, p.mother);
  const ig = instagramUrl(p.instagram);
  const kid = isBride ? "Putri" : "Putra";
  return (
    <div className="relative flex flex-col items-center text-center">
      {p.photo && <FramePhoto photo={p.photo} alt={`Foto ${displayFullName(p)}`} from={from} />}
      <Words
        as="p"
        text={shortName(p)}
        d0={0.2}
        className="sg-font-display mt-9 block text-[3rem] leading-none font-semibold text-[var(--sg-red)] italic"
      />
      <Rv v="up" d={0.35}>
        <p className="sg-font-caps mt-2 text-[11px] tracking-[0.42em] text-[var(--sg-gold-2)] uppercase">
          {calon && "Calon "}
          {isBride ? "Anak Daro" : "Marapulai"}
        </p>
        <p className="sg-font-display mt-2 text-lg font-semibold text-[var(--sg-ink)]">
          {displayFullName(p)}
        </p>
        {(p.childOrder || names.length > 0) && (
          <p className="sg-font-body mt-2 text-[12.5px] leading-relaxed text-[var(--sg-ink-2)]">
            {p.childOrder && (
              <>
                {p.childOrder}
                <br />
              </>
            )}
            {names.length > 0 && (
              <>
                {kid} dari
                <br />
                {names.map((n, i) => (
                  <span key={n}>
                    {i > 0 && (
                      <>
                        <br />
                        &amp;{" "}
                      </>
                    )}
                    <span className="font-semibold text-[var(--sg-ink)]">{n}</span>
                  </span>
                ))}
              </>
            )}
          </p>
        )}
        {ig && (
          <a
            href={ig}
            target="_blank"
            rel="noopener noreferrer"
            className="sg-font-body mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[rgb(var(--sg-red-rgb)/0.35)] px-4 text-xs font-semibold text-[var(--sg-red)] transition hover:bg-white/70"
          >
            <IconInstagram className="h-3.5 w-3.5" /> @{p.instagram}
          </a>
        )}
      </Rv>
    </div>
  );
}

const BAND = { boxShadow: "rgb(201,162,39) 0px 2px 0px inset, rgb(201,162,39) 0px -2px 0px inset" };

/** Tombol WhatsApp panitia (gaya tombol Instagram mempelai). */
export function ContactButton({ name, phone }: { name: string; phone: string }) {
  return (
    <a
      href={whatsappLink(phone)}
      target="_blank"
      rel="noopener noreferrer"
      className="sg-font-body inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[rgb(var(--sg-red-rgb)/0.35)] bg-white/50 px-4 text-xs font-semibold text-[var(--sg-red)] transition hover:bg-white/80"
    >
      <Icon name="wa" /> {name}
    </a>
  );
}

/** Reuni & komunitas: foto kelompok, nama kelompok, nama lengkap, tombol WhatsApp panitia. */
function Penyelenggara({
  c,
  organizers,
}: {
  c: BirthdayData["celebrant"];
  organizers: BirthdayData["organizers"];
}) {
  const nick = c.nickname ?? c.name;
  return (
    <div className="relative flex flex-col items-center text-center">
      {c.photo && <FramePhoto photo={c.photo} alt={`Foto ${c.name}`} from="left" />}
      <Words
        as="p"
        text={nick}
        d0={0.2}
        className={cn(
          "sg-font-display block text-[2.6rem] leading-[1.05] font-semibold text-balance text-[var(--sg-red)] italic",
          c.photo && "mt-9",
        )}
      />
      <Rv v="up" d={0.35}>
        {nick !== c.name && (
          <p className="sg-font-display mt-3 text-lg font-semibold text-[var(--sg-ink)]">
            {c.name}
          </p>
        )}
        {organizers.length > 0 && (
          <>
            <p className="sg-font-caps mt-7 text-[11px] tracking-[0.42em] text-[var(--sg-gold-2)] uppercase">
              Info &amp; konfirmasi panitia
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {organizers.map((o) => (
                <ContactButton key={o.phone} name={o.name} phone={o.phone} />
              ))}
            </div>
          </>
        )}
      </Rv>
    </div>
  );
}

export function SuntiangGadangCouple() {
  const { inv } = useInvitation();
  const pair = isCouple(inv);
  const calon = inv.eventType === "LAMARAN";
  return (
    <Section id="profil" className="sg-paper isolate px-6 pt-36 pb-28">
      <SeamMist src={IMG.kabut2} />
      <div className="sg-songket-faint" />
      <Petals items={PETALS} />
      <div className="relative">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-red)]">
            {pair
              ? calon
                ? "Calon anak daro & marapulai"
                : "Anak daro & marapulai"
              : "Nan mamanggia"}
          </Caps>
          <Words
            text={pair ? (calon ? "Calon Mempelai" : "Mempelai") : "Penyelenggara"}
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
          />
        </div>
        <Rv v="up" d={0.2}>
          <p className="sg-font-body mx-auto mt-4 max-w-xs text-center text-[13px] leading-relaxed text-[var(--sg-ink-2)]">
            {pair
              ? calon
                ? "Dengan memohon rahmat Allah SWT, kami bermaksud melangsungkan acara lamaran:"
                : "Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan kami:"
              : "Sajauah-jauah marantau, kampuang nan diingek. Mari pulang dan berkumpul kembali bersama:"}
          </p>
        </Rv>
        {isCouple(inv) ? (
          <div className="mt-14 space-y-12">
            <Mempelai
              p={couple(inv.data)[0]}
              isBride={couple(inv.data)[0] === inv.data.bride}
              from="left"
              calon={calon}
            />
            <Rv v="zoom" t={2}>
              <div className="flex items-center justify-center gap-3">
                <div className="sg-songket relative h-2 w-16 rounded-full" style={BAND} />
                <p className="sg-font-display text-6xl leading-none text-[var(--sg-gold-2)] italic">
                  &amp;
                </p>
                <div className="sg-songket relative h-2 w-16 rounded-full" style={BAND} />
              </div>
            </Rv>
            <Mempelai
              p={couple(inv.data)[1]}
              isBride={couple(inv.data)[1] === inv.data.bride}
              from="right"
              calon={calon}
            />
          </div>
        ) : (
          <div className="mt-14">
            <Penyelenggara
              c={inv.data.celebrant}
              organizers={isGroupEvent(inv.eventType) ? inv.data.organizers : []}
            />
          </div>
        )}
      </div>
    </Section>
  );
}
