"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { coupleWords } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import type { CoverProps } from "../../types";
import { Brush } from "../art/Ornaments";
import { BarongsaiScene, type Phase } from "./Scene";

/**
 * Cover Nampan Sangjit (sama dengan referensi): barongsai tertidur di atas
 * gulungan yang masih tergulung; judul undangan di atas, kartu "Kepada" di
 * bawah dengan tombol "Titik matanya".
 *
 * Mengetuk (±9 s, ritual 点睛 "menitik mata"): judul & kartu pergi, kelopak
 * terangkat → kuas datang menitik mata kiri lalu kanan → barongsai bangun
 * (pupil, kilau, kedip, telinga & jumbai bergerak) → rahang turun & gulungan
 * terulur dari mulutnya → gulungan terbentang selebar halaman → tanggal &
 * sambutan tampil. Keadaan akhirnya identik dengan bagian atas section Salam,
 * jadi cover lalu dilepas tanpa terlihat berganti. Mode ringan tetap memutar
 * urutan ini (transform/opacity); reduced-motion: langsung terbuka.
 */
const SLEEP: Phase = {
  lids: false,
  dotL: false,
  dotR: false,
  awake: false,
  jaw: false,
  unroll: false,
  text: false,
};

/** Kamera (pembungkus adegan): [ms sejak ketuk, transform, transisi]. */
const STAGE: [number, string, string][] = [
  [
    0,
    "translateY(calc(var(--vh) * 9)) scale(0.96)",
    "transform 0.9s cubic-bezier(0.2, 0.7, 0.3, 1)",
  ],
  [
    4280,
    "translateY(calc(var(--vh) * 4)) scale(0.92)",
    "transform 0.9s cubic-bezier(0.2, 0.7, 0.3, 1)",
  ],
  [6020, "translateY(calc(var(--vh) * 11)) scale(0.92)", "transform 1s ease-in-out"],
  [7250, "none", "transform 1.3s cubic-bezier(0.2, 0.7, 0.3, 1)"],
];
const STAGE0 = "translateY(calc(var(--vh) * 17)) scale(0.86)";

/** Fase barongsai: [ms sejak ketuk, perubahan]. */
const STEPS: [number, Partial<Phase>][] = [
  [0, { lids: true }],
  [1050, { dotL: true }],
  [2290, { dotR: true }],
  [3030, { awake: true }],
  [4280, { jaw: true }],
  [7150, { unroll: true }],
  [7930, { text: true }],
];
const OPEN_MS = 9100;

/** Lintasan kuas (persen kotak kepala): [ms, left, top, rotasi, opacity]. */
const BRUSH: [number, number, number, number, number][] = [
  [0, 60, 40, 20, 0],
  [350, 40, 18, 23.5, 1],
  [750, 23.4, 2.15, 26, 1],
  [970, 23.4, 6.2, 26, 1],
  [1180, 23.4, 6, 26, 1],
  [1440, 23.4, 1, 22, 1],
  [1920, 61.5, 1.85, 25.4, 1],
  [2160, 68.2, 3.3, 26, 1],
  [2260, 68.2, 6.2, 26, 1],
  [2700, 68.2, 1.8, 24.4, 1],
  [3030, 74, -0.2, 28, 1],
  [3300, 86.3, -2.8, 36, 1],
  [3550, 92, -4, 40, 0],
];
const BRUSH_MS = 3550;

export function NampanSangjitCover({ onOpen, startMusic }: CoverProps) {
  const { inv, guestName } = useInvitation();
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const { kicker, title } = useInvitationTitle();
  const date = eventDateLabel(firstEvent(inv.data.events));
  const [p, setP] = useState<Phase>(SLEEP);
  const [go, setGo] = useState(false);
  const [stage, setStage] = useState<[string, string | undefined]>([STAGE0, undefined]);
  const brush = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const start = () => {
    if (done.current) return;
    done.current = true;
    startMusic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    setGo(true);
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    STEPS.forEach(([ms, ch]) =>
      ms === 0 ? setP((q) => ({ ...q, ...ch })) : at(ms, () => setP((q) => ({ ...q, ...ch }))),
    );
    STAGE.forEach(([ms, tf, tr]) =>
      ms === 0 ? setStage([tf, tr]) : at(ms, () => setStage([tf, tr])),
    );
    brush.current?.animate(
      BRUSH.map(([ms, l, t, r, o]) => ({
        offset: ms / BRUSH_MS,
        left: `${l}%`,
        top: `${t}%`,
        transform: `rotate(${r}deg)`,
        opacity: o,
      })),
      { duration: BRUSH_MS, easing: "ease-in-out", fill: "forwards" },
    );
    at(OPEN_MS, onOpen);
  };

  const away: React.CSSProperties = {
    transition: "opacity 0.6s ease-out, transform 0.6s ease-out",
  };

  return (
    <motion.div
      className="pointer-events-auto"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        containerType: "size",
        userSelect: "none",
        WebkitUserSelect: "none",
        ["--vh" as string]: "1cqh",
        ["--hw" as string]: "min(100cqw, 480px, 62cqh)",
        ["--sw" as string]: "calc(var(--hw) * 0.84)",
      }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
    >
      {/* judul */}
      <div
        style={{
          pointerEvents: "none",
          position: "absolute",
          left: 0,
          right: 0,
          top: "calc(var(--vh) * 3.4)",
          zIndex: 30,
          padding: "0 24px",
          textAlign: "center",
          opacity: go ? 0 : 1,
          transform: go ? "translateY(-16px)" : "none",
          ...away,
        }}
      >
        <p
          className="ns-font-body"
          style={{
            fontSize: 12.5,
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: "var(--ns-gold-soft)",
          }}
        >
          {isCouple(inv) ? `Undangan ${coupleWords(inv.eventType).id}` : kicker}
        </p>
        {(title || (a && b)) && (
          <h1
            className="ns-font-name ns-gold-text"
            style={{
              marginTop: 4,
              paddingBottom: 4,
              overflowWrap: "anywhere",
              fontSize: "2.5rem",
              fontWeight: 600,
              fontStyle: "italic",
              lineHeight: 1.06,
            }}
          >
            {a && b ? `${shortName(a)} & ${shortName(b)}` : title}
          </h1>
        )}
        <p className="ns-font-body" style={{ fontSize: 13.5, color: "#f3e3d3" }}>
          {date}
        </p>
      </div>

      <BarongsaiScene
        p={p}
        stage={stage[0]}
        stageTransition={stage[1]}
        brush={
          <div
            ref={brush}
            style={{
              position: "absolute",
              zIndex: 10,
              width: "8%",
              left: "60%",
              top: "40%",
              opacity: 0,
              transform: "rotate(20deg)",
              transformOrigin: "50% 98%",
            }}
          >
            <Brush
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                filter: "drop-shadow(0 10px 8px rgb(0 0 0 / 0.45))",
              }}
            />
          </div>
        }
      />

      {/* ketuk barongsai juga membangunkannya */}
      <div
        aria-hidden
        onClick={start}
        style={{
          position: "absolute",
          left: "10%",
          right: "10%",
          top: "calc(var(--vh) * 18)",
          height: "calc(var(--vh) * 44)",
          zIndex: 25,
          cursor: go ? "default" : "pointer",
          pointerEvents: go ? "none" : "auto",
        }}
      />

      {/* kartu Kepada */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "calc(var(--vh) * 3.2)",
          zIndex: 30,
          padding: "0 20px",
          pointerEvents: go ? "none" : "auto",
          opacity: go ? 0 : 1,
          transform: go ? "translateY(40px)" : "none",
          ...away,
        }}
      >
        <div
          style={{
            position: "relative",
            margin: "0 auto",
            maxWidth: 370,
            borderRadius: 18,
            background: "#fbf3e6",
            padding: "16px 20px 20px",
            textAlign: "center",
            color: "#35171a",
            boxShadow:
              "0 22px 40px -14px rgb(0 0 0 / 0.95), 0 0 0 2px var(--ns-gold), inset 0 0 0 5px #fbf3e6, inset 0 0 0 6.5px #e9a6a6",
          }}
        >
          <p className="ns-font-body" style={{ fontSize: 13, color: "#6b4340" }}>
            Kepada
          </p>
          <p
            className="ns-font-head"
            style={{
              marginTop: 2,
              overflowWrap: "anywhere",
              fontSize: "1.45rem",
              lineHeight: 1.25,
              color: "#7d0d1e",
            }}
          >
            {guestName || "Tamu undangan"}
          </p>
          <p
            className="ns-font-body"
            style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.375, color: "#6b4340" }}
          >
            Barongsainya masih tidur. Ketuk kuas untuk menitik matanya.
          </p>
          <button
            type="button"
            onClick={start}
            className="ns-btn ns-font-body"
            style={{ position: "relative", marginTop: 12, width: "100%", paddingLeft: 48 }}
          >
            <span
              aria-hidden
              style={{ position: "absolute", top: -26, left: 18, height: 84, width: 14 }}
            >
              <Brush
                className="ns-kuas-idle"
                style={{ display: "block", width: "100%", height: "100%" }}
              />
            </span>
            Titik matanya
          </button>
        </div>
      </div>
    </motion.div>
  );
}
