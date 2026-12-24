"use client";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { PaperClip } from "../art/Ornaments";
import { Anim, Curtain, F, Section, txt, u } from "../canvas";

/**
 * Cerita (Klise Hitam, reuni & komunitas): judul serif tinggi "Our Story"
 * naik dari balik garis, lalu kartu krem berpenjepit (seperti kartu terima
 * kasih) berisi cerita. Pernikahan/lamaran tidak memakai section ini.
 */
export function KliseHitamCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const s = inv.data.story;
  return (
    <Section id="cerita" style={{ padding: `${u(60)} 0 ${u(80)}` }}>
      <Anim>
        <h2 style={{ ...txt(F.serif, 40, 1.05), transform: "scaleY(1.18)" }}>
          <Curtain>{s.title || "Our Story"}</Curtain>
        </h2>
        <div
          className="kh-drop"
          style={{
            position: "relative",
            width: u(320),
            margin: `${u(40)} auto 0`,
            ["--r0" as string]: "3deg",
          }}
        >
          <div
            style={{
              ...paperBg("var(--inv-paper)"),
              padding: `${u(40)} ${u(28)} ${u(32)}`,
              boxShadow: `0 ${u(8)} ${u(20)} rgb(0 0 0 / 0.5)`,
            }}
          >
            <p
              className="kh-rise"
              style={{
                ...txt(F.sans, 12, 1.65, { color: "#2c2b28", weight: 500 }),
                whiteSpace: "pre-line",
                overflowWrap: "break-word",
                ["--d" as string]: "0.6s",
              }}
            >
              {s.text}
            </p>
          </div>
          <PaperClip
            className="kh-clip"
            style={{
              position: "absolute",
              right: u(18),
              top: u(-12),
              width: u(20),
              height: u(64),
              transform: "rotate(4deg)",
              ["--cr" as string]: "4deg",
              ["--d" as string]: "0.4s",
            }}
          />
        </div>
      </Anim>
    </Section>
  );
}
