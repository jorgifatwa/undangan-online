"use client";

import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { coupleWords } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import { IMG } from "../art/img";
import { Deco, Divider, Emblem, Tassel } from "../art/Ornaments";

/*
 * Adegan sampul Nampan Sangjit (sama dengan referensi): kepala barongsai
 * (telinga, jumbai, rahang, mata bergambar SVG) di atas gulungan merah yang
 * membuka dari mulutnya. Dipakai oleh Cover (diputar bertahap) dan oleh
 * section Salam (keadaan akhir, identik → peralihan cover tak terlihat).
 *
 * Ukuran mengikuti `--hw` (lebar kepala) & `--vh` (1 % tinggi layar) yang
 * dipasang oleh pembungkusnya.
 */

export interface Phase {
  /** Kelopak sudah diangkat (tamu mengetuk tombol). */
  lids: boolean;
  /** Titik merah mata kiri / kanan sudah dititik kuas. */
  dotL: boolean;
  dotR: boolean;
  /** Barongsai bangun: pupil, kilau, kedip, telinga & jumbai bergerak. */
  awake: boolean;
  /** Rahang turun, mulut terbuka, gulungan mulai terulur. */
  jaw: boolean;
  /** Gulungan terbentang penuh. */
  unroll: boolean;
  /** Tanggal & kalimat sambutan di gulungan tampil. */
  text: boolean;
}

export const FINAL: Phase = {
  lids: true,
  dotL: true,
  dotR: true,
  awake: true,
  jaw: true,
  unroll: true,
  text: true,
};

const box = (l: number, t: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: `${l}%`,
  top: `${t}%`,
  width: `${w}%`,
  height: `${h}%`,
});

const FULL: React.CSSProperties = { width: "100%", height: "100%" };

const HEAD_BOX: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "calc(var(--hw) * -0.045)",
  aspectRatio: "1024 / 1536",
  width: "var(--hw)",
  transform: "translateX(-50%)",
};

const EASE = "cubic-bezier(0.3, 0.7, 0.2, 1)";

/** Satu mata (bola putih, pupil + cincin emas, titik merah, kilau, kelopak). */
function Eye({
  cx,
  r,
  lidY,
  blinkY,
  id,
  dot,
  p,
}: {
  cx: number;
  r: number;
  lidY: number;
  blinkY: number;
  id: string;
  dot: boolean;
  p: Phase;
}) {
  const o = `${cx}px 614px`;
  const dx = cx - 281;
  return (
    <g clipPath={`url(#${id})`}>
      <circle cx={cx} cy="606" r={r + 2} fill="#fffdf8" />
      <path
        d={`M${cx - r} 588 A${r} ${r} 0 0 1 ${cx + r} 588 L${cx + r} 562 A${r} ${r} 0 0 0 ${cx - r} 562 Z`}
        fill="#5a3a32"
        opacity="0.1"
      />
      <g
        style={{
          transform: `translateY(${p.jaw ? 24 : 0}px)`,
          transition: "transform 0.9s ease",
        }}
      >
        <circle
          cx={cx}
          cy="614"
          r="66"
          fill="#1c0a0c"
          style={{
            transform: `scale(${p.awake ? 1 : 0})`,
            transformOrigin: o,
            transition: "transform 0.5s cubic-bezier(0.2, 1.4, 0.4, 1)",
          }}
        />
        <circle
          cx={cx}
          cy="614"
          r="66"
          fill="none"
          stroke="#c99a4b"
          strokeWidth="7"
          style={{
            transform: `scale(${p.awake ? 1 : 0})`,
            transformOrigin: o,
            transition: "transform 0.5s",
          }}
        />
        <g
          style={{
            transform: `scale(${p.awake ? 0.62 : dot ? 1 : 0})`,
            transformOrigin: o,
            transition: "transform 0.32s cubic-bezier(0.2, 1.6, 0.4, 1)",
          }}
        >
          <path
            d="M251 612 C249 588 273 580 289 584 C311 588 315 612 309 628 C299 648 267 648 257 634 Z"
            transform={dx ? `translate(${dx} 0)` : undefined}
            fill="#c3152d"
          />
        </g>
        <circle
          cx={cx - 22}
          cy="586"
          r="17"
          fill="#fff"
          style={{ opacity: p.awake ? 1 : 0, transition: "opacity 0.4s 0.25s" }}
        />
        <circle
          cx={cx + 20}
          cy="640"
          r="8"
          fill="#fff"
          style={{ opacity: p.awake ? 0.8 : 0, transition: "opacity 0.4s 0.25s" }}
        />
      </g>
      <g
        className={p.awake ? "ns-blink" : undefined}
        style={
          p.awake
            ? { transformOrigin: `${cx}px ${blinkY}px` }
            : { transform: `translateY(${lidY}px)`, transition: "transform 0.55s ease" }
        }
      >
        <path
          d={`M${cx - 130} 366 H${cx + 130} V690 Q${cx} 752 ${cx - 130} 690 Z`}
          fill="url(#ns-lid)"
          stroke="#c99a4b"
          strokeWidth="9"
        />
        <path
          d={`M${cx - 86} 698 l-6 22 M${cx - 44} 712 l-4 24 M${cx} 718 v24 M${cx + 44} 712 l4 24 M${cx + 86} 698 l6 22`}
          stroke="#7a3a22"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Eyes({ p }: { p: Phase }) {
  return (
    <svg viewBox="0 0 1024 1536" aria-hidden style={{ position: "absolute", inset: 0, ...FULL }}>
      <defs>
        <linearGradient id="ns-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d0d1e" />
          <stop offset="0.75" stopColor="#b3182f" />
          <stop offset="1" stopColor="#8f1023" />
        </linearGradient>
        <clipPath id="ns-eye-kiri">
          <circle cx="281" cy="606" r="112" />
        </clipPath>
        <clipPath id="ns-eye-kanan">
          <circle cx="740" cy="606" r="115" />
        </clipPath>
      </defs>
      <Eye
        cx={281}
        r={112}
        id="ns-eye-kiri"
        lidY={p.lids ? -193 : -112}
        blinkY={488}
        dot={p.dotL}
        p={p}
      />
      <Eye
        cx={740}
        r={115}
        id="ns-eye-kanan"
        lidY={p.lids ? -198 : -114}
        blinkY={485}
        dot={p.dotR}
        p={p}
      />
    </svg>
  );
}

/** Lapisan belakang kepala: telinga, jumbai, mulut, rahang. */
function HeadBack({ p }: { p: Phase }) {
  const ear = p.awake ? "ns-ear-awake" : "ns-ear";
  const tas = p.awake ? "ns-quiver" : "ns-hang";
  return (
    <div aria-hidden style={{ ...HEAD_BOX, zIndex: 0, pointerEvents: "none" }}>
      <div className={p.awake ? "ns-awake" : "ns-sleep"} style={FULL}>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={box(0.488, 9.44, 27.051, 21.615)}>
            <div
              className={ear}
              style={{ ...FULL, transformOrigin: "83% 66.3%", ["--ear" as string]: "-7deg" }}
            >
              <Deco src={IMG.telingaKiri} sizes="140px" priority style={FULL} />
            </div>
          </div>
          <div style={box(72.559, 9.375, 27.441, 21.68)}>
            <div
              className={ear}
              style={{ ...FULL, transformOrigin: "16.4% 66.4%", ["--ear" as string]: "7deg" }}
            >
              <Deco src={IMG.telingaKanan} sizes="140px" priority style={FULL} />
            </div>
          </div>
          <div style={box(3.711, 27.474, 6.348, 16.146)}>
            <div className={tas} style={{ ...FULL, transformOrigin: "57% 3%" }}>
              <Deco src={IMG.jumbaiKiri} sizes="40px" priority style={FULL} />
            </div>
          </div>
          <div style={box(89.941, 27.474, 6.348, 16.146)}>
            <div className={tas} style={{ ...FULL, transformOrigin: "43% 3%" }}>
              <Deco src={IMG.jumbaiKanan} sizes="40px" priority style={FULL} />
            </div>
          </div>
          <svg viewBox="0 0 1024 1536" style={{ position: "absolute", inset: 0, ...FULL }}>
            <path
              d="M150 872 H874 L858 1030 Q512 1130 166 1030 Z"
              fill="#1a0508"
              style={{ opacity: p.jaw ? 1 : 0, transition: "opacity 0.2s" }}
            />
            <ellipse
              cx="512"
              cy="985"
              rx="190"
              ry="46"
              fill="#8f1023"
              style={{ opacity: p.jaw ? 1 : 0 }}
            />
          </svg>
          <div style={box(8.691, 54.232, 78.125, 43.75)}>
            <div
              style={{
                ...FULL,
                transform: `translateY(${p.jaw ? 16 : 0}%)`,
                transition: "transform 0.9s cubic-bezier(0.3, 1.3, 0.5, 1)",
              }}
            >
              <div className="ns-hang" style={{ ...FULL, transformOrigin: "50% -60%" }}>
                <Deco
                  src={IMG.rahang}
                  sizes="(max-width: 440px) 80vw, 380px"
                  priority
                  style={FULL}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Lapisan depan kepala (di atas gulungan): kepala, mata, slot kuas. */
function HeadFront({ p, brush }: { p: Phase; brush?: React.ReactNode }) {
  return (
    <div aria-hidden style={{ ...HEAD_BOX, zIndex: 20, pointerEvents: "none" }}>
      <div className={p.awake ? "ns-awake" : "ns-sleep"} style={FULL}>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={box(4.883, 5.143, 90.137, 55.013)}>
            <Deco src={IMG.kepala} sizes="(max-width: 440px) 92vw, 440px" priority style={FULL} />
          </div>
          <Eyes p={p} />
        </div>
      </div>
      {brush}
    </div>
  );
}

/** Batang penggulung kayu bertutup emas + dua jumbai giok. */
export function Rod({
  h,
  cap,
  tassel,
  style,
}: {
  h: number;
  cap: number;
  tassel: { top: number; h: number; w: number; x: number };
  style?: React.CSSProperties;
}) {
  const capStyle: React.CSSProperties = {
    position: "absolute",
    top: "50%",
    height: cap,
    width: 12,
    transform: "translateY(-50%)",
    borderRadius: 4,
    background: "var(--ns-gold)",
  };
  return (
    <div aria-hidden style={{ height: h, ...style }}>
      <div
        style={{
          height: "100%",
          borderRadius: 9999,
          background: "linear-gradient(180deg, #7a3a28, #3a1410)",
          boxShadow: "0 10px 14px -4px rgb(0 0 0 / 0.8), inset 0 2px 0 rgb(255 220 180 / 0.3)",
        }}
      />
      <span style={{ ...capStyle, left: -4 }} />
      <span style={{ ...capStyle, right: -4 }} />
      <Tassel
        className="ns-hang"
        style={{
          position: "absolute",
          left: tassel.x,
          top: tassel.top,
          height: tassel.h,
          width: tassel.w,
        }}
      />
      <Tassel
        className="ns-hang"
        style={{
          position: "absolute",
          right: tassel.x,
          top: tassel.top,
          height: tassel.h,
          width: tassel.w,
          animationDelay: "-2s",
        }}
      />
    </div>
  );
}

/**
 * Kepala barongsai + gulungan pembuka. `stage` = transform pembungkus (cover
 * menggerakkan kamera); `brush` = kuas (hanya di cover).
 */
export function BarongsaiScene({
  p,
  stage,
  stageTransition,
  brush,
}: {
  p: Phase;
  stage?: string;
  stageTransition?: string;
  brush?: React.ReactNode;
}) {
  const { inv } = useInvitation();
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const { title } = useInvitationTitle();
  const date = eventDateLabel(firstEvent(inv.data.events));
  const clip = p.unroll
    ? "inset(0 -30px)"
    : p.jaw
      ? "inset(0 -30px calc(100% - var(--hw) * 0.63) -30px)"
      : "inset(0 -30px 100% -30px)";
  return (
    <div
      style={{
        position: "relative",
        transformOrigin: "top",
        transform: stage ?? "none",
        transition: stageTransition,
      }}
    >
      <HeadBack p={p} />
      <div
        style={{
          position: "relative",
          zIndex: 10,
          paddingTop: "calc(var(--hw) * 0.81)",
          perspective: 900,
        }}
      >
        <div
          style={{
            position: "relative",
            margin: "0 auto",
            transformOrigin: "top",
            width: p.unroll ? "var(--sw)" : "calc(var(--hw) * 0.6)",
            transition: `width 1.1s ${EASE}`,
          }}
        >
          <div
            className="ns-scroll-paper"
            style={{
              position: "relative",
              overflow: "hidden",
              minHeight: "calc(var(--vh) * 100 - var(--hw) * 0.81)",
              clipPath: clip,
              WebkitClipPath: clip,
              transition: `clip-path ${p.unroll ? 1.3 : 1.5}s ${EASE}`,
            }}
          >
            <Deco
              src={IMG.peoni}
              sizes="180px"
              style={{ position: "absolute", bottom: 4, left: -20, width: "43%" }}
            />
            <Deco
              src={IMG.peoni}
              sizes="180px"
              style={{
                position: "absolute",
                bottom: 4,
                right: -20,
                width: "43%",
                transform: "scaleX(-1)",
              }}
            />
            <div
              style={{
                position: "relative",
                padding: "calc(var(--hw) * 0.1) 20px calc(var(--hw) * 0.4)",
                textAlign: "center",
              }}
            >
              <Emblem
                pair={!!d}
                color="#ecd09a"
                style={{ display: "block", margin: "0 auto", width: "calc(var(--hw) * 0.105)" }}
              />
              {a && b ? (
                <p
                  className="ns-font-name ns-gold-text"
                  style={{
                    marginTop: 4,
                    paddingBottom: 4,
                    fontWeight: 600,
                    fontStyle: "italic",
                    lineHeight: 1.02,
                    fontSize: "calc(var(--hw) * 0.135)",
                  }}
                >
                  <span style={{ display: "block", overflowWrap: "anywhere" }}>{shortName(a)}</span>
                  <span style={{ display: "block", fontSize: "0.5em", lineHeight: 1.05 }}>
                    &amp;
                  </span>
                  <span style={{ display: "block", overflowWrap: "anywhere" }}>{shortName(b)}</span>
                </p>
              ) : (
                <p
                  className="ns-font-name ns-gold-text"
                  style={{
                    marginTop: 8,
                    paddingBottom: 4,
                    fontWeight: 600,
                    fontStyle: "italic",
                    lineHeight: 1.05,
                    fontSize: "calc(var(--hw) * 0.115)",
                    overflowWrap: "anywhere",
                  }}
                >
                  {title}
                </p>
              )}
              <div
                style={{
                  opacity: p.text ? 1 : 0,
                  transform: p.text ? "none" : "translateY(16px)",
                  transition: "opacity 0.9s ease-out, transform 0.9s ease-out",
                }}
              >
                <Divider
                  color="#ecd09a"
                  style={{
                    display: "block",
                    height: 24,
                    width: 220,
                    maxWidth: "100%",
                    margin: "12px auto 0",
                  }}
                />
                <p
                  className="ns-font-body"
                  style={{ marginTop: 12, fontSize: 14, fontWeight: 700, color: "#fff4e6" }}
                >
                  {date}
                </p>
                <p
                  className="ns-font-head"
                  style={{
                    maxWidth: 300,
                    margin: "12px auto 0",
                    fontSize: "1.12rem",
                    lineHeight: 1.375,
                    color: "#f7e2b0",
                  }}
                >
                  {isCouple(inv)
                    ? `Barongsainya sudah bangun. Mari buka gulungannya dan ikut merayakan ${coupleWords(inv.eventType).id} kami.`
                    : "Barongsainya sudah bangun. Mari buka gulungannya dan ikut berkumpul bersama kami."}
                </p>
              </div>
            </div>
          </div>
          <Rod
            h={18}
            cap={24}
            tassel={{ top: 16, h: 64, w: 17, x: -4 }}
            style={{
              position: "absolute",
              left: "-7%",
              right: "-7%",
              top: p.unroll ? "100%" : p.jaw ? "calc(var(--hw) * 0.62)" : -20,
              opacity: p.jaw && !p.unroll ? 1 : 0,
              transition: p.unroll
                ? `top 1.3s ${EASE}, opacity 0.4s 1s`
                : `top 1.5s ${EASE}, opacity 0.2s`,
            }}
          />
        </div>
      </div>
      <HeadFront p={p} brush={brush} />
    </div>
  );
}
