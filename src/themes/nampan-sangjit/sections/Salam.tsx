"use client";

import { useEffect, useState } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { Divider, Emblem } from "../art/Ornaments";
import { Reveal, Section, T, useNampanList } from "../canvas";
import { BarongsaiScene, FINAL, Rod } from "./Scene";

/**
 * Salam (Nampan 1 · Sapaan), sama dengan referensi: bagian atasnya adalah
 * keadaan akhir cover (barongsai bangun, gulungan terbentang, ajakan "Lanjut
 * buka nampan"), lalu gulungan merah itu berlanjut membawa sapaan dua keluarga
 * dan berakhir pada batang penggulung, di atas nampan pernis.
 */
function Cue() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 450);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div
      aria-hidden
      style={{
        pointerEvents: "none",
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 16,
        zIndex: 20,
        textAlign: "center",
        opacity: on ? 1 : 0,
        transition: "opacity 0.6s ease-out",
      }}
    >
      <span
        className="ns-cue ns-font-body"
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          fontSize: 12.5,
          fontWeight: 700,
          color: "#f7e2b0",
        }}
      >
        Lanjut buka nampan
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  );
}

export function NampanSangjitSalam() {
  const { inv } = useInvitation();
  const list = useNampanList();
  const fallback = useThemeCopy("opening");
  const n = list.findIndex((x) => x.id === "salam") + 1 || 1;
  const opening = inv.data.greeting?.openingText ?? fallback;
  const pair = isCouple(inv);
  const quote =
    inv.data.quote?.translation ??
    (pair
      ? "Hari ini, keluarga dan sahabat berkumpul untuk menyaksikan kami memulai hidup bersama."
      : "Hari ini, sahabat lama kembali berkumpul untuk merajut kenangan bersama.");
  return (
    <Section
      id="salam"
      style={{
        zIndex: 1,
        ["--vh" as string]: "1svh",
        ["--hw" as string]: "min(100cqw, 480px, 62svh)",
        ["--sw" as string]: "calc(var(--hw) * 0.84)",
      }}
    >
      {/* keadaan akhir cover */}
      <div style={{ position: "relative", minHeight: "100svh" }}>
        <BarongsaiScene p={FINAL} />
        <Cue />
      </div>

      {/* Nampan 1 · Sapaan: lanjutan gulungan di atas nampan pernis */}
      <div data-ns-sapaan style={{ position: "relative", padding: "0 12px" }}>
        <div
          className="ns-rim"
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: 0,
            top: 64,
            borderRadius: 30,
            padding: 15,
            boxShadow: "0 34px 50px -18px rgb(0 0 0 / 0.9), 0 0 0 1.5px var(--ns-gold)",
          }}
        >
          <div
            className="ns-tone-pernis ns-floor"
            style={{ height: "100%", borderRadius: 18, boxShadow: "0 0 0 1.5px var(--ns-gold)" }}
          />
        </div>
        <div
          style={{
            position: "relative",
            margin: "0 auto",
            width: "var(--sw)",
            maxWidth: "100%",
            paddingBottom: 92,
          }}
        >
          <div className="ns-scroll-paper">
            <Reveal style={{ padding: "48px 28px 56px", textAlign: "center", color: "#fff4e6" }}>
              <div className="ns-fade">
                <p style={{ ...T.eyebrow, color: "#f3d9a0" }}>Selamat datang</p>
                <h2
                  className="ns-font-head"
                  style={{
                    marginTop: 8,
                    fontSize: "1.8rem",
                    fontWeight: 400,
                    lineHeight: 1.15,
                    color: "#fff4e6",
                  }}
                >
                  {pair ? "Salam dari dua keluarga" : "Salam dari panitia"}
                </h2>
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
              </div>
              <p
                className="ns-up ns-font-body"
                style={{
                  marginTop: 16,
                  whiteSpace: "pre-line",
                  fontSize: 15.5,
                  lineHeight: 1.625,
                  color: "#fdeedd",
                  ["--d" as string]: "0.15s",
                }}
              >
                {opening}
              </p>
              <blockquote
                className="ns-up ns-font-name"
                style={{
                  maxWidth: 310,
                  margin: "28px auto 0",
                  fontSize: "1.32rem",
                  fontStyle: "italic",
                  lineHeight: 1.4,
                  color: "#f7e2b0",
                  ["--d" as string]: "0.2s",
                }}
              >
                {quote}
              </blockquote>
              {inv.data.quote?.translation && inv.data.quote.source && (
                <p
                  className="ns-up"
                  style={{
                    marginTop: 10,
                    fontSize: "0.72rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#ecd09a",
                    ["--d" as string]: "0.25s",
                  }}
                >
                  {inv.data.quote.source}
                </p>
              )}
              <Emblem
                pair={pair}
                color="#ecd09a"
                style={{ display: "block", width: 56, margin: "32px auto 0" }}
              />
            </Reveal>
          </div>
          <Rod
            h={20}
            cap={26}
            tassel={{ top: 18, h: 58, w: 16, x: 2 }}
            style={{ position: "relative", margin: "0 -4%" }}
          />
          <p
            className="ns-font-body"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 34,
              textAlign: "center",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.06em",
              color: "#f3d9a0",
            }}
          >
            Nampan {n} · Sapaan
          </p>
        </div>
      </div>
    </Section>
  );
}
