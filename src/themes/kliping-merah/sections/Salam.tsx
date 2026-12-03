"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Salam (Kliping Merah): potret belah dua hitam-putih — mempelai pertama di
 * kiri, mempelai kedua di kanan, bertemu di garis tengah — dengan "THE DAY",
 * nama panggilan, "ARE TYING THE KNOT" dan tanggal di tengah; tumbuh dari
 * titik (Anim grow 2,5 s). Di bawahnya bismillah (gaya salam islami) dan
 * "We invite you to join our wedding" bergaya mesin ketik.
 */
const BISMILLAH = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ";

function Half({
  p,
  left,
  sizes,
  className,
}: {
  p?: Photo;
  left: number;
  sizes: string;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{ ...box(left, 0, 198, 498), overflow: "hidden", background: "#1b1b1b" }}
    >
      {p && (
        <Image
          src={p.url}
          alt={p.alt ?? ""}
          fill
          sizes={sizes}
          style={{
            objectFit: "cover",
            objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%`,
            filter: "grayscale(1)",
          }}
        />
      )}
    </div>
  );
}

export function KlipingMerahSalam() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  const ev = firstEvent(d.events);
  const [y, m, day] = ev.date.split("-");
  const islami = d.greeting?.style === "islami";
  const pa = a.photo ?? d.photos.strip[0] ?? d.photos.cover;
  const pb = b.photo ?? d.photos.strip[1] ?? d.photos.cover;
  const white = "#ffffff";
  const sizes = "(max-width: 440px) 46vw, 200px";

  return (
    <Section id="salam" minHeight={660} style={{ paddingBottom: u(40) }}>
      <Anim kind="group" style={{ position: "relative", height: u(520), paddingTop: u(22) }}>
        <div
          style={{
            position: "relative",
            width: u(398),
            height: u(498),
            marginLeft: u(16),
          }}
        >
          {/* garis belah tipis abu di antara dua foto (muncul saat keduanya bertemu) */}
          <span
            aria-hidden
            className="km-fade"
            style={{ ...box(196, 0, 6, 498), background: "#5a5a5a", ["--d" as string]: "0.8s" }}
          />
          {/* dua potongan kliping masuk dari kiri & kanan lalu bertemu di tengah */}
          <Half p={pa} left={0} sizes={sizes} className="km-from-l" />
          <Half p={pb} left={200} sizes={sizes} className="km-from-r" />
          {/* teks di tengah, di atas garis belah */}
          <div
            className="km-pop"
            style={{
              ["--d" as string]: "1s",
              position: "absolute",
              left: 0,
              right: 0,
              top: u(216),
              textAlign: "center",
              textShadow: "0 1px 6px rgb(0 0 0 / 0.45)",
            }}
          >
            <p style={{ ...txt(F.sans, 9.5, 1, { color: white, weight: 700, ls: 3.5 }) }}>
              THE DAY
            </p>
            <p
              style={{
                ...txt(F.sans, 6, 1.6, { color: white, ls: 1.5 }),
                marginTop: u(12),
                textTransform: "uppercase",
              }}
            >
              {shortName(a)} &amp; {shortName(b)}
              <br />
              are tying the knot
            </p>
            <span
              aria-hidden
              style={{
                display: "block",
                width: u(10),
                height: 1,
                background: "rgb(255 255 255 / 0.6)",
                margin: `${u(4)} auto`,
              }}
            />
            <p style={txt(F.sans, 6.5, 1.2, { color: white, ls: 1 })}>
              {day}.{m}.{y.slice(2)}
            </p>
          </div>
        </div>
      </Anim>

      {islami && (
        <p
          lang="ar"
          dir="rtl"
          style={{ ...txt(F.arab, 22, 1.6, { color: "#111" }), marginTop: u(32) }}
        >
          {BISMILLAH}
        </p>
      )}
      <p
        style={{
          ...txt(F.type, 11.5, 1.4, { ls: 1 }),
          marginTop: u(islami ? 14 : 40),
        }}
      >
        We invite you to join our wedding
      </p>
    </Section>
  );
}
