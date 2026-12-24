"use client";

import Image from "next/image";

import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { HERO_FRAME } from "../art/hero-frame";
import { HeroFrame } from "../art/HeroFrame";
import { paperBg } from "../art/textures";
import closingBed from "../art/closing-bed.webp";
import { F, Section, box, txt, u, useFit } from "../canvas";

/**
 * Penutup (kanvas 430, kertas krem + sapuan cat air pink): bingkai oval
 * dengan foto penutup, lili cat air + mutiara, kupu-kupu, kalimat penutup
 * miring, "Wassalamualaikum Wr. Wb" (gaya islami), nama skrip, lalu hamparan
 * bunga (lili krem & pink, anggrek hijau, alstroemeria) selebar layar.
 */
const FRAME = { l: 75, t: -8 };
const FRAME_W = 278;
const FRAME_H = Math.round(FRAME_W * HERO_FRAME.ratio);

/**
 * Hamparan bunga bawah: gambar milik pemilik yang sudah penuh selebar layar,
 * ditampilkan apa adanya (lebar 430 kanvas ≤ lebar sumber → tidak pecah).
 */
function FloralBed() {
  return (
    <div
      aria-hidden
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${closingBed.width} / ${closingBed.height}`,
        pointerEvents: "none",
      }}
    >
      <Image src={closingBed} alt="" fill sizes="(max-width: 440px) 100vw, 440px" />
    </div>
  );
}

export function LiliClosing() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("closing");
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const { title } = useInvitationTitle();
  const names = d ? `${a ? shortName(a) : ""}|${b ? shortName(b) : ""}` : title;
  const namesRef = useFit<HTMLParagraphElement>(names);
  const islami = inv.data.greeting?.style === "islami";
  const photo = d
    ? (d.photos.closing ?? d.photos.cover)
    : !isCouple(inv)
      ? (inv.data.closingPhoto ?? inv.data.celebrant.photo)
      : undefined;

  return (
    <Section
      id="penutup"
      bg={{
        ...paperBg(),
        backgroundImage: `radial-gradient(ellipse 34% 20% at 82% 40%, rgb(240 170 196 / 0.35), transparent 70%), radial-gradient(ellipse 30% 12% at 10% 6%, rgb(240 170 196 / 0.22), transparent 70%), ${paperBg().backgroundImage}`,
        backgroundSize: `auto, auto, ${paperBg().backgroundSize}`,
        backgroundBlendMode: `normal, normal, ${paperBg().backgroundBlendMode}`,
      }}
      overflow="hidden"
    >
      <div style={{ position: "relative", height: u(FRAME.t + FRAME_H + 4) }}>
        <div
          data-a="blur"
          style={{ ...box(0, 0, 430, FRAME.t + FRAME_H), ["--d" as string]: "0.1s" }}
        >
          <HeroFrame l={FRAME.l} t={FRAME.t} w={FRAME_W} photo={photo} alt="Foto penutup" />
        </div>
      </div>

      <div style={{ position: "relative", padding: `${u(14)} ${u(34)} 0` }}>
        <p
          data-a
          style={{
            ...txt(F.serif, 12.2, u(15.5), { italic: true, color: "var(--inv-ink)" }),
            ["--d" as string]: "0.2s",
          }}
        >
          {inv.data.greeting?.closingText ?? fallback}
        </p>
        {islami && (
          <p
            data-a
            style={{
              ...txt(F.serif, 19, 1.3, { color: "var(--inv-ink)" }),
              marginTop: u(16),
              ["--d" as string]: "0.3s",
            }}
          >
            Wassalamualaikum Wr. Wb
          </p>
        )}
        {!d && (
          <p
            data-a
            style={{
              ...txt(F.serif, 13, 1.4, { italic: true, color: "var(--inv-ink)" }),
              marginTop: u(16),
              ["--d" as string]: "0.35s",
            }}
          >
            Salam hangat, panitia
          </p>
        )}
        <p
          ref={namesRef}
          data-a="write"
          style={{
            ...txt(F.script, 46, 1.4, { color: "var(--inv-sage-dark)" }),
            fontSize: `calc(${u(46)} * var(--fit, 1))`,
            whiteSpace: "nowrap",
            marginTop: u(10),
            ["--d" as string]: "0.4s",
          }}
        >
          {d ? (
            <>
              {a ? shortName(a) : ""}{" "}
              <span style={{ fontFamily: F.amp, fontSize: "0.9em" }}>&amp;</span>{" "}
              {b ? shortName(b) : ""}
            </>
          ) : (
            title
          )}
        </p>
      </div>
      <div data-a="grow" style={{ marginTop: u(8), ["--d" as string]: "0.9s" }}>
        <FloralBed />
      </div>
    </Section>
  );
}
