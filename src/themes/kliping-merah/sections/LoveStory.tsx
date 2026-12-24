"use client";

import { Fragment } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Love Story (Kliping Merah): papan cerita — tiap kisah = catatan kertas
 * yang ditancapkan paku pines merah, berselang-seling kiri/kanan dan disambung
 * benang merah melengkung. Tanggal ditulis tangan merah bergaris bawah
 * coretan; judul & cerita bergaya mesin ketik. Animasi: paku ditancapkan,
 * catatan berayun turun dari pakunya, benang terulur ke catatan berikutnya.
 */
const red = "var(--inv-red)";
const NOTE_W = 262;
/** pusat catatan kiri/kanan (kanvas 430): margin 26 dari tepi */
const CX = [26 + NOTE_W / 2, 430 - 26 - NOTE_W / 2];

/** Paku pines merah (kepala bulat berkilap + bayangan). viewBox 24 × 24. */
function Pin({ d }: { d: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="km-tape"
      style={{
        position: "absolute",
        left: "50%",
        top: u(-11),
        width: u(22),
        height: u(22),
        marginLeft: u(-11),
        ["--d" as string]: d,
        zIndex: 2,
      }}
    >
      <ellipse cx="14" cy="16" rx="7" ry="4" fill="rgb(0 0 0 / 0.22)" />
      <circle cx="12" cy="11" r="8" fill={red} />
      <circle cx="12" cy="11" r="8" fill="url(#km-pin-shade)" />
      <circle cx="9.2" cy="8" r="2.4" fill="#fff" opacity="0.55" />
    </svg>
  );
}

/** Benang merah dari bawah catatan `from` ke paku catatan berikutnya. */
function Thread({ from, d }: { from: 0 | 1; d: string }) {
  const x1 = CX[from];
  const x2 = CX[1 - from];
  return (
    <svg
      aria-hidden
      viewBox="0 0 430 52"
      preserveAspectRatio="none"
      className="km-draw"
      style={{
        display: "block",
        width: "100%",
        height: u(52),
        overflow: "visible",
        ["--d" as string]: d,
        ["--dur" as string]: "0.7s",
      }}
    >
      <path
        d={`M${x1} -6 C${x1} 34 ${x2} 14 ${x2} 58`}
        fill="none"
        stroke={red}
        strokeWidth={1.4}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />
    </svg>
  );
}

export function KlipingMerahLoveStory() {
  const { inv } = useInvitation();
  if (!isCouple(inv)) return null;
  const items = inv.data.loveStory;
  if (items.length === 0) return null;
  return (
    <Section id="loveStory" style={{ padding: `${u(56)} 0 ${u(70)}` }}>
      {/* gradien kilap paku, dipakai semua <Pin> */}
      <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="km-pin-shade" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
            <stop offset="1" stopColor="#000" stopOpacity="0.35" />
          </radialGradient>
        </defs>
      </svg>

      <Anim kind="group">
        <p style={txt(F.mono, 9, 1, { color: "#8a8580", ls: 2.4 })}>— OUR STORY —</p>
        <h2 style={{ ...txt(F.hand, 30, 1.2, { color: red, ls: 3 }), marginTop: u(10) }}>
          <span className="km-write" style={{ display: "inline-block" }}>
            LOVE STORY
          </span>
        </h2>
        {/* garis bawah coretan spidol */}
        <svg
          aria-hidden
          viewBox="0 0 180 12"
          preserveAspectRatio="none"
          className="km-draw"
          style={{
            display: "block",
            width: u(170),
            height: u(10),
            margin: `${u(2)} auto 0`,
            ["--d" as string]: "0.9s",
            ["--dur" as string]: "0.6s",
          }}
        >
          <path
            d="M4 8 C40 3 90 2 176 5 M30 10 C80 7 120 7 150 8"
            fill="none"
            stroke={red}
            strokeWidth={1.6}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
          />
        </svg>
      </Anim>

      <div style={{ marginTop: u(46) }}>
        {items.map((s, i) => {
          const side = (i % 2) as 0 | 1;
          const tilt = side ? 1.6 : -1.6;
          return (
            <Fragment key={i}>
              <Anim kind="group">
                {/* benang dari catatan sebelumnya ke paku catatan ini */}
                {i > 0 && <Thread from={(1 - side) as 0 | 1} d="0s" />}
                <div
                  className="km-hang"
                  style={{
                    position: "relative",
                    width: u(NOTE_W),
                    marginLeft: u(CX[side] - NOTE_W / 2),
                    transform: `rotate(${tilt}deg)`,
                    ["--tilt" as string]: `${tilt}deg`,
                    ["--d" as string]: i > 0 ? "0.75s" : "0.1s",
                  }}
                >
                  <div
                    style={{
                      ...paperBg("#faf8f2"),
                      boxShadow: `0 ${u(4)} ${u(10)} rgb(0 0 0 / 0.14)`,
                      padding: `${u(24)} ${u(20)} ${u(20)}`,
                    }}
                  >
                    {s.date && (
                      <p
                        style={{
                          ...txt(F.hand, 17, 1.2, { color: red, ls: 1.2, align: "left" }),
                          display: "inline-block",
                          borderBottom: `${u(1.5)} solid ${red}`,
                          paddingBottom: u(2),
                        }}
                      >
                        {s.date}
                      </p>
                    )}
                    <p
                      style={{
                        ...txt(F.type, 11.5, 1.4, {
                          color: "#2a2a2a",
                          weight: 700,
                          ls: 1.2,
                          align: "left",
                        }),
                        textTransform: "uppercase",
                        marginTop: u(s.date ? 10 : 0),
                      }}
                    >
                      {s.title}
                    </p>
                    {s.text && (
                      <p
                        style={{
                          ...txt(F.type, 11.5, 1.6, { color: "#555", align: "left" }),
                          marginTop: u(6),
                          whiteSpace: "pre-line",
                        }}
                      >
                        {s.text}
                      </p>
                    )}
                  </div>
                  <Pin d={i > 0 ? "0.6s" : "0s"} />
                </div>
              </Anim>
            </Fragment>
          );
        })}
      </div>
    </Section>
  );
}
