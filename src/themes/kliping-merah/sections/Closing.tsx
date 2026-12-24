"use client";

import Image from "next/image";

import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { HandOval } from "../art/Ornaments";
import { Anim, F, Section, Typed, txt, u } from "../canvas";
import { occasionDecor } from "../occasion";

/**
 * Penutup (Kliping Merah): kartu merah setinggi section berisi strip tiga
 * foto hitam-putih, baris kecil "Dear · our beloved · Family & friends",
 * "THANK" + "YOU" (dilingkari coretan tangan krem), pesan mesin ketik, dan
 * "See you!". Animasi: foto meluncur keluar satu per satu seperti dari mesin photobox,
 * THANK/YOU muncul, oval digoreskan spidol, pesan diketik mesin ketik.
 * Reuni & komunitas: foto galeri, sapaan "Dear · all of · our friends", dan
 * tanda tangan "Salam hangat, panitia".
 */
const cream = "var(--inv-cream, #e8e0d0)";
const PER = 0.02;

function StripPhoto({ p, d }: { p?: Photo; d: number }) {
  return (
    // celah photobox: foto meluncur turun keluar dari tepi atas (km-slot,
    // hanya transform → mulus di GPU), bergiliran
    <div
      style={{
        position: "relative",
        width: u(180),
        height: u(180),
        overflow: "hidden",
      }}
    >
      <div
        className="km-slot"
        style={{
          ["--d" as string]: `${d}s`,
          position: "absolute",
          inset: 0,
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
    </div>
  );
}

export function KlipingMerahClosing() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("closing");
  const d = inv.data;
  const group = occasionDecor(inv).group;
  const text = d.greeting?.closingText ?? fallback;
  const paras = text.split(/\n\s*\n/).filter(Boolean);
  // strip: foto strip ke-3, foto penutup, galeri ke-5; tanpa duplikat bila bisa
  const pool: Photo[] = [];
  const sources = isCouple(inv)
    ? [
        inv.data.photos.strip[2],
        inv.data.photos.closing,
        d.gallery[4],
        ...d.gallery,
        ...inv.data.photos.strip,
        inv.data.photos.cover,
      ]
    : [inv.data.closingPhoto, d.gallery[4], ...d.gallery, inv.data.celebrant.photo];
  for (const p of sources) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const shots = pool.length ? [0, 1, 2].map((i) => pool[i % pool.length]) : [];
  // jeda awal tiap paragraf: berurutan setelah oval "YOU" digambar
  const starts = paras.reduce<number[]>(
    (acc, p) => [...acc, acc[acc.length - 1] + p.length * PER + 0.25],
    [2.1],
  );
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
        <Anim kind="group">
          {shots.length > 0 && (
            <div
              style={{
                display: "grid",
                gap: u(8),
                justifyContent: "center",
              }}
            >
              {shots.map((p, i) => (
                <StripPhoto key={i} p={p} d={0.15 + i * 0.55} />
              ))}
            </div>
          )}
        </Anim>
        <Anim kind="group">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: `0 ${u(21)}`,
              marginTop: u(shots.length ? 65 : 0),
            }}
            className="km-fade"
          >
            <span style={row}>Dear</span>
            <span style={row}>{group ? "all of" : "our beloved"}</span>
            <span style={row}>{group ? "our friends" : "Family & friends"}</span>
          </div>
          <h2
            className="km-pop"
            style={{ ...big, marginTop: u(102), paddingLeft: u(9), ["--d" as string]: "0.3s" }}
          >
            THANK
          </h2>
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
              draw
              style={{
                ["--d" as string]: "1.05s",
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                ["--inv-red" as string]: cream,
              }}
            />
            <span
              className="km-pop"
              style={{ ...big, paddingLeft: u(9), ["--d" as string]: "0.65s" }}
            >
              YOU
            </span>
          </div>
          <div style={{ padding: `0 ${u(56)}`, marginTop: u(40) }}>
            {/* pesan diketik mesin ketik setelah oval selesai digambar */}
            {paras.map((p, i) => (
              <p key={i} style={{ ...body, marginTop: i ? u(20) : 0, whiteSpace: "pre-line" }}>
                <Typed text={p} per={PER} start={starts[i]} />
              </p>
            ))}
            <p style={{ ...body, marginTop: u(26) }}>
              <Typed text="See you!" per={PER} start={starts[paras.length]} />
            </p>
            {group && (
              <p style={{ ...body, marginTop: u(26) }}>
                <Typed text="Salam hangat, panitia" per={PER} start={starts[paras.length] + 0.3} />
              </p>
            )}
          </div>
        </Anim>
      </div>
    </Section>
  );
}
