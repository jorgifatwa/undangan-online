"use client";

import Image from "next/image";

import type { Photo } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { HandOval } from "../art/Ornaments";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Penutup (Kliping Merah): kartu merah setinggi section berisi strip tiga
 * foto hitam-putih, baris kecil "Dear · our beloved · Family & friends",
 * "THANK" + "YOU" (dilingkari coretan tangan krem), pesan mesin ketik, dan
 * "See you!". Strip + teks berayun masuk.
 */
const FALLBACK =
  "for being part of our lives and supporting us through our journey.\n\nWe were so blessed to have you celebrate and be a part of our wedding day.";
const cream = "var(--inv-cream, #e8e0d0)";

function StripPhoto({ p }: { p?: Photo }) {
  return (
    <div
      style={{
        position: "relative",
        width: u(180),
        height: u(180),
        overflow: "hidden",
        background: "#2a2a2a",
      }}
    >
      {p && (
        <Image
          src={p.url}
          alt={p.alt ?? ""}
          fill
          sizes="(max-width: 440px) 42vw, 190px"
          style={{
            objectFit: "cover",
            objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 40}%`,
            filter: "grayscale(1)",
          }}
        />
      )}
    </div>
  );
}

export function KlipingMerahClosing() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const text = d.greeting?.closingText ?? FALLBACK;
  const paras = text.split(/\n\s*\n/).filter(Boolean);
  // strip: foto strip ke-3, foto penutup, galeri ke-5; tanpa duplikat bila bisa
  const pool: Photo[] = [];
  for (const p of [
    d.photos.strip[2],
    d.photos.closing,
    d.gallery[4],
    ...d.gallery,
    ...d.photos.strip,
    d.photos.cover,
  ]) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const shots = pool.length ? [0, 1, 2].map((i) => pool[i % pool.length]) : [];
  const big = txt(F.hand, 48, 1, { color: cream, ls: 9 });
  const body = txt(F.type, 13.5, 21, { color: "rgb(232 224 208 / 0.9)", ls: 1.5 });
  const row = txt(F.mono, 10, 1, { color: "rgb(232 224 208 / 0.8)" });

  return (
    <Section id="penutup" style={{ padding: `0 ${u(8)}` }}>
      <div
        style={{
          background: "var(--inv-red)",
          borderRadius: `${u(4)} ${u(4)} 0 0`,
          padding: `${u(80)} 0 ${u(110)}`,
        }}
      >
        <Anim kind="swing">
          {shots.length > 0 && (
            <div
              style={{
                display: "grid",
                gap: u(8),
                justifyContent: "center",
              }}
            >
              {shots.map((p, i) => (
                <StripPhoto key={i} p={p} />
              ))}
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: `0 ${u(21)}`,
              marginTop: u(shots.length ? 65 : 0),
            }}
          >
            <span style={row}>Dear</span>
            <span style={row}>our beloved</span>
            <span style={row}>Family &amp; friends</span>
          </div>
          <h2 style={{ ...big, marginTop: u(102), paddingLeft: u(9) }}>THANK</h2>
          <div
            style={{
              position: "relative",
              width: u(160),
              height: u(56),
              margin: `${u(40)} auto 0`,
              display: "grid",
              placeItems: "center",
            }}
          >
            <HandOval
              width={2}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                ["--inv-red" as string]: cream,
              }}
            />
            <span style={{ ...big, paddingLeft: u(9) }}>YOU</span>
          </div>
          <div style={{ padding: `0 ${u(56)}`, marginTop: u(40) }}>
            {paras.map((p, i) => (
              <p key={i} style={{ ...body, marginTop: i ? u(20) : 0, whiteSpace: "pre-line" }}>
                {p}
              </p>
            ))}
            <p style={{ ...body, marginTop: u(26) }}>See you!</p>
          </div>
        </Anim>
      </div>
    </Section>
  );
}
