"use client";

import { storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Brokat } from "../art/Ornaments";
import { GiftBox, JadePlatter } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Cerita (reuni "Kenangan Kita" / komunitas "Tentang Kami"): kepala
 * nampan sama dengan Nampan Kisah pasangan; isinya satu kartu berpita merah
 * brokat berisi paragraf cerita.
 */
export function NampanSangjitCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;
  const paras = story.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Nampan
      id="cerita"
      header={
        <>
          <GiftBox style={{ ...ORN, left: 20, top: 32, width: 118, transform: "rotate(-6deg)" }} />
          <JadePlatter
            style={{ ...ORN, right: 24, top: 36, width: 88, transform: "rotate(6deg)" }}
          />
          <JadePlatter
            style={{ ...ORN, right: 92, top: 34, width: 64, transform: "rotate(-12deg)" }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title={story.title || storyTitle(inv.eventType)} tone="mawar" />
      </Reveal>
      <Reveal style={{ marginTop: 36 }}>
        <div className="ns-from-l">
          <div className="ns-card" style={{ overflow: "hidden" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "var(--ns-red)",
                padding: "10px 20px",
                boxShadow: "inset 0 -2px 0 var(--ns-gold)",
              }}
            >
              <Brokat id="ns-brokat-cerita" />
            </div>
            <div style={{ padding: "18px 22px 26px" }}>
              {paras.map((p, i) => (
                <p
                  key={i}
                  className="ns-font-body"
                  style={{
                    marginTop: i ? 12 : 0,
                    whiteSpace: "pre-line",
                    fontSize: 14.5,
                    lineHeight: 1.7,
                    color: "var(--card-ink2)",
                  }}
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </Nampan>
  );
}
