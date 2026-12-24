"use client";

import Image from "next/image";
import { useRef } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { CaranoMark, Caps, clamp01, Deco, Rv, Section, useScrollFx, Words } from "../canvas";

/**
 * Section Kisah (sama dengan referensi): "Kisah Kami" di atas kertas
 * gading; penanda carano di kiri yang turun mengikuti
 * gulir; tiap kisah = kartu (foto berbingkai songket — tanpa foto memakai
 * lukisan sawah/ngarai/danau — "Jejak N", tahun emas, judul, cerita).
 */
const PLATES = [IMG.sawah, IMG.ngarai, IMG.danau];

export function SuntiangGadangLoveStory() {
  const { inv } = useInvitation();
  const kabut = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  // kabut kanan atas naik 30 → −26 px selama section dilintasi
  const sec = useScrollFx<HTMLDivElement>((top, h, vh) => {
    const p = clamp01((vh * 0.695 - top) / (h + vh * 0.465));
    if (kabut.current) kabut.current.style.transform = `translateY(${(30 - 56 * p).toFixed(1)}px)`;
  });
  // penanda carano: 0 → 100 % saat rel melintas dari 0,76 vh ke 0,34 vh
  const rail = useScrollFx<HTMLDivElement>((top, h, vh) => {
    const p = clamp01((vh * 0.76 - top) / (h + vh * 0.42));
    if (marker.current) marker.current.style.top = `${(p * 100).toFixed(2)}%`;
  });
  if (!isCouple(inv) || inv.data.loveStory.length === 0) return null;
  const items = inv.data.loveStory;
  return (
    <Section id="loveStory" className="sg-paper-2 px-6 py-28">
      <div ref={sec} aria-hidden className="pointer-events-none absolute inset-0" />
      <div
        ref={kabut}
        aria-hidden
        className="pointer-events-none absolute top-6 -right-24 w-[80%] opacity-60"
        style={{ transform: "translateY(30px)" }}
      >
        <Deco src={IMG.kabut3} className="h-auto w-full" sizes="(max-width: 480px) 80vw, 384px" />
      </div>
      <div className="relative text-center">
        <Caps ls="0.42em" className="text-[var(--sg-red)]">
          Dari rantau ke kampung
        </Caps>
        <Words
          text="Kisah Kami"
          className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
        />
      </div>
      <div ref={rail} className="relative mt-14 pl-12">
        <div aria-hidden className="absolute top-0 bottom-0 left-[6px] w-[28px]">
          <div ref={marker} className="absolute left-[-3px] z-10" style={{ top: "0%" }}>
            <div className="-translate-y-1/2 rounded-full border-2 border-[var(--sg-gold)] bg-[var(--sg-red)] p-1.5 shadow-[0_4px_10px_rgba(80,10,10,0.45)]">
              <CaranoMark fill="#f1d98a" className="h-4 w-auto" />
            </div>
          </div>
        </div>
        {items.map((s, i) => (
          <div key={i} className="relative mb-12 last:mb-0">
            <Rv v="right">
              <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--sg-gold-rgb)/0.45)] bg-[rgb(var(--sg-paper-rgb)/0.92)] shadow-[0_18px_30px_-20px_rgba(60,30,10,0.6)]">
                <div className="px-3 pt-3">
                  <div
                    className="relative aspect-[16/10]"
                    style={{ filter: "drop-shadow(rgba(46,25,18,0.35) 0px 14px 18px)" }}
                  >
                    <div className="sg-songket absolute inset-0 rounded-[6px]" />
                    <div className="absolute inset-[7px] rounded-[3px] border border-[var(--sg-gold)] bg-[var(--sg-black)]" />
                    <div className="absolute inset-[10px] overflow-hidden rounded-[2px]">
                      {s.photo ? (
                        <Image
                          src={s.photo.url}
                          alt={s.photo.alt ?? s.title}
                          fill
                          sizes="(max-width: 480px) 80vw, 360px"
                          className="object-cover"
                          style={{
                            objectPosition: `${s.photo.focusX ?? 50}% ${s.photo.focusY ?? 40}%`,
                          }}
                        />
                      ) : (
                        <Deco
                          src={PLATES[i % PLATES.length]}
                          className="absolute inset-0 h-full w-full object-cover"
                          sizes="(max-width: 480px) 80vw, 360px"
                        />
                      )}
                    </div>
                  </div>
                </div>
                <div className="relative p-5">
                  <p className="sg-font-caps text-[10px] tracking-[0.35em] text-[var(--sg-red)] uppercase">
                    Jejak {i + 1}
                  </p>
                  {s.date && (
                    <p className="sg-font-display sg-gold-text text-3xl font-semibold">{s.date}</p>
                  )}
                  <h3 className="sg-font-display text-xl font-semibold [overflow-wrap:anywhere] text-[var(--sg-ink)]">
                    {s.title}
                  </h3>
                  {s.text && (
                    <p className="sg-font-body mt-2 text-[13px] leading-relaxed whitespace-pre-line text-[var(--sg-ink-2)]">
                      {s.text}
                    </p>
                  )}
                </div>
              </div>
            </Rv>
          </div>
        ))}
      </div>
    </Section>
  );
}
