"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { EnvelopeBack, EnvelopeFront } from "../art/Ornaments";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Galeri (Klise Hitam), lima bagian seperti referensi:
 *  1. foto keluar dari amplop krem bertuliskan nama pasangan (huruf sambung);
 *  2. kutipan QS Adz-Dzariyat 49 di kiri + foto lebar di kanan;
 *  3. dua foto berselang dengan tulisan tegak "NAMA & NAMA" dan tanggal;
 *  4. kisi 2 × 2 foto bersudut membulat;
 *  5. bingkai kotak bayangan tergantung paku, berisi slider semua foto
 *     (tombol ‹ ›, geser jari), latar foto yang sama diburamkan.
 * Foto berwarna (kontras dengan section lain yang hitam-putih).
 * Animasi: foto ditarik keluar amplop, kutipan & foto bergeser masuk dari
 * sisi berlawanan, kisi muncul bergiliran, bingkai memudar.
 */
function Pic({
  p,
  sizes,
  style,
  className,
  d,
  radius,
}: {
  p: Photo;
  sizes: string;
  style: React.CSSProperties;
  className?: string;
  d?: number;
  radius?: number;
}) {
  return (
    <div
      className={className}
      style={{
        overflow: "hidden",
        background: "#1a1a1a",
        borderRadius: radius ? u(radius) : undefined,
        ...(d !== undefined && { ["--d" as string]: `${d}s` }),
        ...style,
      }}
    >
      <Image
        src={p.url}
        alt={p.alt ?? ""}
        fill
        sizes={sizes}
        style={{ objectFit: "cover", objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%` }}
      />
    </div>
  );
}

function Slider({ photos }: { photos: Photo[] }) {
  const [i, setI] = useState(0);
  const startX = useRef<number | null>(null);
  const n = photos.length;
  const go = (k: number) => setI((v) => (v + k + n) % n);
  const p = photos[i];
  const arrow = (dir: -1 | 1): React.CSSProperties => ({
    position: "absolute",
    top: "50%",
    [dir < 0 ? "left" : "right"]: u(8),
    transform: "translateY(-50%)",
    width: u(40),
    height: u(40),
    display: "grid",
    placeItems: "center",
    color: "#fff",
    fontSize: u(26),
    lineHeight: 1,
    textShadow: "0 1px 4px rgb(0 0 0 / 0.6)",
    pointerEvents: "auto",
    cursor: "pointer",
    zIndex: 2,
  });
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri foto"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        touchAction: "pan-y",
        pointerEvents: "auto",
      }}
    >
      {/* latar: foto yang sama diburamkan */}
      <div key={`bg-${i}`} className="kh-slide" style={{ position: "absolute", inset: 0 }}>
        <Image
          src={p.url}
          alt=""
          fill
          sizes="120px"
          style={{
            objectFit: "cover",
            filter: "blur(8px) brightness(0.7)",
            transform: "scale(1.1)",
          }}
        />
      </div>
      <div
        key={i}
        className="kh-slide"
        style={{
          position: "absolute",
          left: "22%",
          right: "22%",
          top: "4%",
          bottom: "4%",
          boxShadow: `0 ${u(6)} ${u(16)} rgb(0 0 0 / 0.45)`,
        }}
      >
        <Image
          src={p.url}
          alt={p.alt ?? `Foto ${i + 1} dari ${n}`}
          fill
          sizes="(max-width: 440px) 50vw, 220px"
          style={{ objectFit: "cover", objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%` }}
        />
      </div>
      {n > 1 && (
        <>
          <button
            type="button"
            aria-label="Foto sebelumnya"
            onClick={() => go(-1)}
            style={arrow(-1)}
          >
            ❮
          </button>
          <button type="button" aria-label="Foto berikutnya" onClick={() => go(1)} style={arrow(1)}>
            ❯
          </button>
          <p
            aria-live="polite"
            style={{
              position: "absolute",
              bottom: u(6),
              left: 0,
              right: 0,
              ...txt(F.sans, 9, 1, { color: "rgb(255 255 255 / 0.8)", ls: 1 }),
            }}
          >
            {i + 1} / {n}
          </p>
        </>
      )}
    </div>
  );
}

export function KliseHitamGallery() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  if (d.gallery.length === 0) return null;
  const pool: Photo[] = [];
  for (const p of [...d.gallery, d.photos.cover, d.photos.closing, ...d.photos.strip]) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const pick = (i: number) => pool[i % pool.length];
  const [a, b] = couple(d);
  const [y, m, day] = firstEvent(d.events).date.split("-");
  const names = `${shortName(a)} & ${shortName(b)}`;

  return (
    <Section id="galeri" style={{ padding: `${u(40)} 0 ${u(80)}` }}>
      {/* 1. foto keluar dari amplop */}
      <Anim style={{ position: "relative", height: u(440) }}>
        <EnvelopeBack style={box(55, 185, 320, 235)} />
        <Pic
          p={pick(0)}
          sizes="(max-width: 440px) 56vw, 240px"
          className="kh-out"
          d={0.2}
          style={{
            ...box(93, 10, 237, 290),
            border: `${u(6)} solid #f2f1ec`,
            transform: "rotate(-3deg)",
            boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.3)`,
            position: "absolute",
          }}
        />
        <EnvelopeFront style={box(55, 185, 320, 235)}>
          <p
            style={{
              ...box(0, 168, 320),
              ...txt(F.script, 27, 1.2, { color: "#ffffff" }),
              textShadow: "0 1px 2px rgb(0 0 0 / 0.35)",
            }}
          >
            {names}
          </p>
        </EnvelopeFront>
      </Anim>

      {/* 2. kutipan + foto lebar */}
      <Anim style={{ position: "relative", height: u(240), marginTop: u(60) }}>
        <div className="kh-from-l" style={{ ...box(24, 14, 112) }}>
          <p style={txt(F.sans, 11, 1.35, { align: "left" })}>
            &ldquo;Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat
            (kebesaran Allah).&rdquo;
          </p>
          <p
            style={{
              ...txt(F.sans, 11.5, 1.3, { weight: 700, italic: true, align: "left" }),
              marginTop: u(20),
            }}
          >
            Adz-Dzariyat: 49
          </p>
        </div>
        <Pic
          p={pick(1)}
          sizes="(max-width: 440px) 66vw, 280px"
          className="kh-from-r"
          d={0.15}
          style={{ ...box(150, 0, 275, 186), position: "absolute" }}
        />
      </Anim>

      {/* 3. dua foto + tulisan tegak */}
      <Anim style={{ position: "relative", height: u(300) }}>
        <Pic
          p={pick(2)}
          sizes="(max-width: 440px) 38vw, 160px"
          className="kh-rise"
          d={0.1}
          style={{ ...box(5, 40, 157, 230), position: "absolute" }}
        />
        <p
          className="kh-fade"
          style={{
            ...box(170, 0, 70, 270),
            writingMode: "vertical-rl",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            ...txt(F.sans, 8, 1, { weight: 700, ls: 2 }),
            textTransform: "uppercase",
            ["--d" as string]: "0.45s",
          }}
        >
          <span>{shortName(a)}</span>
          <span>&amp;</span>
          <span>{shortName(b)}</span>
          <span>
            {day}.{m}.{y.slice(2)}
          </span>
        </p>
        <Pic
          p={pick(3)}
          sizes="(max-width: 440px) 42vw, 180px"
          className="kh-rise"
          d={0.3}
          style={{ ...box(250, 0, 175, 230), position: "absolute" }}
        />
      </Anim>

      {/* 4. kisi 2 × 2 */}
      <Anim style={{ marginTop: u(60) }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: u(6),
            width: u(340),
            margin: "0 auto",
          }}
        >
          {[4, 5, 6, 7].map((k, i) => (
            <Pic
              key={k}
              p={pick(k)}
              sizes="(max-width: 440px) 40vw, 170px"
              className="kh-pop"
              d={0.1 + i * 0.12}
              radius={6}
              style={{ position: "relative", height: u(250) }}
            />
          ))}
        </div>
      </Anim>

      {/* 5. bingkai kotak bayangan tergantung + slider */}
      <Anim style={{ position: "relative", height: u(420), marginTop: u(70) }}>
        <div className="kh-fade" style={{ position: "absolute", inset: 0 }}>
          {/* paku & tali segitiga */}
          <svg aria-hidden viewBox="0 0 80 30" style={{ ...box(175, 0, 80, 30) }}>
            <path d="M4 30 L40 6 L76 30" fill="none" stroke="#5a5650" strokeWidth="1.4" />
            <circle cx="40" cy="6" r="4" fill="#8f897d" />
          </svg>
          <div
            style={{
              ...box(5, 26, 420, 382),
              border: `${u(3)} solid #4a4a4a`,
              padding: u(14),
              background: "#111",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                border: `${u(14)} solid #3d3d3d`,
                borderTopColor: "#555",
                borderLeftColor: "#4a4a4a",
                borderBottomColor: "#2a2a2a",
                boxShadow: `inset 0 0 ${u(14)} rgb(0 0 0 / 0.8)`,
              }}
            >
              <Slider photos={d.gallery} />
            </div>
          </div>
        </div>
      </Anim>
    </Section>
  );
}
