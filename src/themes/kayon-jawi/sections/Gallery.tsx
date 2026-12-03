"use client";

import Image from "next/image";
import { useState } from "react";

import { useInvitation } from "../../_shared/runtime/context";
import { Lightbox } from "../../_shared/sections/Gallery";
import { IMG } from "../art/img";
import { BoxCorner, Deco } from "../art/Ornaments";
import { Anim, Batik, Fade, Heading, IVORY, IVORY2, Section, u } from "../canvas";

/**
 * Galeri (Kayon Jawi, sama dengan referensi): blok marun bermotif batik
 * sogan dengan dua gunungan prada samar (parallax), kepala "Pepeling
 * Katresnan", lalu kolase dua kolom (masonry) — tiap foto berbingkai emas
 * pucat dengan siku gading; rasio bergantian tegak 7:9 / landscape 7:5.
 * Ketuk foto → lightbox. Gradasi gading di tepi atas & bawah.
 */
export function KayonJawiGallery() {
  const { inv } = useInvitation();
  const [open, setOpen] = useState<number | null>(null);
  const photos = inv.data.gallery;
  if (photos.length === 0) return null;
  return (
    <Section
      id="galeri"
      bg="var(--inv-accent-2)"
      style={{ padding: `${u(176)} ${u(20)} ${u(160)}`, overflow: "hidden" }}
    >
      <Batik size={200} opacity={0.12} />
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: u(-64),
          top: u(144),
          width: "42%",
          opacity: 0.16,
          pointerEvents: "none",
          ["--par" as string]: "60px",
        }}
      >
        <Deco src={IMG.gununganPrada} sizes="200px" style={{ width: "100%" }} />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          right: u(-64),
          bottom: u(112),
          width: "42%",
          opacity: 0.16,
          pointerEvents: "none",
          ["--par" as string]: "90px",
        }}
      >
        <Deco src={IMG.gununganPrada} sizes="200px" style={{ width: "100%" }} />
      </div>
      <Fade edge="top" h={192} color={IVORY} />
      <Fade edge="bottom" h={112} color={IVORY2} />
      <Anim style={{ position: "relative", zIndex: 6 }}>
        <Heading label="Pepeling Katresnan" title="Galeri" light dividerGap={24} />
      </Anim>
      <div
        style={{ position: "relative", zIndex: 6, marginTop: u(40), columns: 2, columnGap: u(12) }}
      >
        {photos.map((p, i) => (
          <Anim key={`${p.url}-${i}`} style={{ marginBottom: u(12), breakInside: "avoid" }}>
            <button
              type="button"
              aria-label={`Buka foto galeri ${i + 1}`}
              onClick={() => setOpen(i)}
              className="kj-zoom"
              style={{
                position: "relative",
                display: "block",
                width: "100%",
                borderRadius: u(8),
                background: "rgb(236 215 154 / 0.9)",
                padding: u(3),
                boxShadow: "0 14px 24px -14px rgb(0 0 0 / 0.7)",
                cursor: "zoom-in",
                ["--d" as string]: `${(i % 2) * 0.1}s`,
              }}
            >
              <span
                style={{
                  position: "relative",
                  display: "block",
                  overflow: "hidden",
                  borderRadius: u(6),
                  aspectRatio: i % 3 === 0 ? "7 / 9" : "7 / 5",
                }}
              >
                <Image
                  src={p.url}
                  alt={p.alt ?? `Galeri ${i + 1}`}
                  fill
                  sizes="(max-width: 440px) 46vw, 200px"
                  style={{
                    objectFit: "cover",
                    objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 40}%`,
                  }}
                />
              </span>
              <BoxCorner
                color="var(--inv-paper)"
                style={{ position: "absolute", left: u(4), top: u(4), width: u(20), height: u(20) }}
              />
              <BoxCorner
                color="var(--inv-paper)"
                style={{
                  position: "absolute",
                  right: u(4),
                  bottom: u(4),
                  width: u(20),
                  height: u(20),
                  transform: "rotate(180deg)",
                }}
              />
            </button>
          </Anim>
        ))}
      </div>
      {open !== null && (
        <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </Section>
  );
}
