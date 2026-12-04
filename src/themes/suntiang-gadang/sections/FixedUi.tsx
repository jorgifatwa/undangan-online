"use client";

import { useAudio } from "../../_shared/runtime/audio";
import { CaranoMark, IconPause, IconPlay } from "../canvas";

/**
 * Tombol musik Suntiang Gadang (sama dengan referensi): bundar bersongket
 * berbingkai emas, carano samar berputar pelan di dalamnya, ikon jeda/putar
 * emas di tengah. Menempel di kanan bawah kolom undangan.
 */
export function SuntiangGadangFixedUi() {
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
      className="sg-songket pointer-events-auto absolute right-4 bottom-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--sg-gold)] shadow-[0_6px_20px_-6px_rgba(30,22,18,0.7)] disabled:opacity-50"
    >
      <span
        aria-hidden
        className={
          playing
            ? "sg-spin-slow absolute inset-1 flex items-center justify-center rounded-full bg-[rgb(var(--sg-black-rgb)/0.55)]"
            : "absolute inset-1 flex items-center justify-center rounded-full bg-[rgb(var(--sg-black-rgb)/0.55)]"
        }
      >
        <CaranoMark fill="#c9a227" className="h-5 w-auto opacity-50" />
      </span>
      {playing ? (
        <IconPause className="relative h-4 w-4 text-[var(--sg-gold-3)]" />
      ) : (
        <IconPlay className="relative ml-0.5 h-4 w-4 text-[var(--sg-gold-3)]" />
      )}
    </button>
  );
}
