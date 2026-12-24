"use client";

import Image from "next/image";

import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Ayat (Klise Hitam): tumpukan strip photobox krem (empat lembar, terbuka
 * seperti kipas) — lembar depan berisi tiga foto hitam-putih — dan di
 * sebelah kanan terjemahan ayat rata kiri-kanan + sumber tebal miring.
 * Animasi: strip tercetak keluar dari bawah (seperti mesin photobox), lalu
 * lembar-lembarnya membuka seperti kipas; tiga foto "dicuci" bergiliran
 * (putih terang → gambar), ayat terbuka baris demi baris — total ±2,3 dtk.
 */
const TILTS = [-13, -9, -5, -1.5];

function Strip({ shots, front }: { shots: Photo[]; front: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        ...paperBg("#ebe8df"),
        borderRadius: u(5),
        boxShadow: `${u(-2)} ${u(2)} ${u(8)} rgb(0 0 0 / 0.35)`,
        padding: `${u(12)} ${u(11)}`,
        display: "grid",
        gridTemplateRows: "repeat(3, 1fr)",
        gap: u(5),
        paddingBottom: u(80),
      }}
    >
      {front &&
        shots.map((p, i) => (
          <div
            key={i}
            className="kh-dev"
            style={{
              position: "relative",
              background: "#1a1a1a",
              ["--d" as string]: `${1.15 + i * 0.35}s`,
            }}
          >
            <Image
              src={p.url}
              alt={p.alt ?? ""}
              fill
              sizes="(max-width: 440px) 24vw, 110px"
              style={{
                objectFit: "cover",
                objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%`,
                filter: "grayscale(1) contrast(1.05)",
              }}
            />
          </div>
        ))}
    </div>
  );
}

export function KliseHitamAyat() {
  const { inv } = useInvitation();
  const d = inv.data;
  const pool: Photo[] = [];
  const sources = isCouple(inv)
    ? [...inv.data.photos.strip, ...d.gallery, inv.data.photos.cover]
    : [...d.gallery, inv.data.celebrant.photo];
  for (const p of sources) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const shots = pool.length ? [0, 1, 2].map((i) => pool[i % pool.length]) : [];
  const q = d.quote;
  // ayat panjang (terjemahan Indonesia) di kolom sempit: rata kiri agar tidak renggang
  const long = (q?.translation?.length ?? 0) > 200;
  return (
    <Section id="ayat" style={{ padding: `${u(80)} 0 ${u(60)}` }}>
      <Anim>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: u(long ? 14 : 26),
            paddingLeft: u(long ? 28 : 40),
          }}
        >
          {shots.length > 0 && (
            <div
              className="kh-print"
              style={{ position: "relative", width: u(190), height: u(400), flexShrink: 0 }}
            >
              {TILTS.map((r, i) => (
                <div
                  key={i}
                  className="kh-fan"
                  style={{
                    position: "absolute",
                    left: u(52),
                    top: 0,
                    width: u(122),
                    height: u(392),
                    transformOrigin: "30% 100%",
                    transform: `rotate(${r}deg)`,
                    ["--d" as string]: `${0.55 + (3 - i) * 0.1}s`,
                  }}
                >
                  <Strip shots={shots} front={i === TILTS.length - 1} />
                </div>
              ))}
            </div>
          )}
          {q?.translation && (
            <div
              className="kh-unroll"
              style={{
                width: shots.length ? u(long ? 150 : 122) : u(330),
                margin: shots.length ? 0 : "0 auto",
                ["--d" as string]: shots.length ? "1.1s" : "0.1s",
              }}
            >
              <p
                style={{
                  ...txt(F.sans, 11, 13.5, {
                    align: !shots.length ? "center" : long ? "left" : "justify",
                  }),
                  hyphens: "auto",
                  overflowWrap: "break-word",
                }}
              >
                &ldquo;{q.translation}&rdquo;
              </p>
              {q.source && (
                <p
                  style={{
                    ...txt(F.sans, 12, 1.3, {
                      weight: 700,
                      italic: true,
                      align: shots.length ? "left" : "center",
                    }),
                    marginTop: u(36),
                  }}
                >
                  {q.source}
                </p>
              )}
            </div>
          )}
        </div>
      </Anim>
    </Section>
  );
}
