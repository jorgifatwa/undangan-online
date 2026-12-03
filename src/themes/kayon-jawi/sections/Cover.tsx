"use client";

import { motion } from "framer-motion";
import { useRef } from "react";

import { firstEvent } from "@/lib/datetime";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import type { CoverProps } from "../../types";
import { toAksara } from "../aksara";
import { Blencong, Gebyok, Gunungan, IconMail, Tebu, Wayang } from "../art/Ornaments";
import { F } from "../canvas";
import { numericDate } from "../date";

/**
 * Cover Kayon Jawi: panggung wayang — bingkai gebyok kayu berukir dengan
 * mahkota sawat, kelir (layar) gading diterangi blencong, nama pasangan
 * (aksara Jawa + Playfair), siluet dua wayang mengapit gunungan, dua batang
 * tebu melintang, lalu kartu "Kepada Yth." + tombol Buka Undangan.
 * Masuk: gebyok turun, blencong menyala berkedip, wayang masuk dari kiri &
 * kanan, gunungan bergoyang, tebu naik, kartu tamu naik.
 * Buka: cover terbelah dua dan kedua daun pintu gebyok terbuka ke samping.
 * Kanvas 430 × STAGE_H diskalakan agar muat layar (--cu).
 */
const STAGE_H = 860;
const c = (px: number) => `calc(var(--cu) * ${px})`;
const EASE = [0.55, 0.05, 0.3, 1] as const;

function pos(l: number, t: number, w: number, h: number): React.CSSProperties {
  return { position: "absolute", left: c(l), top: c(t), width: c(w), height: c(h) };
}

function Stage({ hidden }: { hidden?: boolean }) {
  const { inv, guestName } = useInvitation();
  const d = inv.eventType === "WEDDING" ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const na = a ? shortName(a) : "";
  const nb = b ? shortName(b) : "";
  const ja = toAksara(na);
  const jb = toAksara(nb);
  const date = numericDate(firstEvent(inv.data.events).date);
  const shadow = "#2e2420";
  return (
    <div
      aria-hidden={hidden || undefined}
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(120% 70% at 50% 30%, var(--inv-wood-2) 0%, var(--inv-wood) 62%)",
      }}
    >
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
        {/* kelir: layar gading diterangi blencong */}
        <div
          style={{
            ...pos(50, 140, 330, 420),
            background: "radial-gradient(90% 60% at 50% 8%, #fffaf0 0%, #f6ecd6 45%, #e4d3b0 100%)",
          }}
        >
          <div
            className="kj-cover-kelir"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(70% 45% at 50% 10%, rgb(255 214 120 / 0.35), transparent)",
            }}
          />
        </div>
        <Blencong className="kj-cover-text" style={{ ...pos(175, 158, 80, 64) }} />
        <div className="kj-cover-text" style={{ ...pos(56, 222, 318, 140), textAlign: "center" }}>
          {ja && jb && (
            <p
              lang="jv"
              style={{
                fontFamily: F.jawa,
                fontSize: c(15),
                lineHeight: 1.5,
                color: "var(--inv-accent)",
              }}
            >
              {ja}&nbsp;&nbsp;{jb}
            </p>
          )}
          <p
            style={{
              fontFamily: F.sans,
              fontSize: c(10),
              letterSpacing: c(3.6),
              color: "#7c6a5f",
              marginTop: c(6),
            }}
          >
            THE WEDDING OF
          </p>
          <h1
            style={{
              fontFamily: F.serif,
              fontSize: c(na.length + nb.length > 14 ? 32 : 40),
              lineHeight: 1.2,
              color: "var(--inv-accent)",
              marginTop: c(10),
              overflowWrap: "anywhere",
            }}
          >
            {na}{" "}
            <span style={{ fontStyle: "italic", fontSize: "0.7em", color: "var(--inv-gold)" }}>
              &amp;
            </span>{" "}
            {nb}
          </h1>
          <p
            style={{
              fontFamily: F.serif,
              fontSize: c(13),
              letterSpacing: c(4),
              color: "var(--inv-ink)",
              marginTop: c(12),
            }}
          >
            {date}
          </p>
        </div>
        {/* bayangan wayang di kelir */}
        <div className="kj-cover-wl" style={{ ...pos(84, 372, 76, 172) }}>
          <Wayang
            style={{
              width: "100%",
              height: "100%",
              color: shadow,
              opacity: 0.82,
              filter: "blur(1px)",
            }}
          />
        </div>
        <div className="kj-cover-wr" style={{ ...pos(270, 372, 76, 172) }}>
          <Wayang
            flip
            style={{
              width: "100%",
              height: "100%",
              color: shadow,
              opacity: 0.82,
              filter: "blur(1px)",
            }}
          />
        </div>
        <div className="kj-cover-kayon" style={{ ...pos(160, 378, 110, 158) }}>
          <Gunungan
            variant="shadow"
            style={{
              width: "100%",
              height: "100%",
              color: shadow,
              opacity: 0.85,
              filter: "blur(0.6px)",
            }}
          />
        </div>
        <Gebyok
          className="kj-cover-frame"
          style={{ ...pos(0, 0, 430, 560), filter: "drop-shadow(0 6px 10px rgb(0 0 0 / 0.45))" }}
        />
        <Tebu
          className="kj-cover-tebu"
          style={{ ...pos(-4, 536, 438, 136), filter: "drop-shadow(0 6px 8px rgb(0 0 0 / 0.5))" }}
        />

        {/* kartu tamu + tombol */}
        <div
          className="kj-cover-guest"
          style={{
            ...pos(65, 712, 300, 116),
            borderRadius: c(14),
            background: "#f3ecdc",
            border: `${c(1)} solid rgb(217 184 100 / 0.8)`,
            boxShadow: `0 ${c(8)} ${c(22)} rgb(0 0 0 / 0.4)`,
            textAlign: "center",
            padding: `${c(14)} ${c(14)} 0`,
          }}
        >
          <p style={{ fontFamily: F.sans, fontSize: c(9), letterSpacing: c(3), color: "#7c6a5f" }}>
            KEPADA YTH.
          </p>
          <p
            style={{
              fontFamily: F.serif,
              fontWeight: 600,
              fontSize: c(17),
              lineHeight: 1.3,
              color: "var(--inv-accent)",
              marginTop: c(4),
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            {guestName || "Tamu Undangan"}
          </p>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: c(7),
              marginTop: c(10),
              height: c(40),
              padding: `0 ${c(22)}`,
              borderRadius: 999,
              background: "var(--inv-accent)",
              color: "#fbf3e2",
              fontFamily: F.sans,
              fontWeight: 500,
              fontSize: c(13),
              boxShadow: `0 ${c(4)} ${c(10)} rgb(0 0 0 / 0.25)`,
            }}
          >
            <IconMail style={{ width: c(15), height: c(15) }} />
            Buka Undangan
          </span>
        </div>
      </div>
    </div>
  );
}

export function KayonJawiCover({ onOpen, startMusic }: CoverProps) {
  const done = useRef(false);
  const open = () => {
    if (done.current) return;
    done.current = true;
    startMusic();
    onOpen();
  };
  const door = (side: "l" | "r") => (
    <motion.div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: side === "l" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
        transformOrigin: side === "l" ? "0% 50%" : "100% 50%",
      }}
      exit={{
        rotateY: side === "l" ? 75 : -75,
        x: side === "l" ? "-18%" : "18%",
        opacity: 0,
        transition: {
          rotateY: { duration: 1.15, ease: EASE },
          x: { duration: 1.15, ease: EASE },
          opacity: { duration: 0.45, delay: 0.75, ease: "linear" },
        },
      }}
    >
      <Stage hidden={side === "r"} />
    </motion.div>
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
      className="pointer-events-auto"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        containerType: "size",
        perspective: 1400,
        ["--cu" as string]: `min(calc(100cqw / 430), calc(100cqh / ${STAGE_H}))`,
        cursor: "pointer",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      exit={{ opacity: 1, transition: { duration: 1.2 } }}
    >
      {door("l")}
      {door("r")}
    </motion.div>
  );
}
