"use client";

import Image from "next/image";

import { instagramUrl } from "@/lib/links";
import type { Person } from "@/schemas/wedding";

import { couple, displayFullName, parentNames, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { toAksara } from "../aksara";
import { IMG } from "../art/img";
import { Deco, Diamond, IconInstagram } from "../art/Ornaments";
import { Anim, Batik, F, Heading, Section, txt, u, Words } from "../canvas";

/**
 * Pasangan Pengantin (Kayon Jawi, sama dengan referensi): kepala "Sang
 * Pinangantin", lalu tiap mempelai — foto lengkung bergaris emas dengan
 * ukiran sudut, label "Calon Pengantin Putri/Putra", nama panggilan beraksara
 * Jawa (otomatis), nama panggilan huruf sambung, nama lengkap, urutan anak &
 * orang tua, tombol Instagram. "&" huruf sambung emas diapit belah ketupat.
 * Kembar mayang di tepi kiri-atas & kanan-bawah (parallax pelan).
 */
function Mempelai({ p, isBride, from }: { p: Person; isBride: boolean; from: "l" | "r" }) {
  const names = parentNames(p.father, p.mother);
  const nick = shortName(p);
  const jawa = toAksara(nick);
  const ig = instagramUrl(p.instagram);
  return (
    <Anim style={{ position: "relative", textAlign: "center" }}>
      {p.photo && (
        <div className={from === "l" ? "kj-from-l" : "kj-from-r"}>
          <div style={{ position: "relative", width: u(232), margin: "0 auto" }}>
            <div
              style={{
                position: "relative",
                aspectRatio: "4 / 5",
                overflow: "hidden",
                borderRadius: "999px 999px 0 0",
                border: `${u(3)} solid var(--inv-paper)`,
                boxShadow: "0 24px 40px -18px rgb(61 26 29 / 0.6)",
                outline: "1px solid var(--inv-gold)",
                outlineOffset: u(6),
              }}
            >
              <Image
                src={p.photo.url}
                alt={p.photo.alt ?? p.fullName}
                fill
                sizes="(max-width: 440px) 56vw, 240px"
                style={{
                  objectFit: "cover",
                  objectPosition: `${p.photo.focusX ?? 50}% ${p.photo.focusY ?? 30}%`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(0deg, color-mix(in srgb, var(--inv-accent-2) 40%, transparent), transparent 50%)",
                }}
              />
            </div>
            <Deco
              src={IMG.ukiranCorner}
              sizes="56px"
              style={{
                position: "absolute",
                bottom: u(-12),
                left: u(-16),
                width: u(56),
                transform: "rotate(-90deg)",
              }}
            />
            <Deco
              src={IMG.ukiranCorner}
              sizes="56px"
              style={{
                position: "absolute",
                bottom: u(-12),
                right: u(-16),
                width: u(56),
                transform: "rotate(180deg)",
              }}
            />
          </div>
        </div>
      )}
      <p
        className="kj-up"
        style={{
          ...txt(F.sans, 10, 1, { color: "var(--inv-gold)" }),
          letterSpacing: "0.45em",
          textTransform: "uppercase",
          marginTop: u(32),
          ["--d" as string]: "0.15s",
        }}
      >
        {isBride ? "Calon Pengantin Putri" : "Calon Pengantin Putra"}
      </p>
      {jawa && (
        <span
          lang="jv"
          className="kj-zoom"
          style={{
            display: "block",
            ...txt(F.jawa, 20, 1.6, { color: "var(--inv-accent)" }),
            marginTop: u(8),
            ["--d" as string]: "0.25s",
          }}
        >
          {jawa}
        </span>
      )}
      <h3
        aria-label={nick}
        style={{
          ...txt(F.script, 60, 1, { color: "var(--inv-accent)" }),
          marginTop: u(4),
          overflowWrap: "anywhere",
        }}
      >
        <Words text={nick} d={0.35} />
      </h3>
      <div className="kj-up" style={{ ["--d" as string]: "0.45s" }}>
        <p style={{ ...txt(F.serif, 18, 1.4, { weight: 600 }), marginTop: u(8) }}>
          {displayFullName(p)}
        </p>
        {(p.childOrder || names.length > 0) && (
          <p
            style={{ ...txt(F.sans, 12.5, 1.625, { color: "var(--inv-ink-2)" }), marginTop: u(8) }}
          >
            {p.childOrder && (
              <>
                {p.childOrder}
                <br />
              </>
            )}
            {names.length > 0 && (
              <>
                {isBride ? "Putri dari pasangan" : "Putra dari pasangan"}
                <br />
                {names.map((n, i) => (
                  <span key={n}>
                    {i > 0 && (
                      <>
                        <br />
                        &amp;{" "}
                      </>
                    )}
                    <span style={{ fontWeight: 500, color: "var(--inv-ink)" }}>{n}</span>
                  </span>
                ))}
              </>
            )}
          </p>
        )}
        {ig && (
          <a
            href={ig}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: u(6),
              marginTop: u(12),
              minHeight: u(40),
              padding: `0 ${u(16)}`,
              borderRadius: 9999,
              border: "1px solid rgb(184 145 47 / 0.5)",
              ...txt(F.sans, 12, 1, { color: "var(--inv-accent)" }),
              textDecoration: "none",
            }}
          >
            <IconInstagram style={{ width: u(14), height: u(14) }} />@{p.instagram}
          </a>
        )}
      </div>
    </Anim>
  );
}

export function KayonJawiCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  return (
    <Section
      id="profil"
      bg="var(--inv-paper-2)"
      style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}
    >
      <Batik size={180} opacity={0.04} />
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: u(-12),
          top: u(160),
          width: u(48),
          opacity: 0.6,
          pointerEvents: "none",
          ["--par" as string]: "60px",
        }}
      >
        <Deco src={IMG.mayang} sizes="64px" className="kj-sway" style={{ width: "100%" }} />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          right: u(-12),
          bottom: u(192),
          width: u(48),
          opacity: 0.6,
          pointerEvents: "none",
          ["--par" as string]: "75px",
        }}
      >
        <Deco src={IMG.mayang} sizes="64px" className="kj-sway-slow" style={{ width: "100%" }} />
      </div>
      <Anim style={{ position: "relative" }}>
        <Heading label="Sang Pinangantin" title="Pasangan Pengantin" />
      </Anim>
      <div style={{ position: "relative", marginTop: u(56), display: "grid", gap: u(48) }}>
        <Mempelai p={a} isBride={a === d.bride} from="l" />
        <Anim>
          <div
            className="kj-zoom"
            aria-hidden
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(12) }}
          >
            <Diamond size={8} />
            <p style={txt(F.script, 72, 1, { color: "var(--inv-gold)" })}>&amp;</p>
            <Diamond size={8} />
          </div>
        </Anim>
        <Mempelai p={b} isBride={b === d.bride} from="r" />
      </div>
    </Section>
  );
}
