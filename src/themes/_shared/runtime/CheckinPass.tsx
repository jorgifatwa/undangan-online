"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import type { CheckinPassInfo } from "../../types";

/**
 * QR CHECK-IN TAMU (Buku Tamu Digital) untuk SEMUA tema. Tampilan mengikuti
 * tema lewat token --inv-* & font tema (dialog dirender di dalam
 * [data-inv-root], bukan portal ke body).
 *  - link pribadi (?g= tamu/keluarga) → QR langsung
 *  - link grup / link umum → tamu mengetik nama → QR pribadi, diingat HP ini
 * Isi QR = link undangan tamu itu sendiri: dibuka kamera biasa → undangannya.
 */
interface Pass {
  name: string;
  key: string;
  /** Dibuat sendiri dari link grup/umum (boleh dibuat ulang). */
  self: boolean;
}

const NAME_MAX = 80;
const storageKey = (slug: string) => `udk-pass:${slug}`;

function readStored(slug: string): Pass | null {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey(slug)) ?? "null") as Partial<Pass> | null;
    return typeof v?.key === "string" && typeof v.name === "string"
      ? { key: v.key, name: v.name, self: true }
      : null;
  } catch {
    return null;
  }
}
function forgetStored(slug: string) {
  try {
    localStorage.removeItem(storageKey(slug));
  } catch {
    /* mode privat */
  }
}

function passLink(slug: string, pass: Pass) {
  const u = new URL(`/${slug}`, window.location.origin);
  u.searchParams.set("to", pass.name);
  u.searchParams.set("g", pass.key);
  return u.toString();
}
const fileName = (pass: Pass) => `QR Check-in - ${pass.name}.png`;

// ── warna: token --inv-ck-* (tema boleh menimpanya) → token umum tema ──────
//
// Beberapa tema memakai token umum untuk keperluan lain (mis. Kliping Merah:
// --inv-primary putih untuk tombol musik), jadi dialog memakai token sendiri
// yang jatuh ke token umum bila tema tidak mengaturnya.
export const CK = {
  card: "var(--inv-ck-card, var(--inv-surface))",
  text: "var(--inv-ck-text, var(--inv-surface-text))",
  accent: "var(--inv-ck-accent, var(--inv-primary))",
  accentText: "var(--inv-ck-accent-text, var(--inv-primary-text))",
  line: "var(--inv-ck-line, var(--inv-accent))",
  border: "var(--inv-ck-border, var(--inv-border))",
  title: "var(--inv-ck-font-title, var(--inv-font-display))",
  /** Nama tamu di atas QR: harus mudah dibaca (tema berhuruf sambung bisa menimpanya). */
  name: "var(--inv-ck-font-name, var(--inv-ck-font-title, var(--inv-font-display)))",
  body: "var(--inv-ck-font-body, var(--inv-font-body))",
  radius: "var(--inv-ck-radius, var(--inv-radius))",
};

/** rgb(a) yang SUDAH dirender → luminans (null bila transparan). */
function luminance(color: string): number | null {
  const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/.exec(color);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  if (a < 0.6) return null;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => {
    const c = parseFloat(h) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Warna QR mengikuti dialog (warna aksen di atas latar kartu), tapi tetap
 * modul GELAP di atas latar TERANG agar mudah dipindai kamera mana pun.
 */
function qrColors(card: HTMLElement | null) {
  const fallback = { dark: "#1a1a1a", light: "#ffffff" };
  if (!card) return fallback;
  const toHex = (c: string) => {
    const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c);
    return m
      ? "#" + [m[1], m[2], m[3]].map((v) => Math.round(+v).toString(16).padStart(2, "0")).join("")
      : null;
  };
  const cs = getComputedStyle(card);
  const title = card.querySelector<HTMLElement>("[data-inv-checkin-title]");
  const darkCandidates = [title ? getComputedStyle(title).color : "", cs.color];
  const dark = darkCandidates.find((c) => (luminance(c) ?? 1) < 0.09);
  const bg = cs.backgroundColor;
  return {
    dark: (dark && toHex(dark)) ?? fallback.dark,
    light: ((luminance(bg) ?? 0) > 0.75 && toHex(bg)) || fallback.light,
  };
}

// ── tombol melayang ─────────────────────────────────────────────────────────

function QrIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor">
      <rect x="3.5" y="3.5" width="6" height="6" rx="1" strokeWidth="1.6" />
      <rect x="14.5" y="3.5" width="6" height="6" rx="1" strokeWidth="1.6" />
      <rect x="3.5" y="14.5" width="6" height="6" rx="1" strokeWidth="1.6" />
      <path
        d="M14.5 14.5h2.5v2.5M20.5 14.5v.01M14.5 20.5h.01M17.5 20.5h3v-3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M6.5 6.5h.01M17.5 6.5h.01M6.5 17.5h.01" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Tombol "QR" di atas tombol musik (kanan bawah kolom undangan). */
export function CheckinButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="QR check-in"
      data-inv-checkin-button
      className="pointer-events-auto absolute right-4 bottom-[76px] grid size-11 place-items-center rounded-full shadow-lg transition-transform active:scale-95"
      style={{ background: CK.card, color: CK.accent, border: `1.5px solid ${CK.accent}` }}
    >
      <QrIcon className="size-[22px]" />
    </button>
  );
}

// ── dialog ──────────────────────────────────────────────────────────────────

type View = "loading" | "form" | "pass" | "offline";

export function CheckinPassDialog({
  slug,
  info,
  intro,
  suggestedName = "",
  onClose,
}: {
  slug: string;
  info: CheckinPassInfo;
  /** Dibuka setelah RSVP "Hadir": ucapan terima kasih di atas QR. */
  intro?: string;
  suggestedName?: string;
  onClose: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<View>(info.pass ? "pass" : "loading");
  const [pass, setPass] = useState<Pass | null>(info.pass ? { ...info.pass, self: false } : null);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState(suggestedName.slice(0, NAME_MAX));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);

  // Link grup/umum: QR yang pernah dibuat di HP ini masih berlaku?
  useEffect(() => {
    if (info.pass) return;
    let cancelled = false;
    (async () => {
      const stored = readStored(slug);
      if (!stored) {
        if (!cancelled) setView("form");
        return;
      }
      try {
        const r = await fetch(
          `/api/u/${encodeURIComponent(slug)}/checkin?g=${encodeURIComponent(stored.key)}`,
          { cache: "no-store" },
        );
        if (cancelled) return;
        if (r.status === 404) {
          // dihapus pemilik → QR lama akan ditolak di meja tamu: buat baru
          forgetStored(slug);
          setView("form");
          return;
        }
      } catch {
        /* offline: QR tersimpan tetap ditampilkan */
      }
      if (cancelled) return;
      setPass(stored);
      setView("pass");
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, info.pass, attempt]);

  useEffect(() => {
    if (!pass) return;
    let cancelled = false;
    const color = qrColors(cardRef.current);
    import("qrcode")
      .then(async (QRCode) => {
        const url = await QRCode.toDataURL(passLink(slug, pass), {
          errorCorrectionLevel: "M",
          margin: 2,
          width: 640,
          color,
        });
        if (cancelled) return;
        setQr(url);
        const blob = await (await fetch(url)).blob();
        if (!cancelled) setQrFile(new File([blob], fileName(pass), { type: "image/png" }));
      })
      .catch(() => !cancelled && setView("offline"));
    return () => {
      cancelled = true;
    };
  }, [pass, slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    cardRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/u/${encodeURIComponent(slug)}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, g: info.groupKey ?? undefined }),
      });
      const j = (await r.json().catch(() => ({}))) as {
        name?: string;
        key?: string;
        error?: string;
      };
      if (!r.ok || !j.key || !j.name) throw new Error(j.error ?? "QR gagal dibuat. Coba lagi.");
      const created = { name: j.name, key: j.key, self: true };
      try {
        localStorage.setItem(storageKey(slug), JSON.stringify({ name: j.name, key: j.key }));
      } catch {
        /* mode privat: QR tetap tampil, hanya tidak diingat */
      }
      setQr(null);
      setQrFile(null);
      setPass(created);
      setView("pass");
    } catch (err) {
      setError(err instanceof TypeError ? "Koneksi terputus. Coba lagi." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  // HP: lembar bagikan → "Simpan Gambar" (browser dalam-aplikasi seperti WhatsApp
  // sering tidak bisa mengunduh); selain itu tautan mengunduh PNG.
  const save = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!qr || !pass) {
      e.preventDefault();
      return;
    }
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (!touch || !qrFile || !navigator.canShare?.({ files: [qrFile] })) return;
    e.preventDefault();
    navigator.share({ files: [qrFile] }).catch((err: Error) => {
      if (err.name === "AbortError") return;
      const a = document.createElement("a");
      a.href = qr;
      a.download = fileName(pass);
      a.click();
    });
  };

  const redo = () => {
    forgetStored(slug);
    setName("");
    setPass(null);
    setQr(null);
    setQrFile(null);
    setView("form");
  };

  const btn: React.CSSProperties = {
    background: CK.accent,
    color: CK.accentText,
    borderRadius: `calc(${CK.radius} * 0.75)`,
  };
  const note = "text-sm leading-relaxed opacity-80";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Check-in"
      data-inv-checkin
      className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center p-5"
      style={{ background: "rgb(0 0 0 / 0.55)", backdropFilter: "blur(2px)" }}
      onClick={onClose}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        className="relative max-h-[92dvh] w-full max-w-[360px] overflow-y-auto px-6 pt-7 pb-6 text-center shadow-2xl outline-none"
        style={{
          background: CK.card,
          color: CK.text,
          borderRadius: CK.radius,
          border: `1px solid ${CK.border}`,
          fontFamily: CK.body,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full text-lg opacity-70 hover:opacity-100"
        >
          ✕
        </button>
        <p
          className="text-[30px] leading-tight"
          style={{ fontFamily: CK.title, color: CK.accent }}
          data-inv-checkin-title
        >
          QR Check-in
        </p>
        <div aria-hidden className="mx-auto mt-2 mb-3 h-px w-16" style={{ background: CK.line }} />
        {intro && <p className={cn(note, "mb-3")}>{intro}</p>}

        {view === "loading" && <p className={note}>Memuat…</p>}

        {view === "offline" && (
          <>
            <p className={note}>QR belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.</p>
            <button
              type="button"
              className="mt-4 w-full py-3 text-sm font-semibold"
              style={btn}
              onClick={() => {
                setView("loading");
                setAttempt((n) => n + 1);
              }}
            >
              Coba lagi
            </button>
          </>
        )}

        {view === "form" && (
          <form onSubmit={create}>
            <p className={note}>
              {info.groupKey ? "Undangan ini dibagikan untuk beberapa tamu. " : ""}
              Tuliskan nama Anda untuk membuat QR check-in pribadi, lalu tunjukkan kepada penerima
              tamu saat tiba di lokasi acara.
            </p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX}
              placeholder="Nama Anda"
              aria-label="Nama Anda"
              autoComplete="name"
              className="mt-4 w-full px-4 py-3 text-base outline-none"
              style={{
                background: "transparent",
                color: "inherit",
                border: `1px solid ${CK.border}`,
                borderRadius: `calc(${CK.radius} * 0.75)`,
              }}
            />
            {error && (
              <p role="alert" className="mt-2 text-sm" style={{ color: "#c0392b" }}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || name.trim().length < 2}
              className="mt-4 w-full py-3 text-sm font-semibold disabled:opacity-50"
              style={btn}
            >
              {busy ? "Membuat QR…" : "Buat QR"}
            </button>
          </form>
        )}

        {view === "pass" && pass && (
          <>
            <p
              className="text-xl font-semibold break-words"
              style={{ fontFamily: CK.name }}
              data-inv-checkin-name
            >
              {pass.name}
            </p>
            <div
              className="mx-auto mt-3 grid aspect-square w-[min(240px,70vw)] place-items-center overflow-hidden"
              style={{ borderRadius: `calc(${CK.radius} * 0.6)` }}
            >
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qr}
                  alt={`QR check-in untuk ${pass.name}`}
                  width={240}
                  height={240}
                  className="size-full"
                  data-inv-checkin-qr
                />
              ) : (
                <span className={note}>Membuat QR…</span>
              )}
            </div>
            <p className={cn(note, "mt-3")}>
              Simpan QR ini (atau screenshot layar), lalu tunjukkan kepada penerima tamu saat tiba
              di lokasi acara.
            </p>
            <a
              href={qr ?? undefined}
              download={fileName(pass)}
              onClick={save}
              aria-disabled={!qr}
              className="mt-4 block w-full py-3 text-sm font-semibold no-underline"
              style={btn}
            >
              Simpan QR
            </a>
            {pass.self && (
              <button type="button" onClick={redo} className="mt-3 text-sm underline opacity-75">
                Bukan nama Anda? Buat ulang
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** State dialog QR (tombol melayang + tawaran setelah RSVP "Hadir"). */
export function useCheckinDialog() {
  const [state, setState] = useState<{ intro?: string; name?: string } | null>(null);
  const open = useCallback((o: { intro?: string; name?: string } = {}) => setState(o), []);
  const close = useCallback(() => setState(null), []);
  return { state, open, close };
}
