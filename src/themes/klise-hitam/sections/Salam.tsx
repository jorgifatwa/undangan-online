"use client";

import Image from "next/image";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { occasionDecor } from "../occasion";
import { Anim, box, Curtain, F, Section, txt, u } from "../canvas";

/**
 * Salam (Klise Hitam): judul editorial "WE · GETTING · ARE · Married" —
 * GETTING serif tinggi, foto kecil hitam-putih tepat di bawahnya diapit
 * "WE" & "ARE", lalu "Married" huruf sambung miring menimpa sudut foto.
 * Di bawahnya undangan singkat ("We invite you to attend the wedding of"),
 * atau teks pembuka milik pengguna bila diisi.
 * Animasi: GETTING naik dari balik garis (tirai), foto "dicuci", WE/ARE bergeser masuk,
 * "Married" ditulis kiri → kanan.
 * Lamaran: "Engaged" + "…THE ENGAGEMENT OF". Reuni & komunitas: "Together"
 * lalu teks pembuka (bawaan jenis acara bila pengguna tidak menulis sendiri).
 */
export function KliseHitamSalam() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("opening");
  const decor = occasionDecor(inv);
  const d = inv.data;
  const p = isCouple(inv)
    ? (inv.data.photos.closing ?? d.gallery[0] ?? inv.data.photos.cover)
    : (inv.data.closingPhoto ?? d.gallery[0] ?? inv.data.celebrant.photo);
  // pernikahan/lamaran: tanpa teks pengguna → "WE INVITE YOU TO ATTEND THE … OF"
  const opening = d.greeting?.openingText ?? (decor.group ? fallback : undefined);
  const word = decor.group ? "Together" : decor.lamaran ? "Engaged" : "Married";
  const label = txt(F.sans, 11, 1, { ls: 2 });
  return (
    <Section id="salam" style={{ padding: `${u(30)} 0 ${u(40)}` }}>
      <Anim style={{ position: "relative", height: u(225) }}>
        <h2 aria-label={`We are getting ${word.toLowerCase()}`} style={{ margin: 0 }}>
          <span
            aria-hidden
            style={{
              ...box(0, 0, 430),
              ...txt(F.serif, 60, 1, { ls: -1 }),
              transform: "scaleY(1.18)",
              transformOrigin: "50% 100%",
            }}
          >
            <Curtain>GETTING</Curtain>
          </span>
          <span
            aria-hidden
            className="kh-from-l"
            style={{ ...box(82, 103, 50), ...label, ["--d" as string]: "0.45s" }}
          >
            WE
          </span>
          <span
            aria-hidden
            className="kh-from-r"
            style={{ ...box(298, 103, 60), ...label, ["--d" as string]: "0.45s" }}
          >
            ARE
          </span>
        </h2>
        {p && (
          <div
            className="kh-dev"
            style={{
              ...box(155, 62, 120, 80),
              overflow: "hidden",
              background: "#1a1a1a",
              ["--d" as string]: "0.4s",
            }}
          >
            <Image
              src={p.url}
              alt={p.alt ?? ""}
              fill
              sizes="(max-width: 440px) 30vw, 130px"
              style={{
                objectFit: "cover",
                objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%`,
                filter: "grayscale(1)",
              }}
            />
          </div>
        )}
        <span
          aria-hidden
          className="kh-write"
          style={{
            ...box(100, 112, 230),
            ...txt(F.script, 54, 1.3),
            transform: "rotate(-9deg)",
            textShadow: "0 2px 8px rgb(0 0 0 / 0.5)",
            ["--d" as string]: "0.75s",
            ["--dur" as string]: "1.1s",
          }}
        >
          {word}
        </span>
      </Anim>
      <Anim>
        {opening ? (
          <p
            className="kh-rise"
            style={{
              ...txt(F.sans, 12.5, 1.7, { ls: 0.4 }),
              padding: `${u(30)} ${u(48)} 0`,
              whiteSpace: "pre-line",
            }}
          >
            {opening}
          </p>
        ) : (
          <p className="kh-rise" style={{ ...txt(F.sans, 13, 20, { ls: 1.6 }), paddingTop: u(40) }}>
            WE INVITE YOU
            <br />
            TO ATTEND {decor.kicker}
          </p>
        )}
      </Anim>
    </Section>
  );
}
