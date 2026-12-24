"use client";

import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { Lightbox } from "../../_shared/sections";
import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";
import { Paperclip, paperCard } from "../art/Ornaments";
import { EnterGroup, F, Section, txt, u } from "../canvas";

/**
 * Dress code, galeri (polaroid dalam amplop + slider berbingkai pigura),
 * love story — latar hijau botol seperti desain.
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
/** Pengganti kutipan pasangan untuk reuni & komunitas. */
const GROUP_NOTE =
  "Some memories never fade. Years may pass, yet every story we shared still feels like yesterday.";

function Pic({
  p,
  style,
  sizes,
  onClick,
  className,
}: {
  p: Photo;
  style: React.CSSProperties;
  sizes: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <div
      className={className}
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

const isWide = (p: Photo) => !!p.width && !!p.height && p.width > p.height * 1.1;
const isTall = (p: Photo) => !!p.width && !!p.height && p.height > p.width * 1.1;

/**
 * Kolase: kotak melebar diisi foto MELEBAR, dua kotak tegak diisi foto TEGAK
 * (foto melebar yang dipotong tegak jadi pecah & kepala terpotong). Bila
 * ukuran foto tidak diketahui, pakai urutan galeri.
 */
function pickCollage(photos: Photo[]): [Photo, Photo, Photo] {
  const used = new Set<Photo>();
  const take = (pred: (p: Photo) => boolean) => {
    const p = photos.find((x) => !used.has(x) && pred(x)) ?? photos.find((x) => !used.has(x))!;
    used.add(p);
    return p;
  };
  const wide = take(isWide);
  return [wide, take(isTall), take(isTall)];
}

/** Foto miring dalam amplop putih tembus pandang + nama skrip + tagar. */
function PhotoEnvelope({ photo, names, tag }: { photo: Photo; names: string; tag: string }) {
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
        <Pic
          p={photo}
          style={{ width: "100%", height: "100%" }}
          sizes="(max-width: 440px) 55vw, 520px"
        />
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
        {names}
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
        #{tag}
      </p>
    </div>
  );
}

/**
 * Foto besar tanpa bingkai (sudut membulat + bayangan) yang bentuknya
 * MENGIKUTI rasio foto aktif, geser/panah untuk berganti foto; di bawahnya
 * strip foto kecil yang bisa digeser menyamping sebagai navigasi.
 */
function FrameSlider({
  photos,
  i,
  setI,
  onOpen,
}: {
  photos: Photo[];
  i: number;
  setI: (k: number) => void;
  onOpen: (k: number) => void;
}) {
  const n = photos.length;
  const strip = useRef<HTMLDivElement | null>(null);
  const startX = useRef<number | null>(null);
  const go = (k: number) => setI((i + k + n) % n);
  const p = photos[i];
  // rasio dibatasi agar foto sangat tinggi/lebar tetap wajar di layar
  const ratio = Math.min(1.6, Math.max(0.68, p.width && p.height ? p.width / p.height : 4 / 3));

  useEffect(() => {
    const el = strip.current;
    const t = el?.children[i] as HTMLElement | undefined;
    if (!el || !t) return;
    el.scrollTo({ left: t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  }, [i]);

  return (
    <div data-a style={{ marginTop: u(70), ["--d" as string]: "0.15s" }}>
      <div
        style={{
          position: "relative",
          width: u(ratio >= 1 ? 404 : 340),
          margin: "0 auto",
          transition: "width 0.4s ease",
        }}
      >
        <button
          type="button"
          onClick={() => onOpen(i)}
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            const s = startX.current;
            startX.current = null;
            if (s !== null && Math.abs(e.clientX - s) > 40) {
              e.preventDefault();
              go(e.clientX < s ? 1 : -1);
            }
          }}
          aria-label="Perbesar foto"
          style={{
            position: "relative",
            display: "block",
            width: "100%",
            aspectRatio: String(ratio),
            overflow: "hidden",
            borderRadius: u(14),
            boxShadow: `0 ${u(10)} ${u(26)} rgb(0 0 0 / 0.45)`,
            background: "#1d2a1f",
            cursor: "zoom-in",
            pointerEvents: "auto",
            touchAction: "pan-y",
            transition: "aspect-ratio 0.4s ease",
          }}
        >
          <Image
            key={p.url}
            src={p.url}
            alt={p.alt ?? ""}
            fill
            sizes="(max-width: 440px) 94vw, 820px"
            className="sm-fade-in"
            style={{
              objectFit: "cover",
              objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 40}%`,
            }}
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
                [k < 0 ? "left" : "right"]: u(10),
                transform: "translateY(-50%)",
                width: u(30),
                height: u(30),
                borderRadius: "50%",
                background: "rgb(244 240 230 / 0.92)",
                boxShadow: "0 2px 6px rgb(0 0 0 / 0.35)",
                color: "var(--inv-bottle)",
                fontSize: u(13),
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              {k < 0 ? "❮" : "❯"}
            </button>
          ))}
      </div>
      <p
        style={{
          ...txt(F.serif, 13, 1, { italic: true, color: "rgb(236 230 214 / 0.8)" }),
          marginTop: u(16),
        }}
      >
        {i + 1} / {n}
      </p>
      {n > 1 && (
        <div
          ref={strip}
          className="no-scrollbar"
          style={{
            display: "flex",
            gap: u(8),
            overflowX: "auto",
            padding: `${u(14)} ${u(24)} ${u(4)}`,
            pointerEvents: "auto",
            scrollbarWidth: "none",
            maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
          }}
        >
          {photos.map((ph, k) => (
            <button
              key={ph.url}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Tampilkan foto ${k + 1}`}
              aria-current={k === i ? "true" : undefined}
              style={{
                position: "relative",
                flexShrink: 0,
                width: u(58),
                height: u(58),
                borderRadius: u(6),
                overflow: "hidden",
                outline: k === i ? "1.5px solid #f4f0e6" : "none",
                outlineOffset: u(2),
                opacity: k === i ? 1 : 0.55,
                transition: "opacity 0.3s",
                cursor: "pointer",
              }}
            >
              <Image src={ph.url} alt="" fill sizes="64px" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SuratMarunGallery() {
  const { inv } = useInvitation();
  const [active, setActive] = useState<number | null>(null);
  const [i, setI] = useState(0);
  const d = inv.data;
  const photos = d.gallery;
  const ev = firstEvent(d.events);
  // pasangan: "A & B" + #AAndB; reuni/komunitas: nama kelompok + #NamaKelompok
  let side: [string, string, string];
  let names: string;
  let tag: string;
  let envelopePhoto: Photo | undefined;
  let quote: [string, string];
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    const an = shortName(a);
    const bn = shortName(b);
    side = [an, "&", bn];
    names = `${an} & ${bn}`;
    tag = `${an}And${bn}`;
    envelopePhoto = inv.data.photos.strip[2] ?? inv.data.photos.cover;
    quote = [PAIRS_QUOTE, "Adh-Dhariyat - 49"];
  } else {
    const c = inv.data.celebrant;
    const title = c.nickname ?? c.name;
    side = [title, "·", ev.name];
    names = title;
    tag = title.replace(/[^\p{L}\p{N}]+/gu, "");
    envelopePhoto = c.photo ?? inv.data.closingPhoto;
    quote = [GROUP_NOTE, ev.name];
  }
  if (photos.length === 0 && !envelopePhoto) return null;
  const n = photos.length;
  const [yy, mm, dd] = ev.date.split("-");
  const open = (p: Photo) => {
    const k = photos.indexOf(p);
    if (k >= 0) setActive(k);
  };
  // kolase 3 foto; lalu foto besar + strip geser berisi SEMUA foto galeri
  const collage = n >= 3 ? pickCollage(photos) : null;

  return (
    <Section id="galeri" bg={GREEN} groups style={{ paddingBottom: u(56) }}>
      {envelopePhoto && (
        <EnterGroup>
          <PhotoEnvelope photo={envelopePhoto} names={names} tag={tag} />
        </EnterGroup>
      )}

      {collage && (
        <EnterGroup
          threshold={0.3}
          style={{ position: "relative", height: u(520), marginTop: u(70) }}
        >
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
            {quote[0]}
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
            {quote[1]}
          </p>
          <div data-a style={{ ["--d" as string]: "0.1s" }}>
            <Pic
              p={collage[0]}
              className="sm-dev"
              onClick={() => open(collage[0])}
              style={{ position: "absolute", left: u(150), top: 0, width: u(274), height: u(182) }}
              sizes="(max-width: 440px) 64vw, 560px"
            />
          </div>
          <div data-a style={{ ["--d" as string]: "0.2s" }}>
            <Pic
              p={collage[1]}
              className="sm-dev"
              onClick={() => open(collage[1])}
              style={{
                position: "absolute",
                left: u(6),
                top: u(277),
                width: u(157),
                height: u(232),
              }}
              sizes="(max-width: 440px) 37vw, 360px"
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
            <span>{side[0]}</span>
            <span>{side[1]}</span>
            <span>{side[2]}</span>
            <span>
              {dd}.{mm}.{yy.slice(2)}
            </span>
          </p>
          <div data-a style={{ ["--d" as string]: "0.3s" }}>
            <Pic
              p={collage[2]}
              className="sm-dev"
              onClick={() => open(collage[2])}
              style={{
                position: "absolute",
                left: u(249),
                top: u(237),
                width: u(175),
                height: u(272),
              }}
              sizes="(max-width: 440px) 41vw, 380px"
            />
          </div>
        </EnterGroup>
      )}

      {n > 0 && (
        <EnterGroup>
          <FrameSlider photos={photos} i={i} setI={setI} onOpen={setActive} />
        </EnterGroup>
      )}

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

/** Benang jahit putus-putus penghubung antar kartu kisah. */
function Thread() {
  return (
    <svg
      className="sm-thread"
      viewBox="0 0 40 46"
      style={{ display: "block", width: u(40), height: u(46), margin: "0 auto" }}
      aria-hidden
    >
      <path
        d="M20 0 C8 12 32 26 20 46"
        fill="none"
        stroke="rgb(236 230 214 / 0.7)"
        strokeWidth={1.4}
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Our Story: tiap kisah = kartu kertas krem berbingkai garis dengan penjepit
 * kertas (kiri/kanan bergantian, sedikit miring); tahun skrip besar marun,
 * judul serif miring, cerita; foto kisah (bila ada) sebagai polaroid kecil.
 * Antar kartu dihubungkan benang jahit putus-putus.
 */
export function SuratMarunLoveStory() {
  const { inv } = useInvitation();
  if (!isCouple(inv)) return null;
  const items = inv.data.loveStory;
  if (items.length === 0) return null;
  return (
    <Section id="loveStory" bg={GREEN} groups style={{ padding: `${u(50)} ${u(40)} ${u(56)}` }}>
      <EnterGroup>
        <h2 data-a style={txt(F.serif, 32, 1.2, { color: "#ece6d6" })}>
          Our Story
        </h2>
        <p
          data-a
          style={{
            ...txt(F.sans, 8, 1.4, { color: "rgb(236 230 214 / 0.75)", ls: 2.4 }),
            textTransform: "uppercase",
            marginTop: u(6),
          }}
        >
          How it all began
        </p>
      </EnterGroup>
      <div style={{ marginTop: u(26) }}>
        {items.map((it, k) => {
          const left = k % 2 === 0;
          return (
            // tiap kisah beranimasi saat ia sendiri terlihat: benang turun,
            // kartu diletakkan, penjepit menjepit, tahun ditulis
            <EnterGroup key={`${it.title}-${k}`} threshold={0.35}>
              {k > 0 && <Thread />}
              <div
                data-a="drop"
                style={{
                  position: "relative",
                  ...paperCard(),
                  outline: "1px solid rgb(120 90 80 / 0.35)",
                  outlineOffset: u(-7),
                  padding: `${u(26)} ${u(24)} ${u(24)}`,
                  textAlign: "center",
                  transform: `rotate(${left ? -1.2 : 1.2}deg)`,
                  ["--d" as string]: `${0.1 + Math.min(k, 3) * 0.25}s`,
                  ["--drop-r" as string]: left ? "-5deg" : "5deg",
                }}
              >
                <Paperclip
                  style={{
                    position: "absolute",
                    [left ? "left" : "right"]: u(14),
                    top: u(-14),
                    width: u(20),
                    height: u(58),
                  }}
                />
                {it.photo && (
                  <div
                    style={{
                      width: u(150),
                      margin: `0 auto ${u(14)}`,
                      padding: `${u(6)} ${u(6)} ${u(18)}`,
                      background: "#fbfaf6",
                      boxShadow: "0 2px 6px rgb(0 0 0 / 0.2)",
                      transform: `rotate(${left ? 2 : -2}deg)`,
                    }}
                  >
                    <Pic
                      p={it.photo}
                      style={{ width: "100%", aspectRatio: "1 / 1" }}
                      sizes="170px"
                    />
                  </div>
                )}
                {it.date && (
                  <p
                    className="sm-write"
                    style={txt(F.script, 30, 1.1, { color: "var(--inv-maroon)" })}
                  >
                    {it.date}
                  </p>
                )}
                <h3
                  style={{
                    ...txt(F.serif, 18, 1.25, { italic: true, color: "var(--inv-ink)" }),
                    marginTop: u(it.date ? 6 : 0),
                  }}
                >
                  {it.title}
                </h3>
                {it.text && (
                  <>
                    <span
                      aria-hidden
                      style={{
                        display: "block",
                        width: u(36),
                        height: 1,
                        background: "rgb(90 42 42 / 0.35)",
                        margin: `${u(10)} auto`,
                      }}
                    />
                    <p style={txt(F.sans, 10.5, 1.65, { color: "#4a4a44" })}>{it.text}</p>
                  </>
                )}
              </div>
            </EnterGroup>
          );
        })}
      </div>
    </Section>
  );
}

/**
 * Cerita (reuni & komunitas): judul "Our Story" yang sama dengan love story,
 * lalu satu kartu kertas berpenjepit berisi cerita kelompok.
 */
export function SuratMarunCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const st = inv.data.story;
  return (
    <Section id="cerita" bg={GREEN} groups style={{ padding: `${u(50)} ${u(40)} ${u(56)}` }}>
      <EnterGroup>
        <h2 data-a style={txt(F.serif, 32, 1.2, { color: "#ece6d6" })}>
          {st.title || "Our Story"}
        </h2>
        <p
          data-a
          style={{
            ...txt(F.sans, 8, 1.4, { color: "rgb(236 230 214 / 0.75)", ls: 2.4 }),
            textTransform: "uppercase",
            marginTop: u(6),
          }}
        >
          Where it all began
        </p>
      </EnterGroup>
      <EnterGroup threshold={0.3}>
        <div
          data-a="drop"
          style={{
            position: "relative",
            marginTop: u(26),
            ...paperCard(),
            outline: "1px solid rgb(120 90 80 / 0.35)",
            outlineOffset: u(-7),
            padding: `${u(30)} ${u(26)} ${u(28)}`,
            textAlign: "center",
            transform: "rotate(-1.2deg)",
            ["--d" as string]: "0.1s",
            ["--drop-r" as string]: "-5deg",
          }}
        >
          <Paperclip
            style={{ position: "absolute", left: u(14), top: u(-14), width: u(20), height: u(58) }}
          />
          <p
            style={{
              ...txt(F.sans, 11, 1.7, { color: "#4a4a44" }),
              whiteSpace: "pre-line",
              overflowWrap: "break-word",
            }}
          >
            {st.text}
          </p>
        </div>
      </EnterGroup>
    </Section>
  );
}
