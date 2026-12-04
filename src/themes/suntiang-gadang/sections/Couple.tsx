"use client";

import Image from "next/image";

import { instagramUrl } from "@/lib/links";
import type { Person } from "@/schemas/wedding";

import { couple, displayFullName, parentNames, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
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

function Mempelai({ p, isBride, from }: { p: Person; isBride: boolean; from: "left" | "right" }) {
  const names = parentNames(p.father, p.mother);
  const ig = instagramUrl(p.instagram);
  const kid = isBride ? "Putri" : "Putra";
  return (
    <div className="relative flex flex-col items-center text-center">
      {p.photo && (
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
                  src={p.photo.url}
                  alt={p.photo.alt ?? `Foto ${displayFullName(p)}`}
                  fill
                  sizes="216px"
                  className="object-cover"
                  style={{
                    objectPosition: `${p.photo.focusX ?? 50}% ${p.photo.focusY ?? 25}%`,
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
      )}
      <Words
        as="p"
        text={shortName(p)}
        d0={0.2}
        className="sg-font-display mt-9 block text-[3rem] leading-none font-semibold text-[var(--sg-red)] italic"
      />
      <Rv v="up" d={0.35}>
        <p className="sg-font-caps mt-2 text-[11px] tracking-[0.42em] text-[var(--sg-gold-2)] uppercase">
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

export function SuntiangGadangCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const [a, b] = couple(inv.data);
  return (
    <Section id="profil" className="sg-paper isolate px-6 pt-36 pb-28">
      <SeamMist src={IMG.kabut2} />
      <div className="sg-songket-faint" />
      <Petals items={PETALS} />
      <div className="relative">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-red)]">
            Anak daro &amp; marapulai
          </Caps>
          <Words
            text="Mempelai"
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
          />
        </div>
        <Rv v="up" d={0.2}>
          <p className="sg-font-body mx-auto mt-4 max-w-xs text-center text-[13px] leading-relaxed text-[var(--sg-ink-2)]">
            Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan kami:
          </p>
        </Rv>
        <div className="mt-14 space-y-12">
          <Mempelai p={a} isBride={a === inv.data.bride} from="left" />
          <Rv v="zoom" t={2}>
            <div className="flex items-center justify-center gap-3">
              <div className="sg-songket relative h-2 w-16 rounded-full" style={BAND} />
              <p className="sg-font-display text-6xl leading-none text-[var(--sg-gold-2)] italic">
                &amp;
              </p>
              <div className="sg-songket relative h-2 w-16 rounded-full" style={BAND} />
            </div>
          </Rv>
          <Mempelai p={b} isBride={b === inv.data.bride} from="right" />
        </div>
      </div>
    </Section>
  );
}
