"use client";

import Image from "next/image";
import { useState } from "react";

import { useInvitation } from "../../_shared/runtime/context";
import { Lightbox } from "../../_shared/sections/Gallery";
import { RoundFan } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Galeri (sama dengan referensi): dua kipas bundar di kepala nampan;
 * foto dalam bingkai pernis gelap bergaris emas — pola berulang satu foto
 * lebar (5:4) lalu dua foto tegak (4:5) — diketuk untuk memperbesar.
 */
export function NampanSangjitGallery() {
  const { inv } = useInvitation();
  const [open, setOpen] = useState<number | null>(null);
  const photos = inv.data.gallery;
  if (photos.length === 0) return null;
  return (
    <Nampan
      id="galeri"
      header={
        <>
          <RoundFan style={{ ...ORN, left: 36, top: 28, width: 84, transform: "rotate(-20deg)" }} />
          <RoundFan style={{ ...ORN, right: 36, top: 28, width: 84, transform: "rotate(20deg)" }} />
        </>
      }
    >
      <Reveal>
        <TrayHeading title="Galeri" />
        <div
          className="ns-up"
          style={{
            marginTop: 36,
            borderRadius: 16,
            background: "#1d090b",
            padding: 9,
            boxShadow: "inset 0 0 0 1.5px var(--ns-gold)",
            ["--d" as string]: "0.15s",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 9 }}>
            {photos.map((p, i) => {
              // lebar di awal tiap pola; foto tegak yang tersisa sendirian juga dibuat lebar
              const span = i % 3 === 0 || (i % 3 === 1 && i === photos.length - 1);
              return (
                <button
                  key={`${p.url}-${i}`}
                  type="button"
                  aria-label={`Buka foto galeri ${i + 1}`}
                  onClick={() => setOpen(i)}
                  style={{
                    position: "relative",
                    display: "block",
                    overflow: "hidden",
                    borderRadius: 10,
                    boxShadow: "0 0 0 1.5px var(--ns-gold)",
                    gridColumn: span ? "span 2" : undefined,
                    aspectRatio: span ? "5 / 4" : "4 / 5",
                    padding: 0,
                    border: 0,
                    cursor: "zoom-in",
                    background: "#2a0f12",
                  }}
                >
                  <Image
                    src={p.url}
                    alt={p.alt ?? `Foto galeri ${i + 1}`}
                    fill
                    sizes={
                      span ? "(max-width: 440px) 90vw, 400px" : "(max-width: 440px) 45vw, 200px"
                    }
                    style={{
                      objectFit: "cover",
                      objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 28}%`,
                      filter: "saturate(0.94) sepia(0.06)",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 10,
                      boxShadow: "inset 0 8px 16px -4px rgb(20 4 6 / 0.55)",
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
        <p
          className="ns-font-body"
          style={{ marginTop: 16, textAlign: "center", fontSize: 13, color: "var(--ink2)" }}
        >
          Ketuk foto untuk memperbesar
        </p>
      </Reveal>
      {open !== null && (
        <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </Nampan>
  );
}
