"use client";

import { storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Caps, Deco, Rv, Section, Words } from "../canvas";

/**
 * Cerita acara kelompok (reuni "Kenangan Kita" / komunitas "Tentang Kami"):
 * kepala "Dari rantau ke kampung" seperti Kisah Kami pasangan, lalu satu
 * kartu kertas gading dengan pemandangan sawah berbingkai songket di atas
 * paragraf cerita.
 */
export function SuntiangGadangCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;
  const paras = story.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Section id="cerita" className="sg-paper-2 px-6 py-28">
      <div aria-hidden className="pointer-events-none absolute top-6 -right-24 w-[80%] opacity-60">
        <Deco src={IMG.kabut3} className="h-auto w-full" sizes="(max-width: 480px) 80vw, 384px" />
      </div>
      <div className="relative text-center">
        <Caps ls="0.42em" className="text-[var(--sg-red)]">
          Dari rantau ke kampung
        </Caps>
        <Words
          text={story.title || storyTitle(inv.eventType)}
          className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
        />
      </div>
      <div className="relative mt-12">
        <Rv v="up">
          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--sg-gold-rgb)/0.45)] bg-[rgb(var(--sg-paper-rgb)/0.92)] shadow-[0_18px_30px_-20px_rgba(60,30,10,0.6)]">
            <div className="px-3 pt-3">
              <div
                className="relative aspect-[16/9]"
                style={{ filter: "drop-shadow(rgba(46,25,18,0.35) 0px 14px 18px)" }}
              >
                <div className="sg-songket absolute inset-0 rounded-[6px]" />
                <div className="absolute inset-[7px] rounded-[3px] border border-[var(--sg-gold)] bg-[var(--sg-black)]" />
                <div className="absolute inset-[10px] overflow-hidden rounded-[2px]">
                  <Deco
                    src={IMG.sawah}
                    className="absolute inset-0 h-full w-full object-cover"
                    sizes="(max-width: 480px) 80vw, 360px"
                  />
                </div>
              </div>
            </div>
            <div className="relative space-y-3 p-5 text-center">
              {paras.map((p, i) => (
                <p
                  key={i}
                  className="sg-font-body text-[13.5px] leading-relaxed whitespace-pre-line text-[var(--sg-ink-2)]"
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </Rv>
      </div>
    </Section>
  );
}
