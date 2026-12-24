"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { occasionDecor } from "../occasion";
import { useInvitation } from "../../_shared/runtime/context";
import type { CoverProps } from "../../types";
import { PaperClip } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { F } from "../canvas";
import { ordinal, parts } from "../date";

/**
 * Cover Klise Hitam: latar hitam, foto sampul hitam-putih diburamkan di
 * belakang, bingkai krem berisi foto yang sama (tajam), lalu kartu krem
 * miring berpenjepit kertas: pita abu bertulisan tegak "THE WEDDING OF",
 * nama panggilan kapital tebal, dan hari-tanggal. Di bawah: nama tamu +
 * tombol "Open Invitation" bergaris putih.
 * Masuk: latar memudar, bingkai naik, kartu diletakkan miring, penjepit
 * dipasang. Buka: kilat kamera singkat, lalu lapisan cover meluncur turun
 * keluar layar (1,2 s).
 * Kanvas 430 × STAGE_H diskalakan agar muat layar (--cu).
 */
const STAGE_H = 860;
const c = (px: number) => `calc(var(--cu) * ${px})`;
const EASE = [0.25, 0.1, 0.25, 1] as const;

/** Kilat kamera saat cover diketuk (lapisan putih memudar; dilewati di mode ringan/reduced-motion). */
function flash(lite: boolean) {
  if (lite || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText =
    "position:fixed;inset:0;z-index:2147483000;background:#fff;opacity:0;pointer-events:none";
  document.body.appendChild(el);
  const a = el.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], {
    duration: 420,
    easing: "ease-out",
  });
  a.onfinish = () => el.remove();
}

export function KliseHitamCover({ onOpen, startMusic }: CoverProps) {
  const { inv, guestName, lite } = useInvitation();
  const done = useRef(false);
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const decor = occasionDecor(inv);
  const photo = isCouple(inv)
    ? (inv.data.photos.cover ?? inv.data.gallery[0])
    : (inv.data.celebrant.photo ?? inv.data.gallery[0]);
  const ev = parts(firstEvent(inv.data.events).date);
  const open = () => {
    if (done.current) return;
    done.current = true;
    flash(lite);
    startMusic();
    onOpen();
  };
  const ink = "var(--inv-ink)";
  const pos = (l: number, t: number, w: number, h: number): React.CSSProperties => ({
    position: "absolute",
    left: c(l),
    top: c(t),
    width: c(w),
    height: c(h),
  });
  const focus = photo ? `${photo.focusX ?? 50}% ${photo.focusY ?? 35}%` : undefined;

  return (
    <motion.div
      onClick={open}
      role="button"
      tabIndex={0}
      aria-label="Buka undangan"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") open();
      }}
      className="pointer-events-auto"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        containerType: "size",
        ["--cu" as string]: `min(calc(100cqw / 430), calc(100cqh / ${STAGE_H}))`,
        cursor: "pointer",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      exit={{ opacity: 1, transition: { duration: 1.2 } }}
    >
      <motion.div
        aria-hidden
        style={{ position: "absolute", inset: 0, background: "rgb(0 0 0 / 0.55)" }}
        exit={{ opacity: 0, transition: { duration: 0.7, ease: "linear" } }}
      />
      <motion.div
        style={{ position: "absolute", inset: 0, background: "var(--inv-dark)" }}
        exit={{ y: "101%", transition: { duration: 1.2, ease: EASE } }}
      >
        {/* foto buram selebar layar (bagian atas) */}
        {photo && (
          <div
            aria-hidden
            className="kh-cover-bg"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: `calc(50% + ${c(220)})`,
              overflow: "hidden",
              maskImage: "linear-gradient(#000 82%, transparent)",
              WebkitMaskImage: "linear-gradient(#000 82%, transparent)",
            }}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              sizes="160px"
              priority
              style={{
                objectFit: "cover",
                objectPosition: focus,
                filter: "grayscale(1) blur(6px) brightness(0.75)",
                transform: "scale(1.08)",
              }}
            />
          </div>
        )}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: c(430),
            height: c(STAGE_H),
            marginLeft: c(-215),
            marginTop: c(-STAGE_H / 2),
          }}
        >
          {/* bingkai krem berisi foto tajam */}
          <div
            className="kh-cover-frame"
            style={{
              ...pos(67, 140, 295, 422),
              background: "#e9e7e0",
              padding: c(8),
              boxShadow: `0 ${c(6)} ${c(18)} rgb(0 0 0 / 0.45)`,
            }}
          >
            <div
              style={{ position: "relative", width: "100%", height: "100%", background: "#222" }}
            >
              {photo && (
                <Image
                  src={photo.url}
                  alt={photo.alt ?? ""}
                  fill
                  priority
                  sizes="(max-width: 440px) 66vw, 290px"
                  style={{ objectFit: "cover", objectPosition: focus, filter: "grayscale(1)" }}
                />
              )}
            </div>
          </div>

          {/* kartu krem miring + penjepit */}
          <div
            className="kh-cover-card"
            style={{ ...pos(64, 142, 228, 298), transform: "rotate(-2deg)" }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                ...paperBg("var(--inv-paper)"),
                boxShadow: `0 ${c(4)} ${c(14)} rgb(0 0 0 / 0.4)`,
              }}
            />
            {/* pita abu bertulisan tegak */}
            <div
              style={{
                ...pos(31, 0, 95, 218),
                ...paperBg("#d4d2cb"),
                display: "grid",
                placeItems: "center",
              }}
            >
              <span
                style={{
                  transform: "rotate(-90deg)",
                  whiteSpace: "nowrap",
                  fontFamily: F.sans,
                  fontWeight: 700,
                  fontSize: c(10),
                  letterSpacing: c(decor.kicker.length > 17 ? 2.4 : 3.4),
                  color: ink,
                }}
              >
                {decor.kicker}
              </span>
            </div>
            <h1
              style={{
                ...pos(126, 128, 102, 80),
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                fontFamily: F.sans,
                fontWeight: 700,
                fontSize: c(13),
                lineHeight: 1.12,
                color: ink,
                overflowWrap: "anywhere",
              }}
            >
              {decor.group ? (
                <span>{decor.title.toUpperCase()}</span>
              ) : (
                <span>
                  {a ? shortName(a).toUpperCase() : ""}
                  <br />
                  &amp;
                  <br />
                  {b ? shortName(b).toUpperCase() : ""}
                </span>
              )}
            </h1>
            <p
              style={{
                ...pos(32, 242, 190, 34),
                fontFamily: F.sans,
                fontWeight: 700,
                fontSize: c(9.5),
                lineHeight: 1.45,
                color: ink,
              }}
            >
              {ev.day},
              <br />
              {ev.month} {ev.d}
              <sup style={{ fontSize: "0.65em" }}>{ordinal(ev.d)}</sup>, {ev.y}
            </p>
          </div>
          <PaperClip
            className="kh-cover-clip"
            style={{ ...pos(101, 126, 20, 64), transform: "rotate(-4deg)" }}
          />

          {/* tamu & tombol */}
          <div
            className="kh-cover-guest"
            style={{ ...pos(20, 722, 390, 90), textAlign: "center", color: "#fff" }}
          >
            <p
              style={{
                fontFamily: F.sans,
                fontSize: c(16),
                lineHeight: 1.3,
                overflowWrap: "anywhere",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {guestName || "Penerima Undangan"}
            </p>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: c(6),
                marginTop: c(12),
                height: c(32),
                padding: `0 ${c(14)}`,
                borderRadius: 999,
                border: `${c(2)} solid #fff`,
                fontFamily: F.sans,
                fontWeight: 700,
                fontSize: c(12.5),
                letterSpacing: c(-0.2),
              }}
            >
              <svg viewBox="0 0 576 512" style={{ width: c(14), height: c(12) }} aria-hidden>
                <path
                  fill="currentColor"
                  d="M249.6 471.5c10.8 3.8 22.4-4.1 22.4-15.5V78.6c0-4.2-1.6-8.4-5-11C247.4 52 202.4 32 144 32 93.5 32 46.3 45.3 18.1 56.1 6.8 60.5 0 71.7 0 83.8v370.3c0 11.9 12.8 20.2 24.1 16.5C55.6 460.1 105.5 448 144 448c33.9 0 79 14 105.6 23.5Zm76.8 0C353 462 398.1 448 432 448c38.5 0 88.4 12.1 119.9 22.6 11.3 3.8 24.1-4.6 24.1-16.5V83.8c0-12.1-6.8-23.3-18.1-27.6C529.7 45.3 482.5 32 432 32c-58.4 0-103.4 20-123 35.6-3.3 2.6-5 6.8-5 11V456c0 11.4 11.7 19.3 22.4 15.5Z"
                />
              </svg>
              Open Invitation
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
