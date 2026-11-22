"use client";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "../../_shared/runtime/audio";
import { F } from "../canvas";
/**
 * Kontrol tetap Kliping Merah (seperti referensi): tab putih "Top", lingkaran
 * musik putih, dan tab "Read" (gulir otomatis), bertumpuk di kanan tengah.
 */
const SHADOW = "0 .5rem 1rem rgba(0,0,0,.15)";
const ICON = "#555";
const tab: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  width: 27,
  background: "#fff",
  boxShadow: SHADOW,
  color: ICON,
  fontFamily: F.sans,
  fontSize: 7,
  lineHeight: 1,
  border: 0,
  padding: 0,
  cursor: "pointer",
};
const Chevron = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden>
    <path
      d={up ? "M5 15l7-7 7 7" : "M5 9l7 7 7-7"}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export function KlipingMerahFixedUi() {
  const { playing, toggle, available, tracks } = useAudio();
  const [reading, setReading] = useState(false);
  const readRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!reading) return;
    const stop = () => setReading(false);
    const tick = () => {
      const end = document.documentElement.scrollHeight - innerHeight - 2;
      if (scrollY >= end) return stop();
      window.scrollBy({ top: 333, behavior: "smooth" });
    };
    // Tombol Read sendiri mengurus toggle lewat onClick; abaikan pointer di
    // atasnya agar klik yang menyalakan tidak langsung mematikan lagi.
    const onPointer = (e: Event) => {
      if (e.target instanceof Node && readRef.current?.contains(e.target)) return;
      stop();
    };
    tick();
    const id = window.setInterval(tick, 2000);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [reading]);
  return (
    <div
      className="pointer-events-auto"
      style={{
        position: "absolute",
        right: 7,
        top: "calc(50% + 5px)",
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0,
      }}
    >
      <button
        type="button"
        aria-label="Ke atas"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        style={{ ...tab, height: 39, gap: 7, borderRadius: "8px 1px 8px 1px" }}
      >
        <Chevron up />
        Top
      </button>
      {tracks.length > 0 && (
        <button
          type="button"
          onClick={toggle}
          disabled={!available}
          aria-label={!available ? "Musik belum tersedia" : playing ? "Jeda musik" : "Putar musik"}
          title={!available ? "Musik belum tersedia" : undefined}
          style={{
            display: "grid",
            placeItems: "center",
            width: 28,
            height: 28,
            margin: "12px 0 9px",
            borderRadius: "50%",
            background: "var(--inv-primary)",
            color: ICON,
            boxShadow: SHADOW,
            border: 0,
            padding: 0,
            cursor: "pointer",
            opacity: available ? 1 : 0.5,
          }}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" width="14" height="14" className="km-spin" aria-hidden>
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="2.6" fill="currentColor" />
              <path
                d="M12 5.5a6.5 6.5 0 0 1 6.5 6.5M12 18.5A6.5 6.5 0 0 1 5.5 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden>
              <path d="M3 9h4l5-4.5v15L7 15H3z" fill="currentColor" />
              <path
                d="M15.5 9.5l5 5m0-5l-5 5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      )}
      <button
        ref={readRef}
        type="button"
        aria-label={reading ? "Hentikan gulir otomatis" : "Gulir otomatis"}
        aria-pressed={reading}
        onClick={() => setReading((r) => !r)}
        style={{ ...tab, height: 46, gap: 4, borderRadius: "1px 1px 1px 8px" }}
      >
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          className={reading ? "km-spin-read" : undefined}
          aria-hidden
        >
          <path
            d="M19 8a8 8 0 0 0-14 .5M5 16a8 8 0 0 0 14-.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M5 4v4.5h4.5M19 20v-4.5h-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        Read
        <Chevron />
      </button>
    </div>
  );
}
