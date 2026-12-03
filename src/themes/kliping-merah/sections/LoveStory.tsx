"use client";

import { Fragment } from "react";

import { useInvitation } from "../../_shared/runtime/context";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Love Story (Kliping Merah): kartu besar abu muda berjudul "LOVE STORY"
 * merah; tiap kisah = kartu bertepi putih (berayun masuk) berisi pita tanggal
 * gelap dan teks, disambung batang putih pendek (memantul) antar kartu.
 */
const white = "rgb(255 255 255 / 0.85)";

export function KlipingMerahLoveStory() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const items = inv.data.loveStory;
  if (items.length === 0) return null;
  return (
    <Section id="loveStory" style={{ padding: `0 ${u(8)} ${u(16)}` }}>
      <div
        style={{
          background: "rgb(239 239 236 / 0.75)",
          borderRadius: u(8),
          boxShadow: `0 ${u(4)} ${u(14)} rgb(0 0 0 / 0.08)`,
          padding: `${u(50)} ${u(12)} ${u(36)}`,
        }}
      >
        <h2 style={txt(F.serif, 26, 1.2, { color: "var(--inv-red)" })}>LOVE STORY</h2>
        <div style={{ marginTop: u(10) }}>
          {items.map((s, i) => {
            // pita = tanggal; tanpa tanggal → judul naik ke pita
            const bar = s.date ?? s.title;
            const body = s.date ? (s.text ? `${s.title} — ${s.text}` : s.title) : s.text;
            return (
              <Fragment key={i}>
                {i > 0 && (
                  <Anim kind="bounce">
                    <span
                      aria-hidden
                      style={{
                        display: "block",
                        width: u(8),
                        height: u(22),
                        margin: "0 auto",
                        background: white,
                      }}
                    />
                  </Anim>
                )}
                <Anim
                  kind="swing"
                  innerStyle={{
                    border: `${u(4)} solid ${white}`,
                    borderRadius: u(8),
                    boxShadow: `0 ${u(16)} ${u(48)} rgb(0 0 0 / 0.18)`,
                    padding: u(10),
                  }}
                >
                  <p
                    style={{
                      ...txt(F.serif, 14.5, 1.2, { color: "#fff" }),
                      background: "var(--inv-story-bar, #3d3d3d)",
                      borderRadius: u(2),
                      minHeight: u(32),
                      padding: `${u(7)} ${u(8)}`,
                    }}
                  >
                    {bar}
                  </p>
                  {body && (
                    <Anim kind="right">
                      <p
                        style={{
                          ...txt(F.serif, 12, 1.6, { color: "#000" }),
                          marginTop: u(4),
                          whiteSpace: "pre-line",
                        }}
                      >
                        {body}
                      </p>
                    </Anim>
                  )}
                </Anim>
              </Fragment>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
