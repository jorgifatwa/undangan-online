"use client";

import { useEffect, useRef, useState } from "react";

import { useAudio } from "../../_shared/runtime/audio";
import { IconPause, IconPlay, IconX } from "../art/Ornaments";
import { useNampanList, useScrollTick } from "../canvas";

/**
 * Tombol tetap Nampan Sangjit (sama dengan referensi):
 * - kiri bawah: kotak pernis bergaris emas berisi nomor nampan yang sedang
 *   dibaca + dua garis merah & merah muda; diketuk → daftar "Isi hantaran"
 *   (tautan ke tiap nampan, yang aktif berlatar merah).
 * - kanan bawah: tombol musik bundar merah (jeda/putar).
 */
const BOX: React.CSSProperties = {
  display: "flex",
  height: 48,
  width: 48,
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  border: "2px solid var(--ns-gold)",
  boxShadow: "0 8px 20px -6px rgb(0 0 0 / 0.9)",
  padding: 0,
  cursor: "pointer",
};

function NampanMenu() {
  const list = useNampanList();
  const [cur, setCur] = useState(0);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useScrollTick((vh) => {
    let k = 0;
    list.forEach((n, i) => {
      const el = document.getElementById(`inv-${n.id}`);
      if (el && el.getBoundingClientRect().top < vh * 0.5) k = i;
    });
    setCur((c) => (c === k ? c : k));
  });

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (list.length === 0) return null;
  const total = list.length;
  return (
    <div
      ref={wrap}
      className="pointer-events-auto"
      style={{ position: "absolute", left: 16, bottom: 20 }}
    >
      {open && (
        <nav
          aria-label="Isi hantaran"
          className="ns-font-body"
          style={{
            position: "absolute",
            bottom: 60,
            left: 0,
            maxHeight: "62svh",
            width: 230,
            overflowY: "auto",
            borderRadius: 14,
            border: "2px solid var(--ns-gold)",
            background: "#fbf3e6",
            padding: 8,
            boxShadow: "0 18px 40px -10px rgb(0 0 0 / 0.9)",
          }}
        >
          {list.map((n, i) => {
            const on = i === cur;
            return (
              <a
                key={n.id}
                href={`#inv-${n.id}`}
                aria-current={on || undefined}
                onClick={() => setOpen(false)}
                className="ns-menu-link"
                style={{
                  display: "flex",
                  minHeight: 44,
                  alignItems: "center",
                  gap: 12,
                  borderRadius: 9,
                  padding: "0 12px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  textDecoration: "none",
                  background: on ? "var(--ns-red)" : undefined,
                  color: on ? "#fff6e8" : "#35171a",
                }}
              >
                <span
                  className="ns-font-head"
                  style={{ width: 20, textAlign: "center", fontSize: 15, fontWeight: 400 }}
                >
                  {i + 1}
                </span>{" "}
                {n.label}
              </a>
            );
          })}
        </nav>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label={
          open
            ? "Tutup daftar nampan"
            : `Buka daftar nampan. Saat ini nampan ${cur + 1} dari ${total}`
        }
        onClick={() => setOpen((o) => !o)}
        style={{
          ...BOX,
          borderRadius: 12,
          background: "var(--ns-lacquer)",
          color: "var(--ns-gold-soft)",
        }}
      >
        {open ? (
          <IconX style={{ width: 20, height: 20 }} />
        ) : (
          <>
            <span className="ns-font-head" style={{ fontSize: 17, lineHeight: 1 }}>
              {cur + 1}
            </span>
            <span
              style={{
                marginTop: 4,
                height: 3,
                width: 24,
                borderRadius: 4,
                background: "var(--ns-red)",
              }}
            />
            <span
              style={{
                marginTop: 2,
                height: 3,
                width: 24,
                borderRadius: 4,
                background: "var(--ns-pink)",
              }}
            />
          </>
        )}
      </button>
    </div>
  );
}

function Music() {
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
        ...BOX,
        position: "absolute",
        right: 16,
        bottom: 20,
        borderRadius: 9999,
        background: "var(--ns-red)",
        color: "#fff6e8",
        cursor: available ? "pointer" : "default",
        opacity: available ? 1 : 0.5,
      }}
    >
      {playing ? (
        <IconPause style={{ width: 16, height: 16 }} />
      ) : (
        <IconPlay style={{ width: 16, height: 16, marginLeft: 2 }} />
      )}
    </button>
  );
}

export function NampanSangjitFixedUi() {
  return (
    <>
      <NampanMenu />
      <Music />
    </>
  );
}
