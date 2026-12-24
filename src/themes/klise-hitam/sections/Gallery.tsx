"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { EnvelopeBack, EnvelopeFront } from "../art/Ornaments";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Galeri (Klise Hitam), lima bagian seperti referensi:
 *  1. foto keluar dari amplop krem bertuliskan nama pasangan (huruf sambung);
 *  2. kutipan QS Adz-Dzariyat 49 di kiri + foto lebar di kanan;
 *  3. dua foto berselang dengan tulisan tegak "NAMA & NAMA" dan tanggal;
 *  4. kolase editorial: satu foto tinggi + dua foto bertumpuk;
 *  5. "Our Gallery": carousel tanpa bingkai (geser jari / tombol panah),
 *     foto aktif penuh, tetangga mengecil & meredup, penghitung "01 / 08".
 * Foto berwarna (kontras dengan section lain yang hitam-putih).
 * Animasi: amplop muncul lalu foto ditarik keluar (sedikit memantul); foto
 * lain "dicuci" bergiliran (putih terang → gambar); judul galeri ditulis;
 * foto carousel dicuci sekilas setiap berganti.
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

/**
 * Carousel tanpa bingkai: foto berjajar mendatar (scroll-snap, geser jari
 * terasa alami), foto aktif penuh, tetangganya mengecil & meredup di kiri
 * kanan. Di bawahnya penghitung serif "01 / 08" diapit tombol panah tipis.
 */
const SLIDE_W = 250;
const SLIDE_GAP = 14;
function Slider({ photos }: { photos: Photo[] }) {
  const [i, setI] = useState(0);
  // foto aktif "dicuci" sekilas setiap berganti (bukan saat pertama tampil)
  const [moved, setMoved] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const n = photos.length;
  const step = () => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + parseFloat(getComputedStyle(el!).columnGap || "0") : 1;
  };
  const go = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const next = Math.min(n - 1, Math.max(0, i + k));
    el.scrollTo({ left: next * step(), behavior: "smooth" });
  };
  const pad = (v: number) => String(v).padStart(2, "0");
  const btn: React.CSSProperties = {
    width: u(40),
    height: u(40),
    borderRadius: "50%",
    border: "1px solid rgb(244 242 236 / 0.35)",
    display: "grid",
    placeItems: "center",
    color: "var(--inv-light)",
    pointerEvents: "auto",
    cursor: "pointer",
  };
  const arrow = (d: string) => (
    <svg aria-hidden viewBox="0 0 24 24" style={{ display: "block", width: u(14), height: u(14) }}>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Galeri foto">
      <div
        ref={ref}
        onScroll={(e) => {
          const k = Math.round(e.currentTarget.scrollLeft / step());
          if (k !== i) {
            setI(Math.min(n - 1, Math.max(0, k)));
            setMoved(true);
          }
        }}
        style={{
          display: "flex",
          columnGap: u(SLIDE_GAP),
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          padding: `${u(6)} ${u((430 - SLIDE_W) / 2)}`,
          pointerEvents: "auto",
        }}
      >
        {photos.map((p, k) => (
          <div
            key={p.url + k}
            aria-hidden={k !== i}
            style={{
              position: "relative",
              flex: `0 0 ${u(SLIDE_W)}`,
              height: u(SLIDE_W * 1.5),
              scrollSnapAlign: "center",
              overflow: "hidden",
              background: "#1a1a1a",
              transform: k === i ? "none" : "scale(0.88)",
              opacity: k === i ? 1 : 0.45,
              transition: "transform 0.45s ease, opacity 0.45s ease",
              boxShadow: k === i ? `0 ${u(8)} ${u(22)} rgb(0 0 0 / 0.6)` : "none",
            }}
          >
            <Image
              src={p.url}
              alt={p.alt ?? `Foto ${k + 1} dari ${n}`}
              fill
              sizes="(max-width: 440px) 60vw, 260px"
              style={{
                objectFit: "cover",
                objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%`,
              }}
            />
            {moved && k === i && <span key={`w${i}`} className="kh-wash-now" />}
          </div>
        ))}
      </div>
      {n > 1 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: u(26),
            marginTop: u(24),
          }}
        >
          <button
            type="button"
            aria-label="Foto sebelumnya"
            onClick={() => go(-1)}
            style={{ ...btn, opacity: i ? 1 : 0.35 }}
          >
            {arrow("M15 5l-7 7 7 7")}
          </button>
          <p aria-live="polite" style={{ ...txt(F.serif, 22, 1, { ls: 1 }), minWidth: u(90) }}>
            {pad(i + 1)} <span style={{ color: "rgb(244 242 236 / 0.45)" }}>/ {pad(n)}</span>
          </p>
          <button
            type="button"
            aria-label="Foto berikutnya"
            onClick={() => go(1)}
            style={{ ...btn, opacity: i < n - 1 ? 1 : 0.35 }}
          >
            {arrow("M9 5l7 7-7 7")}
          </button>
        </div>
      )}
    </div>
  );
}

export function KliseHitamGallery() {
  const { inv } = useInvitation();
  const d = inv.data;
  if (d.gallery.length === 0) return null;
  const decor = occasionDecor(inv);
  const ev = firstEvent(d.events);
  const pool: Photo[] = [];
  const extra = isCouple(inv)
    ? [inv.data.photos.cover, inv.data.photos.closing, ...inv.data.photos.strip]
    : [inv.data.celebrant.photo, inv.data.closingPhoto];
  for (const p of [...d.gallery, ...extra]) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const pick = (i: number) => pool[i % pool.length];
  const [y, m, day] = ev.date.split("-");
  // tulisan tegak & amplop: dua nama + "&", atau nama kelompok + nama acara
  let side: [string, string, string];
  let names: string;
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    side = [shortName(a), "&", shortName(b)];
    names = `${shortName(a)} & ${shortName(b)}`;
  } else {
    names = decor.group ? decor.title : inv.data.celebrant.name;
    side = [names, "·", ev.name];
  }

  return (
    <Section id="galeri" style={{ padding: `${u(40)} 0 ${u(80)}` }}>
      {/* 1. foto keluar dari amplop */}
      <Anim style={{ position: "relative", height: u(440) }}>
        <div className="kh-rise" style={{ position: "absolute", inset: 0 }}>
          <EnvelopeBack style={box(55, 150, 320, 270)} />
        </div>
        <Pic
          p={pick(0)}
          sizes="(max-width: 440px) 56vw, 240px"
          className="kh-out"
          d={0.45}
          style={{
            ...box(93, 10, 237, 320),
            border: `${u(6)} solid #f2f1ec`,
            transform: "rotate(-3deg)",
            boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.3)`,
            position: "absolute",
          }}
        />
        <div className="kh-rise" style={{ position: "absolute", inset: 0 }}>
          <EnvelopeFront style={box(55, 150, 320, 270)}>
            <p
              style={{
                ...box(0, 205, 320),
                ...txt(F.script, 27, 1.2, { color: "#ffffff" }),
                textShadow: "0 1px 2px rgb(0 0 0 / 0.35)",
              }}
            >
              {names}
            </p>
          </EnvelopeFront>
        </div>
      </Anim>

      {/* 2. kutipan + foto lebar */}
      <Anim style={{ position: "relative", height: u(240), marginTop: u(60) }}>
        <div className="kh-from-l" style={{ ...box(24, 14, 112) }}>
          {decor.group ? (
            // kutipan pasangan diganti catatan kenangan
            <p style={txt(F.sans, 11, 1.35, { align: "left" })}>
              Some memories never fade. Years may pass, but every story we shared still feels like
              yesterday.
            </p>
          ) : (
            <>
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
            </>
          )}
        </div>
        <Pic
          p={pick(1)}
          sizes="(max-width: 440px) 66vw, 280px"
          className="kh-dev"
          d={0.3}
          style={{ ...box(150, 0, 275, 186), position: "absolute" }}
        />
      </Anim>

      {/* 3. dua foto + tulisan tegak */}
      <Anim style={{ position: "relative", height: u(300) }}>
        <Pic
          p={pick(2)}
          sizes="(max-width: 440px) 38vw, 160px"
          className="kh-dev"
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
          <span>{side[0]}</span>
          <span>{side[1]}</span>
          <span>{side[2]}</span>
          <span>
            {day}.{m}.{y.slice(2)}
          </span>
        </p>
        <Pic
          p={pick(3)}
          sizes="(max-width: 440px) 42vw, 180px"
          className="kh-dev"
          d={0.45}
          style={{ ...box(250, 0, 175, 230), position: "absolute" }}
        />
      </Anim>

      {/* 4. kolase editorial: satu foto tinggi + dua foto bertumpuk */}
      <Anim style={{ position: "relative", height: u(340), marginTop: u(70) }}>
        <Pic
          p={pick(4)}
          sizes="(max-width: 440px) 50vw, 210px"
          className="kh-dev"
          d={0.05}
          style={{ ...box(24, 0, 200, 320), position: "absolute" }}
        />
        <Pic
          p={pick(5)}
          sizes="(max-width: 440px) 40vw, 170px"
          className="kh-dev"
          d={0.35}
          style={{ ...box(236, 0, 170, 154), position: "absolute" }}
        />
        <Pic
          p={pick(6)}
          sizes="(max-width: 440px) 40vw, 170px"
          className="kh-dev"
          d={0.65}
          style={{ ...box(236, 166, 170, 154), position: "absolute" }}
        />
      </Anim>

      {/* 5. carousel tanpa bingkai */}
      <Anim style={{ marginTop: u(80) }}>
        <p
          className="kh-rise"
          style={txt(F.sans, 10, 1, { ls: 3, color: "rgb(244 242 236 / 0.7)" })}
        >
          — CAPTURED MOMENTS —
        </p>
        <h3
          className="kh-write"
          style={{
            ...txt(F.script, 40, 1.4),
            margin: `${u(6)} auto ${u(26)}`,
            width: "fit-content",
          }}
        >
          Our Gallery
        </h3>
        <div className="kh-fade" style={{ ["--d" as string]: "0.3s" }}>
          <Slider photos={d.gallery} />
        </div>
      </Anim>
    </Section>
  );
}
