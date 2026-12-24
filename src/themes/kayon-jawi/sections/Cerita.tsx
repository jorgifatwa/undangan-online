"use client";

import { storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { BoxCorner, Deco } from "../art/Ornaments";
import { Anim, F, Fade, Heading, IVORY2, PAPER, Section, txt, u } from "../canvas";
import { BIRDS_STORY, Birds } from "./LoveStory";

/**
 * Cerita acara kelompok (reuni "Kenangan Kita" / komunitas "Tentang Kami"):
 * kepala "Lelampahan" (perjalanan), lalu kartu kertas gading bersudut emas
 * berisi paragraf cerita, diapit kembar mayang. Burung terbang seperti
 * section Kisah Kami pasangan.
 */
export function KayonJawiCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;
  const paras = story.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Section id="cerita" style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}>
      <Fade edge="top" h={96} color={IVORY2} />
      <Birds list={BIRDS_STORY} bottom="72%" />
      <Anim style={{ position: "relative" }}>
        <Heading label="Lelampahan" title={story.title || storyTitle(inv.eventType)} />
      </Anim>
      <Anim style={{ position: "relative", marginTop: u(40) }}>
        <div
          className="kj-up"
          style={{
            position: "relative",
            ...PAPER,
            borderRadius: u(16),
            border: "1px solid rgb(184 145 47 / 0.45)",
            padding: `${u(36)} ${u(28)}`,
            boxShadow: "0 24px 40px -24px rgb(61 26 29 / 0.45)",
            textAlign: "center",
          }}
        >
          {(["tl", "tr", "bl", "br"] as const).map((c) => (
            <BoxCorner
              key={c}
              aria-hidden
              style={{
                position: "absolute",
                width: u(22),
                height: u(22),
                ...(c[0] === "t" ? { top: u(8) } : { bottom: u(8) }),
                ...(c[1] === "l" ? { left: u(8) } : { right: u(8) }),
                transform: `rotate(${{ tl: 0, tr: 90, br: 180, bl: 270 }[c]}deg)`,
              }}
            />
          ))}
          {paras.map((p, i) => (
            <p
              key={i}
              style={{
                ...txt(F.serif, 15, 1.75, { color: "var(--inv-ink)" }),
                whiteSpace: "pre-line",
                marginTop: i ? u(14) : 0,
                fontStyle: i === 0 ? "italic" : undefined,
              }}
            >
              {p}
            </p>
          ))}
        </div>
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: u(-20),
            bottom: u(-28),
            width: u(44),
            opacity: 0.7,
            pointerEvents: "none",
          }}
        >
          <Deco src={IMG.mayang} sizes="56px" className="kj-sway" style={{ width: "100%" }} />
        </div>
      </Anim>
    </Section>
  );
}
