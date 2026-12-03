"use client";

import { useAudio } from "../../_shared/runtime/audio";
import { Diamond, IconPause, IconPlay } from "../art/Ornaments";

/**
 * Tombol musik Kayon Jawi (sama dengan referensi): lingkaran gading bergaris
 * emas di kanan bawah, cincin putus-putus emas dengan belah ketupat di
 * puncaknya yang berputar pelan selama musik main; ikon jeda/putar marun.
 */
export function KayonJawiFixedUi() {
  const { playing, toggle, available, tracks } = useAudio();
  if (tracks.length === 0) return null;
  const label = !available ? "Musik belum tersedia" : playing ? "Jeda musik" : "Putar musik";
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!available}
      aria-label={label}
      aria-pressed={playing}
      title={label}
      className="pointer-events-auto"
      style={{
        position: "absolute",
        right: 16,
        bottom: 20,
        width: 48,
        height: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        border: "1px solid rgb(184 145 47 / 0.6)",
        background: "rgb(253 248 238 / 0.9)",
        boxShadow: "0 6px 20px -6px rgb(94 74 42 / 0.5)",
        padding: 0,
        cursor: available ? "pointer" : "default",
        opacity: available ? 1 : 0.5,
      }}
    >
      <span
        aria-hidden
        className={playing ? "kj-spin-slow" : undefined}
        style={{ position: "absolute", inset: 4 }}
      >
        <span
          style={{
            position: "relative",
            display: "block",
            width: "100%",
            height: "100%",
            borderRadius: 9999,
            border: "1px dashed rgb(184 145 47 / 0.6)",
          }}
        >
          <Diamond
            size={6}
            style={{ position: "absolute", top: -3, left: "50%", transform: "translateX(-50%)" }}
          />
        </span>
      </span>
      {playing ? (
        <IconPause
          style={{ position: "relative", width: 16, height: 16, color: "var(--inv-accent)" }}
        />
      ) : (
        <IconPlay
          style={{
            position: "relative",
            width: 16,
            height: 16,
            marginLeft: 2,
            color: "var(--inv-accent)",
          }}
        />
      )}
    </button>
  );
}
