"use client";

import Image from "next/image";

import { instagramUrl } from "@/lib/links";
import type { Person } from "@/schemas/wedding";

import { couple, displayFullName, parentNames, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { toAksara } from "../aksara";
import { Heading } from "../art/Heading";
import { CornerCarve, IconInstagram, KembarMayang } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Pasangan Pengantin (Kayon Jawi): kepala "SANG PINANGANTIN", lalu tiap
 * mempelai: foto di bingkai lengkung (garis emas sejajar + sudut ukiran di
 * kaki), label "CALON PENGANTIN PUTRI/PUTRA", nama panggilan dalam aksara
 * Jawa, nama panggilan huruf sambung besar, nama lengkap Playfair, urutan
 * anak & orang tua, tombol Instagram. Di antara keduanya "&" sambung diapit
 * belah ketupat. Kembar mayang menghias tepi kiri & kanan.
 * Animasi: foto naik + sudut ukiran muncul, teks naik berurutan.
 */
function Arch({ p }: { p: Person }) {
  if (!p.photo) return null;
  const W = 236;
  const H = 296;
  return (
    <div
      className="kj-arch"
      style={{ position: "relative", width: u(W + 20), height: u(H + 14), margin: "0 auto" }}
    >
      {/* garis emas lengkung di luar foto */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: `${u((W + 20) / 2)} ${u((W + 20) / 2)} 0 0`,
          border: "1px solid var(--inv-gold)",
          borderBottom: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: u(10),
          top: u(10),
          width: u(W),
          height: u(H),
          borderRadius: `${u(W / 2)} ${u(W / 2)} 0 0`,
          overflow: "hidden",
          border: `${u(4)} solid #fffaf0`,
          boxShadow: `0 ${u(12)} ${u(24)} rgb(80 40 20 / 0.25)`,
          background: "var(--inv-paper-2)",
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
      </div>
      <CornerCarve
        className="kj-pop"
        style={{
          position: "absolute",
          left: u(-8),
          bottom: u(-8),
          width: u(54),
          height: u(54),
          transform: "rotate(270deg)",
          ["--d" as string]: "0.45s",
        }}
      />
      <CornerCarve
        className="kj-pop"
        style={{
          position: "absolute",
          right: u(-8),
          bottom: u(-8),
          width: u(54),
          height: u(54),
          transform: "rotate(180deg)",
          ["--d" as string]: "0.45s",
        }}
      />
    </div>
  );
}

function Mempelai({ p, isBride }: { p: Person; isBride: boolean }) {
  const names = parentNames(p.father, p.mother);
  const nick = shortName(p);
  const jawa = toAksara(nick);
  const ig = instagramUrl(p.instagram);
  const muted = "var(--inv-text-muted)";
  return (
    <Anim>
      <Arch p={p} />
      <p
        className="kj-fade"
        style={{
          ...txt(F.sans, 10, 1, { ls: 3.6, color: "var(--inv-gold)", weight: 500 }),
          marginTop: u(28),
          ["--d" as string]: "0.35s",
        }}
      >
        {isBride ? "CALON PENGANTIN PUTRI" : "CALON PENGANTIN PUTRA"}
      </p>
      {jawa && (
        <p
          lang="jv"
          className="kj-fade"
          style={{
            ...txt(F.jawa, 15, 1.6, { color: "var(--inv-accent)" }),
            marginTop: u(10),
            ["--d" as string]: "0.45s",
          }}
        >
          {jawa}
        </p>
      )}
      <h3
        className="kj-rise"
        style={{
          ...txt(F.script, 66, 1, { color: "var(--inv-accent)", weight: 700 }),
          marginTop: u(jawa ? 2 : 12),
          padding: `0 ${u(20)}`,
          overflowWrap: "anywhere",
          ["--d" as string]: "0.5s",
        }}
      >
        {nick}
      </h3>
      <p
        className="kj-rise"
        style={{
          ...txt(F.serif, 18, 1.35, { weight: 600 }),
          marginTop: u(14),
          padding: `0 ${u(30)}`,
          ["--d" as string]: "0.65s",
        }}
      >
        {displayFullName(p)}
      </p>
      {(p.childOrder || names.length > 0) && (
        <div className="kj-rise" style={{ marginTop: u(12), ["--d" as string]: "0.8s" }}>
          {p.childOrder && (
            <p style={txt(F.sans, 12.5, 1.6, { color: muted, weight: 300 })}>{p.childOrder}</p>
          )}
          {names.length > 0 && (
            <>
              <p style={txt(F.sans, 12.5, 1.6, { color: muted, weight: 300 })}>
                {isBride ? "Putri dari pasangan" : "Putra dari pasangan"}
              </p>
              {names.map((n, i) => (
                <p key={n} style={txt(F.sans, 13, 1.6, { weight: 500 })}>
                  {i > 0 ? "& " : ""}
                  {n}
                </p>
              ))}
            </>
          )}
        </div>
      )}
      {ig && (
        <a
          href={ig}
          target="_blank"
          rel="noopener noreferrer"
          className="kj-rise"
          style={{
            display: "flex",
            alignItems: "center",
            gap: u(8),
            width: "fit-content",
            margin: `${u(18)} auto 0`,
            height: u(40),
            padding: `0 ${u(20)}`,
            borderRadius: 999,
            border: "1px solid var(--inv-gold)",
            background: "rgb(255 250 240 / 0.6)",
            ...txt(F.sans, 12.5, 1, { color: "var(--inv-accent)", weight: 500 }),
            textDecoration: "none",
            ["--d" as string]: "0.95s",
          }}
        >
          <IconInstagram style={{ width: u(15), height: u(15) }} />@{p.instagram}
        </a>
      )}
    </Anim>
  );
}

export function KayonJawiCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  const mayang = (side: "l" | "r", top: number) => (
    <KembarMayang
      style={{
        position: "absolute",
        [side === "l" ? "left" : "right"]: u(-10),
        top: u(top),
        width: u(44),
        height: u(190),
        opacity: 0.95,
        pointerEvents: "none",
      }}
    />
  );
  return (
    <Section
      id="profil"
      bg={paperBg("var(--inv-paper-2)")}
      style={{ padding: `${u(110)} 0 ${u(110)}`, overflow: "clip" }}
    >
      {mayang("l", 180)}
      {mayang("r", 920)}
      <Anim>
        <Heading label="Sang Pinangantin" title="Pasangan Pengantin" />
      </Anim>
      <div style={{ marginTop: u(56) }}>
        <Mempelai p={a} isBride={a === d.bride} />
      </div>
      <Anim>
        <p
          aria-hidden
          className="kj-pop"
          style={{
            ...txt(F.script, 64, 1.1, { color: "var(--inv-gold)", weight: 700 }),
            margin: `${u(40)} 0 ${u(30)}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: u(18),
          }}
        >
          <span style={{ fontSize: u(12) }}>◆</span>&amp;<span style={{ fontSize: u(12) }}>◆</span>
        </p>
      </Anim>
      <Mempelai p={b} isBride={b === d.bride} />
    </Section>
  );
}
