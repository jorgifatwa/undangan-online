"use client";
import { motion } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";
import { couple, shortName } from "../../_shared/format";
import { occasionDecor, splitTitle } from "../occasion";
import { useInvitation } from "../../_shared/runtime/context";
import type { CoverProps } from "../../types";
import { F, Typed } from "../canvas";
/**
 * Cover Kliping Merah: kartu merah membulat di atas kertas abu, baris label
 * mono "BULAN · tanggal · YEAR OF · tahun" di atas & bawah, label tegak di
 * kedua sisi, nama huruf tangan krem di tengah, lalu "Dear" + nama tamu +
 * tombol "Open Invitation".
 * Masuk: lapisan cover naik dari bawah (1,3 s). Buka: lapisan turun keluar
 * layar (1,3 s) sementara bayangan gelap di atas isi memudar (0,7 s).
 * Kanvas teks 430 × STAGE_H diskalakan agar muat layar (--cu).
 */
const STAGE_H = 860;
const c = (px: number) => `calc(var(--cu) * ${px})`;
const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];
/** Kecilkan teks satu baris bila melebihi kotaknya (setelah font dimuat). */
function useFitLine(key: string) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const measure = () => {
      el.style.setProperty("--fit", "1");
      const need = el.offsetWidth;
      const have = parent.clientWidth;
      if (need > have + 1) el.style.setProperty("--fit", Math.max(0.45, have / need).toFixed(3));
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
  }, [key]);
  return ref;
}
const EASE = [0.25, 0.1, 0.25, 1] as const;
export function KlipingMerahCover({ onOpen, startMusic }: CoverProps) {
  const { inv, guestName } = useInvitation();
  const done = useRef(false);
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const decor = occasionDecor(inv);
  // reuni/komunitas: nama kelompok (≤ 2 baris) menggantikan dua nama + "&"
  const lines = decor.group ? splitTitle(decor.title.toUpperCase()) : null;
  const nameA = a ? shortName(a).toUpperCase() : (lines?.[0] ?? "");
  const nameB = b ? shortName(b).toUpperCase() : (lines?.[1] ?? "");
  const refA = useFitLine(nameA);
  const refB = useFitLine(nameB);
  const ev = firstEvent(inv.data.events);
  const [y, m, day] = ev.date.split("-").map(Number);
  const open = () => {
    if (done.current) return;
    done.current = true;
    startMusic();
    onOpen();
  };
  const cream = "var(--inv-cream)";
  const mono = (size: number, ls: number): React.CSSProperties => ({
    fontFamily: F.mono,
    fontSize: c(size),
    letterSpacing: c(ls),
    lineHeight: 1,
    color: cream,
    whiteSpace: "nowrap",
  });
  /** Baris label atas/bawah; `cy` = tengah teks. */
  const labelRow = (cy: number) => (
    <div
      aria-hidden
      style={{ position: "absolute", left: 0, top: c(cy - 4), width: c(430), ...mono(7.7, 0.6) }}
    >
      <span style={{ position: "absolute", left: c(40) }}>{MONTHS[m - 1]}</span>
      <span style={{ position: "absolute", left: c(158) }}>{day}</span>
      <span style={{ position: "absolute", left: c(278) }}>YEAR OF</span>
      <span style={{ position: "absolute", right: c(40) }}>{y}</span>
    </div>
  );
  const name = (
    ref: React.RefObject<HTMLSpanElement | null>,
    text: string,
    cy: number,
    size: number,
    start: number,
  ) => (
    <span
      style={{
        position: "absolute",
        left: c(50),
        width: c(330),
        top: c(cy - size * 0.56),
        display: "block",
        textAlign: "center",
      }}
    >
      <span
        ref={ref}
        style={{
          display: "inline-block",
          whiteSpace: "nowrap",
          fontFamily: F.hand,
          fontWeight: 400,
          fontSize: `calc(var(--cu) * ${size} * var(--fit, 1))`,
          letterSpacing: `calc(var(--cu) * 4.5 * var(--fit, 1))`,
          marginRight: `calc(var(--cu) * -4.5 * var(--fit, 1))`,
          lineHeight: 1.1,
          color: cream,
        }}
      >
        {/* huruf muncul bergiliran setelah kartu naik (theme.css .km-cover-card .km-ch) */}
        <Typed text={text} per={0.07} start={start} />
      </span>
    </span>
  );
  return (
    <motion.div
      onClick={open}
      role="button"
      tabIndex={0}
      aria-label="Buka undangan"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") open();
      }}
      className="km-cover pointer-events-auto"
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
      // tetap terpasang sampai lapisan di dalamnya selesai keluar
      exit={{ opacity: 1, transition: { duration: 1.3 } }}
    >
      {/* bayangan gelap di atas isi undangan (modal-backdrop referensi) */}
      <motion.div
        aria-hidden
        style={{ position: "absolute", inset: 0, background: "rgb(0 0 0 / 0.5)" }}
        exit={{ opacity: 0, transition: { duration: 0.7, ease: "linear" } }}
      />
      <motion.div
        style={{ position: "absolute", left: 0, right: 0, top: 1, bottom: 0 }}
        exit={{ y: "101%", transition: { duration: 1.3, ease: EASE } }}
      >
        <div
          className="km-cover-card"
          style={{ position: "absolute", inset: 0, background: "var(--inv-paper)" }}
        >
          {/* kartu merah */}
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              top: 12.5,
              bottom: 0,
              borderRadius: 25,
              background: "var(--inv-red)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: c(430),
              height: c(STAGE_H),
              marginLeft: c(-215),
              marginTop: `calc(${c(-STAGE_H / 2)} - 0.5px)`,
            }}
          >
            {labelRow(118)}
            {labelRow(565)}
            {/* label tegak di kedua sisi */}
            <span
              aria-hidden
              style={{
                position: "absolute",
                left: c(40),
                top: c(340),
                transform: "translate(-50%, -50%) rotate(-90deg)",
                ...mono(7, 1),
              }}
            >
              {decor.kicker}
            </span>
            <span
              aria-hidden
              style={{
                position: "absolute",
                left: c(388),
                top: c(340),
                transform: "translate(-50%, -50%) rotate(90deg)",
                ...mono(7, 1),
              }}
            >
              {decor.group ? decor.title.toUpperCase() : `${nameA} & ${nameB}`}
            </span>
            {lines ? (
              <h1 style={{ margin: 0 }}>
                {name(refA, nameA, nameB ? 318 : 352, 43, 0.7)}
                {nameB && name(refB, nameB, 392, 43, 0.75 + nameA.length * 0.07)}
              </h1>
            ) : (
              <h1 style={{ margin: 0 }}>
                {name(refA, nameA, 297, 43, 0.7)}
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    width: c(430),
                    top: c(352 - 38 * 0.56),
                    textAlign: "center",
                    fontFamily: F.hand,
                    fontSize: c(38),
                    lineHeight: 1.1,
                    color: cream,
                  }}
                >
                  <span
                    className="km-ch"
                    style={{ ["--d" as string]: `${(0.7 + nameA.length * 0.07).toFixed(2)}s` }}
                  >
                    &amp;
                  </span>
                </span>
                {name(refB, nameB, 405, 43, 0.75 + nameA.length * 0.07 + 0.15)}
              </h1>
            )}
            {/* tamu & tombol */}
            <div
              style={{
                position: "absolute",
                left: c(20),
                width: c(390),
                top: c(669),
                textAlign: "center",
                color: "#fff",
              }}
            >
              <p
                style={{ fontFamily: F.sans, fontWeight: 500, fontSize: c(12.5), lineHeight: 1.4 }}
              >
                Dear
              </p>
              <p
                style={{
                  marginTop: c(4),
                  fontFamily: F.sans,
                  fontSize: c(15.6),
                  fontWeight: 500,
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
                  justifyContent: "center",
                  gap: c(5),
                  marginTop: c(14),
                  height: c(31),
                  padding: `0 ${c(10)}`,
                  borderRadius: 999,
                  border: `${c(2.3)} solid #313131`,
                  fontFamily: F.sans,
                  fontWeight: 700,
                  fontSize: c(12),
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
        </div>
      </motion.div>
    </motion.div>
  );
}
