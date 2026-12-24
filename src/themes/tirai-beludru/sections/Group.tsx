"use client";

import Image from "next/image";

import { isGroupEvent, storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { whatsappLink } from "../../_shared/hooks";
import { Reveal } from "../../_shared/motion/Reveal";
import { Basmalah, CapsuleFrame, MonogramFill, initials } from "../../_shared/ornaments";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { SuedeTexture, VelvetTexture } from "../../_shared/textures";
import { Art } from "../art";
import { F, Placed, canvasSectionStyle, u } from "../canvas";
import { AccentBouquet, HangingBouquet } from "../scene";

/**
 * Versi acara kelompok (reuni & komunitas) Tirai Beludru — tinggi mengikuti
 * isi (bukan kanvas tetap) karena jumlah kontak panitia bervariasi:
 *  - TiraiHost (section `profil`): beludru marun seperti section mempelai —
 *    basmalah (islami), kalimat pembuka, "Penyelenggara", foto di bingkai
 *    kapsul emas (atau monogram), nama kelompok, tombol WhatsApp panitia.
 *  - TiraiStory (section `cerita`): suede hijau seperti hitung mundur, judul
 *    skrip + cerita.
 * Ornamen pengantin (ampersand, dua potret) tidak dipakai.
 */
const PHOTO_CLIP = `inset(2.425% 11.126% 2.355% 11.045% round ${u(59.71)})`;
const CREAM = "var(--inv-cream)";

const body = (size: number, lh: number): React.CSSProperties => ({
  fontFamily: F.body,
  fontSize: u(size),
  lineHeight: u(lh),
  color: CREAM,
  textAlign: "center",
  margin: 0,
});
const script = (size: number): React.CSSProperties => ({
  fontFamily: F.script,
  fontSize: u(size),
  lineHeight: 1.25,
  color: CREAM,
  textAlign: "center",
  margin: 0,
  textWrap: "balance",
});

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: u(12), height: u(12) }}>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
      />
    </svg>
  );
}

export function TiraiHost() {
  const { inv } = useInvitation();
  const greeting = useThemeCopy("opening");
  if (isCouple(inv)) return null;
  const c = inv.data.celebrant;
  const organizers = isGroupEvent(inv.eventType) ? inv.data.organizers : [];
  const islami = inv.data.greeting?.style === "islami";
  const opening = inv.data.greeting?.openingText ?? greeting;

  return (
    <SectionShell
      id="profil"
      className="tb-canvas"
      style={{ ...canvasSectionStyle(null, "#3a050f"), zIndex: 10 }}
    >
      <Placed img={[-137.4, -29.02, 714.78, 1270.73]} clip={[0, 0, 440, 1400]}>
        <Art
          slot="velvet-bg"
          w={715}
          filter="var(--inv-filter-velvet)"
          fallback={<VelvetTexture slot={false} />}
        />
      </Placed>
      <Placed img={[-36, -30, 163.25, 204.08]} flipX reveal="sway" parallax="hanging">
        <HangingBouquet w={163} />
      </Placed>

      <div
        style={{
          position: "relative",
          padding: `${u(islami ? 60 : 84)} ${u(58)} ${u(150)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {islami && (
          <Reveal variant="blur" style={{ width: u(176), height: u(38.72), position: "relative" }}>
            <Art
              slot="basmalah"
              w={176}
              fit="contain"
              fallback={
                <Basmalah
                  slot={false}
                  style={{ color: CREAM, fontSize: u(26), textAlign: "center", margin: 0 }}
                />
              }
            />
          </Reveal>
        )}
        <Reveal variant="fade" style={{ marginTop: u(islami ? 40 : 0) }}>
          <p style={{ ...body(13.648, 17), whiteSpace: "pre-line" }}>{opening}</p>
        </Reveal>

        <Reveal variant="blur" style={{ marginTop: u(40) }}>
          <p style={script(40)}>Penyelenggara</p>
        </Reveal>

        <Reveal
          variant="rise"
          style={{
            position: "relative",
            width: u(153.5),
            height: u(183.05),
            marginTop: u(14),
          }}
        >
          <Placed
            img={[0, 0, 153.45, 183.05]}
            clipPath={PHOTO_CLIP}
            style={{ background: "#2e050c" }}
          >
            {c.photo ? (
              <Image
                src={c.photo.url}
                alt={c.photo.alt ?? c.name}
                fill
                sizes="(max-width: 440px) 35vw, 154px"
                style={{
                  objectFit: "cover",
                  objectPosition: `${c.photo.focusX ?? 50}% ${c.photo.focusY ?? 30}%`,
                }}
              />
            ) : (
              <MonogramFill
                text={initials(c.nickname ?? c.name)}
                background="radial-gradient(circle at 50% 40%, var(--inv-velvet-light, #8f2638) 0%, var(--inv-velvet-dark, #2e050c) 80%)"
                color={CREAM}
                fontFamily={F.script}
                scale={1.6}
              />
            )}
          </Placed>
          <Placed img={[0, 0, 153.53, 183.05]}>
            <Art
              slot="capsule-frame"
              w={154}
              fallback={<CapsuleFrame slot={false} className="absolute inset-0 h-full w-full" />}
            />
          </Placed>
        </Reveal>

        <Reveal variant="rise" style={{ marginTop: u(16) }}>
          <h3 style={{ ...script(34), fontWeight: 400 }}>{c.name}</h3>
        </Reveal>

        {organizers.length > 0 && (
          <Reveal variant="fade" style={{ marginTop: u(22) }}>
            <p style={body(13.74, 18)}>Info &amp; konfirmasi panitia:</p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: u(8),
                marginTop: u(10),
              }}
            >
              {organizers.map((o) => (
                <a
                  key={o.phone}
                  href={whatsappLink(o.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: u(6),
                    minHeight: 40,
                    padding: `${u(4)} ${u(14)}`,
                    border: `${u(1)} solid rgb(250 243 237 / 0.55)`,
                    borderRadius: 999,
                    color: CREAM,
                    fontFamily: F.body,
                    fontSize: u(12),
                    textDecoration: "none",
                  }}
                >
                  <WaIcon /> {o.name}
                </a>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {/* buket lantai kiri bawah, seperti section mempelai */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: u(184),
          pointerEvents: "none",
        }}
      >
        <Placed
          img={[-149.38, -123.82, 277.59, 346.98]}
          clip={[0, 0, 128.22, 184]}
          reveal="rise"
          parallax="floor"
        >
          <AccentBouquet w={278} />
        </Placed>
      </div>
    </SectionShell>
  );
}

export function TiraiStory() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;

  return (
    <SectionShell
      id="cerita"
      className="tb-canvas"
      style={{ ...canvasSectionStyle(null, "#2c3e28") }}
    >
      <div style={{ position: "absolute", inset: 0 }}>
        <SuedeTexture slot={false} />
      </div>
      <div style={{ position: "relative", padding: `${u(56)} ${u(46)} ${u(64)}` }}>
        <Reveal variant="blur">
          <h2 style={{ ...script(40), fontWeight: 400 }}>
            {story.title ?? storyTitle(inv.eventType)}
          </h2>
        </Reveal>
        <Reveal variant="fade" style={{ marginTop: u(18) }}>
          <p style={{ ...body(14, 21), whiteSpace: "pre-line" }}>{story.text}</p>
        </Reveal>
      </div>
    </SectionShell>
  );
}
