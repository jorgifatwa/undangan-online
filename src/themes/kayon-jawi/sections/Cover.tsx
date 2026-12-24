"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import type { CoverProps } from "../../types";
import { IMG } from "../art/img";
import { Bird, Deco, IconMailOpen } from "../art/Ornaments";
import { F } from "../canvas";
import { numericDate } from "../date";

/**
 * Cover Kayon Jawi (sama dengan desain referensi): panggung kelir 9:16 —
 * bingkai gebyok berukir, blencong tergantung yang menyala, untaian melati
 * di kedua tiang, debog (batang pisang) di kaki. Di layar kelir: "Sugeng
 * Rawuh" beraksara Jawa, THE WEDDING OF, nama pasangan, tanggal, serta
 * bayangan gunungan & wayang Rama–Sinta. Di bawah: kartu Kepada Yth.
 *
 * Membuka (±4,3 s): kartu turun & memudar → gunungan berputar pergi → judul
 * memudar → kertas kelir memudar menampakkan pemandangan pagi (langit fajar,
 * Merapi berasap, candi, beringin, pendopo, taman) sementara bayangan wayang
 * menjadi wayang berwarna → kamera menyorot ke pendopo → layar gading →
 * isi undangan. Mode ringan tetap memutar urutan ini; reduced-motion: langsung terbuka.
 * Pemandangan baru dipasang saat tamu menyentuh layar / browser menganggur,
 * agar tidak berebut bandwidth dengan gambar cover (LCP).
 */
const OPEN_MS = 4300;
const SCENE_FILTER = "sepia(0.14) saturate(1.05) brightness(1.03)";

function pct(o: { l?: number; t?: number; r?: number; b?: number; w?: number; h?: number }) {
  const s: React.CSSProperties = { position: "absolute" };
  if (o.l !== undefined) s.left = `${o.l}%`;
  if (o.t !== undefined) s.top = `${o.t}%`;
  if (o.r !== undefined) s.right = `${o.r}%`;
  if (o.b !== undefined) s.bottom = `${o.b}%`;
  if (o.w !== undefined) s.width = `${o.w}%`;
  if (o.h !== undefined) s.height = `${o.h}%`;
  return s;
}

const BIRDS = [
  { top: 8, dur: 29.4, delay: -0.7, s: 1.18 },
  { top: 11.4, dur: 34.3, delay: -5.6, s: 1.1 },
  { top: 26.6, dur: 32.3, delay: -16, s: 0.65 },
];
const SMOKE = [0, 1, 2, 3, 4].map((i) => ({ dur: 8 + i * 1.3, delay: -i * 1.9, dx: 18 + i * 7 }));

/** Pemandangan pagi di balik kertas kelir. */
function Scene() {
  return (
    <>
      <Deco
        src={IMG.skyDawn}
        sizes="(max-width: 440px) 82vw, 360px"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 30%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          bottom: "55%",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {BIRDS.map((b, i) => (
          <div
            key={i}
            className="kj-bird"
            style={{
              top: `${b.top}%`,
              ["--dur" as string]: `${b.dur}s`,
              ["--delay" as string]: `${b.delay}s`,
              ["--s" as string]: b.s,
            }}
          >
            <Bird style={{ width: 24, height: 12 }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: "-20%", right: "-20%", bottom: "30%" }}>
        <div style={{ position: "relative" }}>
          <Deco src={IMG.merapiDay} sizes="480px" style={{ width: "100%" }} />
          <div style={{ position: "absolute", left: "84.7%", top: "37%", pointerEvents: "none" }}>
            {SMOKE.map((s, i) => (
              <span
                key={i}
                className="kj-smoke"
                style={{
                  ["--dur" as string]: `${s.dur}s`,
                  ["--delay" as string]: `${s.delay}s`,
                  ["--dx" as string]: `${s.dx}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          top: "45%",
          bottom: "20%",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          className="kj-mist"
          style={{
            top: "28%",
            left: "-20%",
            width: "60%",
            height: "21%",
            ["--dur" as string]: "36s",
            ["--delay" as string]: "-17.5s",
            ["--op" as string]: 0.44,
          }}
        />
        <div
          className="kj-mist"
          style={{
            top: "35%",
            left: "-12.6%",
            width: "78%",
            height: "19%",
            ["--dur" as string]: "35s",
            ["--delay" as string]: "-26.5s",
            ["--op" as string]: 0.43,
          }}
        />
      </div>
      <Deco
        src={IMG.candiDay}
        sizes="800px"
        style={{
          ...pct({ b: 8, l: 50, w: 220 }),
          maxWidth: "none",
          transform: "translateX(-50%)",
          filter: SCENE_FILTER,
        }}
      />
      <Deco
        src={IMG.beringinLeft}
        sizes="200px"
        className="kj-sway-slow"
        style={{ ...pct({ b: 4, l: -22, w: 46 }), filter: SCENE_FILTER }}
      />
      <Deco
        src={IMG.beringinRight}
        sizes="200px"
        className="kj-sway"
        style={{ ...pct({ b: 4, r: -22, w: 44 }), filter: SCENE_FILTER }}
      />
      <div style={{ ...pct({ b: 6, l: 50, w: 58 }), transform: "translateX(-50%)" }}>
        <div style={{ position: "relative" }}>
          <Deco
            src={IMG.pendopo}
            sizes="(max-width: 440px) 48vw, 220px"
            style={{ width: "100%", filter: SCENE_FILTER }}
          />
          <div
            className="kj-glow"
            style={{
              ...pct({ l: 50, t: 44, w: 56, h: 34 }),
              borderRadius: 9999,
              pointerEvents: "none",
              background:
                "radial-gradient(closest-side, rgb(255 214 130 / 0.75), rgb(255 190 90 / 0.25) 60%, transparent)",
            }}
          />
        </div>
      </div>
      <Deco
        src={IMG.taman}
        sizes="640px"
        style={{
          ...pct({ b: -6, l: 50, w: 180 }),
          maxWidth: "none",
          transform: "translateX(-50%)",
          filter: SCENE_FILTER,
        }}
      />
    </>
  );
}

export function KayonJawiCover({ onOpen, startMusic }: CoverProps) {
  const { inv, guestName } = useInvitation();
  const done = useRef(false);
  const [open, setOpen] = useState(false);
  const [scene, setScene] = useState(false);
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const { kicker, title } = useInvitationTitle();
  const date = numericDate(firstEvent(inv.data.events).date);

  // pasang pemandangan setelah cover tampil (menganggur) atau saat disentuh
  useEffect(() => {
    const on = () => setScene(true);
    const t = window.setTimeout(on, 1800);
    window.addEventListener("pointerdown", on, { once: true, passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointerdown", on);
    };
  }, []);

  const go = () => {
    if (done.current) return;
    done.current = true;
    startMusic();
    // urutan buka adalah inti tema → tetap diputar di mode ringan (hanya
    // opacity/transform); hanya reduced-motion yang langsung terbuka
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    setScene(true);
    setOpen(true);
    window.setTimeout(onOpen, OPEN_MS);
  };

  const shadow = (src: typeof IMG.wayangRama, cls: string, sd: string, alt?: boolean) => (
    <div className="kj-cv-shadow" style={{ ["--sd" as string]: sd }}>
      <Deco
        src={src}
        sizes="110px"
        className={alt ? `${cls} kj-wayang-alt` : cls}
        style={{ width: "100%" }}
      />
    </div>
  );

  return (
    <motion.div
      className={["kj-cv", "pointer-events-auto", open && "is-open"].filter(Boolean).join(" ")}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: "var(--inv-night)",
        containerType: "size",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
    >
      <div
        aria-hidden
        className="kj-flicker"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(80% 60% at 50% 38%, rgb(255 196 120 / 0.28) 0%, rgb(122 52 40 / 0.18) 45%, transparent 75%)",
        }}
      />
      <div className="kj-cv-stage" style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "-1%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ width: "min(100cqw, 56.25cqh - 84.375px)", containerType: "inline-size" }}>
            <div style={{ position: "relative", aspectRatio: "0.5625" }}>
              {/* layar kelir */}
              <div style={{ ...pct({ l: 8.98, t: 22.3, w: 82.02, h: 59.6 }), overflow: "hidden" }}>
                <div className="kj-cv-scene" style={{ position: "absolute", inset: 0 }}>
                  {scene && <Scene />}
                </div>
                <div className="kj-cv-paper" style={{ position: "absolute", inset: 0 }}>
                  <div style={{ position: "absolute", inset: 0, background: "#efe3c4" }} />
                  <div
                    className="kj-flicker"
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "radial-gradient(70% 55% at 50% 30%, #fffaf0 0%, #f8ecd0 45%, rgb(214 186 130 / 0) 100%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      opacity: 0.6,
                      backgroundImage:
                        "repeating-linear-gradient(0deg, rgb(150 120 70 / 0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(150 120 70 / 0.04) 0 1px, transparent 1px 4px)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      boxShadow: "inset 0 0 60px rgb(90 50 20 / 0.45)",
                    }}
                  />
                </div>
                {/* bayangan gunungan (berputar pergi saat dibuka) */}
                <div
                  style={{
                    ...pct({ l: 50, t: 53, w: 36 }),
                    transform: "translateX(-50%)",
                    perspective: 600,
                  }}
                >
                  <div className="kj-cv-kayon">
                    <div style={{ filter: "brightness(0) blur(1.2px)", opacity: 0.82 }}>
                      <Deco
                        src={IMG.gununganKulit}
                        sizes="160px"
                        className="kj-shadow-sway"
                        style={{ width: "100%" }}
                      />
                    </div>
                  </div>
                </div>
                <div style={pct({ b: -2, l: 2, w: 24 })}>
                  {shadow(IMG.wayangRama, "kj-wayang", "1.4s")}
                </div>
                <div style={pct({ b: -2, r: 2, w: 24 })}>
                  {shadow(IMG.wayangSinta, "kj-wayang", "1.55s", true)}
                </div>
                {/* judul */}
                <div
                  className="kj-cv-title"
                  style={{
                    ...pct({ l: 0, r: 0, t: 13 }),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: "0 16px",
                    textAlign: "center",
                  }}
                >
                  <span
                    lang="jv"
                    style={{
                      fontFamily: F.jawa,
                      fontSize: "min(13px, 3.25cqw)",
                      letterSpacing: "0.15em",
                      color: "var(--inv-accent)",
                    }}
                  >
                    ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ
                  </span>
                  <p
                    style={{
                      fontFamily: F.sans,
                      fontSize: "min(9px, 2.25cqw)",
                      letterSpacing: "0.45em",
                      textTransform: "uppercase",
                      color: "var(--inv-ink-2)",
                      marginTop: 4,
                    }}
                  >
                    {kicker}
                  </p>
                  <h1
                    style={{
                      fontFamily: F.serif,
                      fontWeight: 500,
                      fontSize: "min(2.3rem, 9.2cqw)",
                      lineHeight: 0.95,
                      color: "var(--inv-accent-3)",
                      textShadow: "0 1px 10px rgb(255 248 230 / 0.7)",
                      marginTop: 8,
                      overflowWrap: "break-word",
                    }}
                  >
                    {a && b ? (
                      <>
                        {a ? shortName(a) : ""}
                        <span
                          style={{
                            fontFamily: F.script,
                            fontSize: "min(2.5rem, 10cqw)",
                            color: "#8a6a1f",
                            margin: "0 6px",
                            verticalAlign: "middle",
                          }}
                        >
                          &amp;
                        </span>
                        {b ? shortName(b) : ""}
                      </>
                    ) : (
                      title
                    )}
                  </h1>
                  <p
                    style={{
                      fontFamily: F.serif,
                      fontSize: "min(13px, 3.25cqw)",
                      letterSpacing: "0.3em",
                      color: "var(--inv-accent)",
                      textShadow: "0 1px 8px rgb(255 248 230 / 0.8)",
                      marginTop: 8,
                    }}
                  >
                    {date}
                  </p>
                </div>
              </div>
              <Deco
                src={IMG.kelirFrame}
                priority
                sizes="(max-width: 440px) 100vw, 440px"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
              />
              {/* blencong tergantung + nyala */}
              <div style={pct({ l: 42.5, t: 19.5, w: 15 })}>
                <div
                  className="kj-hang"
                  style={{ position: "relative", width: "100%", animationDuration: "9s" }}
                >
                  <Deco src={IMG.blencong} sizes="72px" style={{ width: "100%" }} />
                  <span
                    className="kj-flame"
                    style={{
                      ...pct({ l: 94, t: 50, w: 46, h: 46 }),
                      borderRadius: 9999,
                      pointerEvents: "none",
                      background:
                        "radial-gradient(circle, rgb(255 236 170 / 0.95) 0%, rgb(255 190 90 / 0.45) 35%, rgb(255 160 60 / 0) 70%)",
                    }}
                  />
                </div>
              </div>
              {/* untaian melati di tiang */}
              <div style={pct({ l: 2.5, t: 17 })}>
                <div className="kj-hang" style={{ overflow: "hidden", height: 112, width: 14 }}>
                  <Deco src={IMG.roncenPanjang} sizes="28px" style={{ width: "100%" }} />
                </div>
              </div>
              <div style={pct({ r: 2.5, t: 17 })}>
                <div
                  className="kj-hang"
                  style={{ overflow: "hidden", height: 144, width: 14, animationDelay: "-2s" }}
                >
                  <Deco src={IMG.roncenPanjang} sizes="28px" style={{ width: "100%" }} />
                </div>
              </div>
              <Deco
                src={IMG.debog}
                sizes="(max-width: 440px) 170vw, 750px"
                style={{
                  ...pct({ b: 3, l: 50, w: 170 }),
                  maxWidth: "none",
                  transform: "translateX(-50%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <div
        className="kj-cv-veil"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 20,
          background: "var(--inv-paper)",
          pointerEvents: "none",
        }}
      />

      {/* kartu tamu */}
      <div
        className="kj-cv-card"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "3%",
          display: "flex",
          justifyContent: "center",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 300,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 16,
            border: "1px solid rgb(184 145 47 / 0.6)",
            background: "rgb(253 248 238 / 0.95)",
            padding: "12px 16px",
            textAlign: "center",
            boxShadow: "0 14px 36px -12px rgb(0 0 0 / 0.7)",
          }}
        >
          <p
            style={{
              fontFamily: F.sans,
              fontSize: 9,
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "var(--inv-ink-2)",
            }}
          >
            Kepada Yth.
          </p>
          <p
            style={{
              fontFamily: F.serif,
              fontWeight: 600,
              fontSize: 16,
              lineHeight: 1.25,
              color: "var(--inv-accent)",
              marginTop: 2,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {guestName || "Tamu Undangan"}
          </p>
          <button
            type="button"
            onClick={go}
            style={{
              marginTop: 10,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              minHeight: 42,
              padding: "0 20px",
              borderRadius: 9999,
              background: "var(--inv-accent)",
              color: "var(--inv-paper)",
              fontFamily: F.sans,
              fontWeight: 500,
              fontSize: 12,
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
              cursor: "pointer",
            }}
          >
            <IconMailOpen style={{ width: 14, height: 14 }} />
            Buka Undangan
          </button>
        </div>
      </div>
    </motion.div>
  );
}
