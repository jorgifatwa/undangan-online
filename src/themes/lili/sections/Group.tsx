"use client";

import Image from "next/image";

import { isGroupEvent, storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { whatsappLink } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { FloralColumn, smoke } from "../art/FloralColumn";
import { LACE_H, LACE_HOLE, LACE_W, LaceFrame } from "../art/LaceFrame";
import { paperBg } from "../art/textures";
import { F, Section, box, txt, u } from "../canvas";
import { SALAM_H } from "./Salam";

/**
 * Versi acara kelompok (reuni & komunitas) Lili:
 *  - LiliHost (section `profil`): lanjutan blok sage salam — "Penyelenggara",
 *    foto di bingkai renda (bila ada), nama kelompok, tombol WhatsApp panitia.
 *  - LiliStory (section `cerita`): kertas krem seperti Save The Date dengan
 *    kolom bunga kiri, judul miring tebal + cerita.
 * Tanpa unsur pasangan (ampersand, angsa); ornamen bunga & renda tetap.
 */
const PHOTO_W = 190;
const CREAM = "var(--inv-cream)";

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: "1.15em", height: "1.15em" }}>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
      />
    </svg>
  );
}

export function LiliHost() {
  const { inv } = useInvitation();
  if (isCouple(inv)) return null;
  const c = inv.data.celebrant;
  const organizers = isGroupEvent(inv.eventType) ? inv.data.organizers : [];
  const photo = c.photo;
  const k = PHOTO_W / LACE_W;
  const fl = 178 - PHOTO_W / 2;

  return (
    <Section
      id="profil"
      z={2}
      overflow="hidden"
      bg={{
        background: `${smoke([
          { x: 14, y: 70, w: 48, h: 24, a: 0.26 },
          { x: 70, y: 40, w: 30, h: 20, a: 0.14 },
        ])}, var(--inv-sage)`,
      }}
    >
      <FloralColumn from={SALAM_H} height={1400} />
      <div
        style={{
          position: "relative",
          width: u(330),
          marginLeft: u(13),
          padding: `${u(18)} 0 ${u(64)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <p
          data-a
          style={{
            ...txt(F.serif, 21, 1.3, { italic: true, color: "var(--inv-pink-text)" }),
            ["--d" as string]: "0.1s",
          }}
        >
          Penyelenggara
        </p>
        {photo && (
          <div
            data-a="paste"
            style={{
              position: "relative",
              width: "100%",
              height: u(LACE_H * k + 16),
              marginTop: u(12),
              ["--d" as string]: "0.2s",
              ["--tilt" as string]: "-5deg",
            }}
          >
            <div
              style={{
                ...box(
                  fl - 13 + LACE_HOLE.x * k,
                  LACE_HOLE.y * k,
                  LACE_HOLE.w * k,
                  LACE_HOLE.h * k,
                ),
                overflow: "hidden",
                borderRadius: u(4 * k),
                background: "linear-gradient(160deg, #c9d6de, #e9eef0)",
              }}
            >
              <Image
                src={photo.url}
                alt={photo.alt ?? c.name}
                fill
                sizes="(max-width: 440px) 32vw, 140px"
                style={{
                  objectFit: "cover",
                  objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 30}%`,
                }}
              />
            </div>
            <LaceFrame
              style={{
                ...box(fl - 13, 0, PHOTO_W, LACE_H * k),
                filter: "drop-shadow(0 1px 2px rgb(40 40 30 / 0.25))",
              }}
            />
          </div>
        )}
        <h3
          data-a="write"
          style={{
            ...txt(F.serif, 25, 1.35, { italic: true, color: "var(--inv-pink-text)" }),
            marginTop: u(photo ? 6 : 14),
            textWrap: "balance",
            ["--d" as string]: "0.5s",
          }}
        >
          {c.name}
        </h3>
        {organizers.length > 0 && (
          <div data-a style={{ marginTop: u(22), ["--d" as string]: "0.9s" }}>
            <p style={txt(F.serif, 13.4, 1.5, { color: CREAM })}>Info &amp; konfirmasi panitia:</p>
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
                    padding: `${u(6)} ${u(14)}`,
                    borderRadius: 999,
                    border: "1.5px solid rgb(242 236 220 / 0.75)",
                    pointerEvents: "auto",
                    textDecoration: "none",
                    ...txt(F.serif, 12.5, 1.2, { color: CREAM }),
                  }}
                >
                  <WaIcon /> {o.name}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

export function LiliStory() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;

  return (
    <Section id="cerita" bg={paperBg()} overflow="hidden">
      <FloralColumn from={0} height={1400} side="left" />
      <div
        style={{
          position: "relative",
          marginLeft: u(96),
          width: u(300),
          padding: `${u(36)} 0 ${u(48)}`,
        }}
      >
        <h2
          data-a="write"
          style={{
            ...txt(F.serif, 30, 1.25, { italic: true, weight: 700, color: "var(--inv-ink)" }),
            ["--d" as string]: "0.1s",
          }}
        >
          {story.title ?? storyTitle(inv.eventType)}
        </h2>
        <p
          data-a
          style={{
            ...txt(F.serif, 13.6, u(21), { weight: 600, color: "var(--inv-ink)" }),
            marginTop: u(14),
            whiteSpace: "pre-line",
            textWrap: "pretty",
            ["--d" as string]: "0.6s",
          }}
        >
          {story.text}
        </p>
      </div>
    </Section>
  );
}
