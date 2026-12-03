"use client";

import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { useState } from "react";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { Lightbox } from "../../_shared/sections";
import { firstEvent } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { Photo } from "@/schemas/common";
import { BevelFrame, paperCard } from "../art/Ornaments";
import { F, Section, txt, u } from "../canvas";

/**
 * Dress code, galeri (polaroid dalam amplop + slider berbingkai pigura),
 * love story & live streaming — latar hijau botol seperti desain.
 */
const GREEN = "var(--inv-bottle)";

export function SuratMarunDressCode() {
  const { inv } = useInvitation();
  const dc = inv.data.dressCode;
  if (!dc || (!dc.text && dc.colors.length === 0)) return null;
  return (
    <Section
      id="dressCode"
      bg={GREEN}
      style={{ padding: `${u(30)} ${u(34)} ${u(56)}`, textAlign: "center" }}
    >
      <h2 data-a style={txt(F.serif, 20, 1.2, { italic: true, color: "#ece6d6" })}>
        Dress Code
      </h2>
      {dc.text && (
        <p
          data-a
          style={{
            ...txt(F.sans, 10, 1.65, { color: "#ece6d6" }),
            marginTop: u(14),
            whiteSpace: "pre-line",
            ["--d" as string]: "0.1s",
          }}
        >
          {dc.text}
        </p>
      )}
      {dc.colors.length > 0 && (
        <div
          data-a
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: u(10),
            margin: `${u(26)} auto 0`,
            maxWidth: u(240),
            ["--d" as string]: "0.2s",
          }}
        >
          {dc.colors.map((c) => (
            <span
              key={c}
              title={c}
              style={{
                width: u(38),
                height: u(38),
                borderRadius: "50%",
                background: c,
                boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.15)",
              }}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

/** Kutipan kolase (referensi): Adh-Dhariyat 49, bahasa Inggris seperti tema. */
const PAIRS_QUOTE =
  "“And of everything We have created pairs, that you may remember (the Grace of Allah).”";

function Pic({
  p,
  style,
  sizes,
  onClick,
}: {
  p: Photo;
  style: React.CSSProperties;
  sizes: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#1d2a1f",
        cursor: onClick ? "zoom-in" : undefined,
        pointerEvents: onClick ? "auto" : undefined,
        ...style,
      }}
    >
      <Image
        src={p.url}
        alt={p.alt ?? ""}
        fill
        sizes={sizes}
        style={{ objectFit: "cover", objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 40}%` }}
      />
    </div>
  );
}

/** Foto miring dalam amplop putih tembus pandang + nama skrip + tagar. */
function PhotoEnvelope({ photo, a, b }: { photo: Photo; a: string; b: string }) {
  return (
    <div
      data-a
      style={{ position: "relative", width: u(323), height: u(400), margin: `${u(60)} auto 0` }}
    >
      {/* tutup belakang (terbuka) */}
      <svg
        viewBox="0 0 323 290"
        style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: u(290) }}
        aria-hidden
      >
        <path d="M0 60 C10 34 26 22 50 10 H273 C297 22 313 34 323 60 V290 H0Z" fill="#e4e2dd" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: u(44),
          top: 0,
          width: u(235),
          height: u(290),
          background: "#f2f1ec",
          padding: u(11),
          boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.3)`,
          transform: "rotate(-2.6deg)",
        }}
      >
        <Pic p={photo} style={{ width: "100%", height: "100%" }} sizes="260px" />
      </div>
      {/* kantong depan tembus pandang dengan lekuk di tengah */}
      <svg
        viewBox="0 0 323 237"
        style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: u(237) }}
        aria-hidden
      >
        <path
          d="M0 0 L140 98 C152 84 171 84 183 98 L323 0 V237 H0Z"
          fill="rgb(238 236 232 / 0.9)"
        />
        <path
          d="M0 0 L140 98 C152 84 171 84 183 98 L323 0"
          fill="none"
          stroke="rgb(0 0 0 / 0.06)"
          strokeWidth={1.5}
        />
        <path d="M0 237 L161 120 L323 237" fill="none" stroke="rgb(0 0 0 / 0.05)" />
      </svg>
      <p
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: u(64),
          ...txt(F.script, 27, 1, { color: "#5a1e22" }),
        }}
      >
        {a} &amp; {b}
      </p>
      <p
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: u(30),
          ...txt(F.sans, 10.5, 1, { color: "#3a2a2a", weight: 700, italic: true }),
        }}
      >
        #{a}And{b}
      </p>
    </div>
  );
}

export function SuratMarunGallery() {
  const { inv } = useInvitation();
  const [active, setActive] = useState<number | null>(null);
  const [i, setI] = useState(0);
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const photos = d.gallery;
  const [a, b] = couple(d);
  const an = shortName(a);
  const bn = shortName(b);
  const fallback = d.photos.strip[2] ?? d.photos.cover;
  const envelopePhoto = d.photos.strip[2] ?? d.photos.cover;
  if (photos.length === 0 && !envelopePhoto) return null;
  const n = photos.length;
  const pick = (k: number) => photos[k % Math.max(n, 1)] ?? fallback;
  const go = (k: number) => setI((v) => (v + k + n) % n);
  const ev = firstEvent(d.events);
  const [yy, mm, dd] = ev.date.split("-");
  const open = (k: number) => n > 0 && setActive(k % n);
  // kolase 3 foto, 4 foto kecil (pilih slide), 2 foto besar di bawah bingkai
  const collage = n >= 3 ? [pick(0), pick(1), pick(2)] : null;
  const thumbs = n >= 4 ? photos.slice(0, 4) : [];
  const big = n >= 6 ? [photos[n - 2], photos[n - 1]] : [];

  return (
    <Section id="galeri" bg={GREEN} style={{ paddingBottom: u(56) }}>
      {envelopePhoto && <PhotoEnvelope photo={envelopePhoto} a={an} b={bn} />}

      {collage && (
        <div style={{ position: "relative", height: u(560), marginTop: u(70) }}>
          <p
            data-a
            style={{
              position: "absolute",
              left: u(27),
              top: u(30),
              width: u(88),
              ...txt(F.sans, 10.5, 1.5, { color: "#f4f0e6", align: "justify" }),
            }}
          >
            {PAIRS_QUOTE}
          </p>
          <p
            data-a
            style={{
              position: "absolute",
              left: u(30),
              top: u(176),
              ...txt(F.sans, 10.5, 1.2, {
                color: "#f4f0e6",
                weight: 700,
                italic: true,
                align: "left",
              }),
            }}
          >
            Adh-Dhariyat - 49
          </p>
          <div data-a style={{ ["--d" as string]: "0.1s" }}>
            <Pic
              p={collage[0]}
              onClick={() => open(0)}
              style={{ position: "absolute", left: u(150), top: 0, width: u(274), height: u(182) }}
              sizes="(max-width: 440px) 64vw, 280px"
            />
          </div>
          <div data-a style={{ ["--d" as string]: "0.2s" }}>
            <Pic
              p={collage[1]}
              onClick={() => open(1)}
              style={{
                position: "absolute",
                left: u(6),
                top: u(277),
                width: u(157),
                height: u(232),
              }}
              sizes="(max-width: 440px) 37vw, 170px"
            />
          </div>
          <p
            data-a
            style={{
              position: "absolute",
              left: u(196),
              top: u(237),
              height: u(230),
              writingMode: "vertical-rl",
              display: "flex",
              justifyContent: "space-between",
              ...txt(F.sans, 7, 1, { color: "#f4f0e6", weight: 700, ls: 1.4 }),
              textTransform: "uppercase",
            }}
          >
            <span>{an}</span>
            <span>&amp;</span>
            <span>{bn}</span>
            <span>
              {dd}.{mm}.{yy.slice(2)}
            </span>
          </p>
          <div data-a style={{ ["--d" as string]: "0.3s" }}>
            <Pic
              p={collage[2]}
              onClick={() => open(2)}
              style={{
                position: "absolute",
                left: u(249),
                top: u(237),
                width: u(175),
                height: u(272),
              }}
              sizes="(max-width: 440px) 41vw, 180px"
            />
          </div>
        </div>
      )}

      {thumbs.length > 0 && (
        <div
          data-a
          style={{
            display: "grid",
            gridTemplateColumns: `${u(138)} ${u(138)}`,
            justifyContent: "center",
            gap: `${u(20)} ${u(32)}`,
            marginTop: u(collage ? 10 : 50),
          }}
        >
          {thumbs.map((p, k) => (
            <button
              key={p.url}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Tampilkan foto ${k + 1}`}
              style={{
                position: "relative",
                height: u(92),
                borderRadius: u(8),
                overflow: "hidden",
                outline: i === k ? "1.5px solid rgb(244 240 230 / 0.8)" : undefined,
                outlineOffset: u(2),
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              <Image src={p.url} alt="" fill sizes="150px" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}

      {n > 0 && (
        <div
          data-a
          style={{
            width: u(416),
            margin: `${u(thumbs.length ? 100 : 60)} auto 0`,
            ["--d" as string]: "0.15s",
          }}
        >
          <div style={{ padding: u(5), border: "1.5px solid #5d7860" }}>
            <BevelFrame>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label="Perbesar foto"
                style={{
                  position: "relative",
                  display: "block",
                  width: "100%",
                  aspectRatio: "336 / 420",
                  overflow: "hidden",
                  background: "#1d2a1f",
                  cursor: "zoom-in",
                  pointerEvents: "auto",
                }}
              >
                {/* latar buram dari foto yang sama, foto utuh di tengah */}
                <Image
                  key={`bg-${photos[i].url}`}
                  src={photos[i].url}
                  alt=""
                  fill
                  sizes="200px"
                  style={{ objectFit: "cover", filter: "blur(12px)", transform: "scale(1.15)" }}
                />
                <Image
                  key={photos[i].url}
                  src={photos[i].url}
                  alt={photos[i].alt ?? ""}
                  fill
                  sizes="(max-width: 440px) 80vw, 340px"
                  style={{ objectFit: "contain" }}
                />
              </button>
              {n > 1 &&
                ([-1, 1] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => go(k)}
                    aria-label={k < 0 ? "Foto sebelumnya" : "Foto berikutnya"}
                    style={{
                      position: "absolute",
                      top: "50%",
                      [k < 0 ? "left" : "right"]: u(18),
                      transform: "translateY(-50%)",
                      width: u(30),
                      height: u(30),
                      color: "#fff",
                      fontSize: u(22),
                      textShadow: "0 1px 3px rgb(0 0 0 / 0.6)",
                      pointerEvents: "auto",
                      cursor: "pointer",
                    }}
                  >
                    {k < 0 ? "❮" : "❯"}
                  </button>
                ))}
            </BevelFrame>
          </div>
          <p
            style={{ ...txt(F.sans, 9, 1, { color: "rgb(236 230 214 / 0.7)" }), marginTop: u(12) }}
          >
            {i + 1} / {n}
          </p>
        </div>
      )}

      {big.map((p, k) => (
        <div key={p.url} data-a style={{ ["--d" as string]: `${k * 0.1}s` }}>
          <Pic
            p={p}
            onClick={() => open(n - 2 + k)}
            style={{
              width: u(418),
              height: u(278),
              margin: `${u(k ? 6 : 40)} auto 0`,
              borderRadius: u(14),
            }}
            sizes="(max-width: 440px) 98vw, 430px"
          />
        </div>
      ))}

      <AnimatePresence>
        {active !== null && (
          <Lightbox
            photos={photos}
            index={active}
            onChange={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </Section>
  );
}

export function SuratMarunLoveStory() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const items = inv.data.loveStory;
  if (items.length === 0) return null;
  return (
    <Section id="loveStory" bg={GREEN} style={{ padding: `${u(20)} ${u(36)} ${u(56)}` }}>
      <h2 data-a style={txt(F.serif, 30, 1.2, { color: "#ece6d6" })}>
        Our Story
      </h2>
      {items.map((it, k) => (
        <div
          key={`${it.title}-${k}`}
          data-a
          style={{
            ...paperCard(),
            marginTop: u(k ? 16 : 22),
            padding: `${u(18)} ${u(20)}`,
            ["--d" as string]: `${0.1 + k * 0.1}s`,
          }}
        >
          {it.date && (
            <p style={txt(F.sans, 8.5, 1.3, { color: "#7a5a50", ls: 1.6 })}>
              {it.date.toUpperCase()}
            </p>
          )}
          <h3
            style={{
              ...txt(F.serif, 20, 1.2, { italic: true, color: "var(--inv-ink)" }),
              marginTop: u(4),
            }}
          >
            {it.title}
          </h3>
          {it.text && (
            <p style={{ ...txt(F.sans, 10.5, 1.6, { color: "#4a4a44" }), marginTop: u(8) }}>
              {it.text}
            </p>
          )}
        </div>
      ))}
    </Section>
  );
}

export function SuratMarunLiveStream() {
  const { inv } = useInvitation();
  const ls = inv.data.liveStream;
  const href = safeHref(ls?.url, "liveStream");
  if (!ls || !href) return null;
  return (
    <Section
      id="liveStream"
      bg={GREEN}
      style={{ padding: `${u(10)} ${u(46)} ${u(56)}`, textAlign: "center" }}
    >
      <h2 data-a style={txt(F.serif, 20, 1.2, { italic: true, color: "#ece6d6" })}>
        Live Streaming
      </h2>
      <p
        data-a
        style={{
          ...txt(F.sans, 10, 1.65, { color: "#ece6d6" }),
          marginTop: u(12),
          ["--d" as string]: "0.1s",
        }}
      >
        {ls.note ?? "Bagi yang berhalangan hadir, saksikan momen bahagia kami secara langsung."}
      </p>
      <a
        data-a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-block",
          marginTop: u(16),
          padding: `${u(8)} ${u(14)}`,
          background: "#efe9df",
          ...txt(F.sans, 9.5, 1, { color: "#4a2a2a" }),
          textDecoration: "none",
          pointerEvents: "auto",
          ["--d" as string]: "0.2s",
        }}
      >
        Tonton {ls.platform ? `di ${ls.platform}` : "Siaran"}
      </a>
    </Section>
  );
}
