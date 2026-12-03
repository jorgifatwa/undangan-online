"use client";
import { useAudio } from "../../_shared/runtime/audio";

/**
 * Kontrol tetap Kliping Merah: satu tombol musik bulat merah di kanan bawah —
 * ikon ▶ saat jeda, ❚❚ saat berputar. Saat berputar, cincin putus-putus di
 * sekelilingnya berputar pelan seperti piringan hitam sehingga statusnya jelas.
 * (Tab "Top" & "Read" dari referensi sengaja dihapus atas permintaan pemilik.)
 */
const SIZE = 42;

export function KlipingMerahFixedUi() {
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
        right: 14,
        bottom: 18,
        width: SIZE,
        height: SIZE,
        display: "grid",
        placeItems: "center",
        borderRadius: "50%",
        background: "var(--inv-red)",
        color: "var(--inv-cream, #e8e0d0)",
        boxShadow: "0 4px 12px rgb(0 0 0 / 0.25)",
        border: 0,
        padding: 0,
        cursor: available ? "pointer" : "default",
        opacity: available ? 1 : 0.5,
      }}
    >
      {/* cincin piringan hitam: berputar hanya saat musik main */}
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className={playing ? "km-spin" : undefined}
        style={{ position: "absolute", inset: 3, width: SIZE - 6, height: SIZE - 6 }}
      >
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="currentColor"
          strokeOpacity={playing ? 0.75 : 0.35}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
      </svg>
      {playing ? (
        <svg aria-hidden viewBox="0 0 24 24" width="16" height="16">
          <rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
          <rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
        </svg>
      ) : (
        <svg aria-hidden viewBox="0 0 24 24" width="16" height="16" style={{ marginLeft: 2 }}>
          <path
            d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l10.6-7.2c.6-.4.6-1.2 0-1.6L8.6 4c-.7-.5-1.6 0-1.6.8z"
            fill="currentColor"
          />
        </svg>
      )}
    </button>
  );
}
