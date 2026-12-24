"use client";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Brokat } from "../art/Ornaments";
import { GiftBox, JadePlatter } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Kisah (sama dengan referensi): kotak hadiah & dua piring giok di
 * kepala nampan; tiap kisah = kartu dengan pita merah (tahun + brokat) lalu
 * judul & cerita. Kartu masuk bergantian dari kiri & kanan.
 */
export function NampanSangjitLoveStory() {
  const { inv } = useInvitation();
  if (!isCouple(inv) || inv.data.loveStory.length === 0) return null;
  const items = inv.data.loveStory;
  return (
    <Nampan
      id="loveStory"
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
        <TrayHeading title="Cerita kami" tone="mawar" />
      </Reveal>
      <ol style={{ marginTop: 36, display: "grid", gap: 20, listStyle: "none", padding: 0 }}>
        {items.map((s, i) => (
          <Reveal key={i} as="li">
            <div className={i % 2 ? "ns-from-r" : "ns-from-l"}>
              <div className="ns-card" style={{ overflow: "hidden" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "var(--ns-red)",
                    padding: "10px 20px",
                    color: "#fff4e6",
                    boxShadow: "inset 0 -2px 0 var(--ns-gold)",
                  }}
                >
                  {s.date && (
                    <span
                      className="ns-font-body ns-num"
                      style={{
                        fontSize: "1.15rem",
                        fontWeight: 800,
                        lineHeight: 1,
                        color: "#f3d9a0",
                      }}
                    >
                      {s.date}
                    </span>
                  )}
                  <Brokat id={`ns-brokat-${i}`} />
                </div>
                <div style={{ padding: "16px 20px 24px" }}>
                  <h3
                    className="ns-font-head"
                    style={{
                      fontSize: "1.32rem",
                      fontWeight: 400,
                      lineHeight: 1.25,
                      color: "var(--card-acc)",
                    }}
                  >
                    {s.title}
                  </h3>
                  {s.text && (
                    <p
                      className="ns-font-body"
                      style={{
                        marginTop: 8,
                        whiteSpace: "pre-line",
                        fontSize: 14.5,
                        lineHeight: 1.625,
                        color: "var(--card-ink2)",
                      }}
                    >
                      {s.text}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </Nampan>
  );
}
