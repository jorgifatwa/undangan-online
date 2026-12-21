"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { celebrantTitle, coupleTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";
import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { cn } from "@/lib/utils";

import type { CheckinPassInfo, CheckinSkin } from "../../types";
import { coupleNames } from "../format";
import { useInvitation } from "./context";

/**
 * QR CHECK-IN TAMU (Buku Tamu Digital) untuk SEMUA tema. Tampilan mengikuti
 * tema lewat token --inv-* & font tema (dialog dirender di dalam
 * [data-inv-root], bukan portal ke body).
 *  - link pribadi (?g= tamu/keluarga) → QR langsung
 *  - link grup / link umum → tamu mengetik nama → QR pribadi, diingat HP ini
 * Isi QR = link undangan tamu itu sendiri: dibuka kamera biasa → undangannya.
 * Tema bisa membalut kartu dengan bahan & ornamennya lewat `checkin` (CheckinSkin);
 * QR selalu di "ubin" terang tersendiri agar kartu boleh gelap/bertekstur.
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
  /** Warna judul "QR Check-in" (default: aksen). */
  titleColor: "var(--inv-ck-title-color, var(--inv-ck-accent, var(--inv-primary)))",
  /** Nama tamu di atas QR: harus mudah dibaca (tema berhuruf sambung bisa menimpanya). */
  name: "var(--inv-ck-font-name, var(--inv-ck-font-title, var(--inv-font-display)))",
  body: "var(--inv-ck-font-body, var(--inv-font-body))",
  radius: "var(--inv-ck-radius, var(--inv-radius))",
  /** Ubin QR (latar terang di belakang QR); transparan = latar kartu. */
  tile: "var(--inv-ck-tile, transparent)",
  tilePad: "var(--inv-ck-tile-pad, 0px)",
  /** Warna modul QR (harus gelap); bila tidak gelap dipakai warna judul/teks/hitam. */
  qr: "var(--inv-ck-qr, var(--inv-ck-text, var(--inv-surface-text)))",
  backdrop: "var(--inv-ck-backdrop, rgb(8 8 8 / 0.72))",
  /** Latar di sekeliling kartu pada gambar "Simpan QR". */
  exportBg: "var(--inv-ck-export-bg, var(--inv-bg, #f4efe8))",
};

// ── tombol QR di dalam undangan ─────────────────────────────────────────────

const CheckinOpenContext = createContext<(() => void) | null>(null);
export const CheckinOpenProvider = CheckinOpenContext.Provider;

/**
 * Membuka dialog QR dari section tema (tombol "QR Check-in" di dalam undangan).
 * null = Buku Tamu Digital tidak aktif → tema tidak menampilkan tombolnya.
 */
export function useCheckinOpen() {
  return useContext(CheckinOpenContext);
}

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
 * Warna QR: modul GELAP di atas latar TERANG agar mudah dipindai kamera mana
 * pun. Latar = ubin QR (atau latar kartu bila ubin transparan), modul = warna
 * ubin (--inv-ck-qr) / judul / teks kartu yang cukup gelap.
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
  const style = (sel: string) => {
    const el = card.querySelector<HTMLElement>(sel);
    return el ? getComputedStyle(el) : null;
  };
  const tile = style("[data-inv-checkin-tile]");
  const surface = style("[data-inv-checkin-surface]");
  const title = style("[data-inv-checkin-title]");
  const dark = [tile?.color, title?.color, getComputedStyle(card).color].find(
    (c) => c && (luminance(c) ?? 1) < 0.09,
  );
  const light = [tile?.backgroundColor, surface?.backgroundColor].find(
    (c) => c && (luminance(c) ?? 0) > 0.75,
  );
  return {
    dark: (dark && toHex(dark)) ?? fallback.dark,
    light: (light && toHex(light)) ?? fallback.light,
  };
}

// ── tombol melayang ─────────────────────────────────────────────────────────

export function QrIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden
      fill="none"
      stroke="currentColor"
    >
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
  skin = {},
  onClose,
}: {
  slug: string;
  info: CheckinPassInfo;
  skin?: CheckinSkin;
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
  // gambar kartu bertema (ornamen + nama + acara + QR) untuk "Simpan QR"
  const exportRef = useRef<HTMLDivElement | null>(null);
  const [card, setCard] = useState<{ file: File; url: string } | null>(null);
  const cardFile = card?.file ?? null;
  const cardUrl = card?.url ?? null;
  const meta = useEventMeta();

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
    if (view !== "pass" || !pass || !qr || card) return;
    let cancelled = false;
    let url: string | null = null;
    (async () => {
      const node = exportRef.current;
      if (!node) return;
      // font tema & semua gambar ornamen siap dulu, lalu tunggu animasi buka
      await document.fonts?.ready;
      await Promise.all(
        Array.from(node.querySelectorAll("img")).map((img) =>
          img.complete ? null : img.decode().catch(() => null),
        ),
      );
      await new Promise((r) => setTimeout(r, 350));
      if (cancelled) return;
      const { domToBlob } = await import("modern-screenshot");
      const blob = await domToBlob(node, { scale: 2, type: "image/png" });
      if (cancelled || !blob) return;
      url = URL.createObjectURL(blob);
      setCard({ file: new File([blob], fileName(pass), { type: "image/png" }), url });
    })().catch(() => {
      /* gagal menggambar kartu → tetap simpan QR polos */
    });
    return () => {
      cancelled = true;
    };
  }, [view, pass, qr, card]);

  // lepas blob URL kartu lama
  useEffect(() => () => void (cardUrl && URL.revokeObjectURL(cardUrl)), [cardUrl]);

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
      setCard(null);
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
    const href = cardUrl ?? qr;
    const file = cardFile ?? qrFile;
    if (!href || !pass) {
      e.preventDefault();
      return;
    }
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (!touch || !file || !navigator.canShare?.({ files: [file] })) return;
    e.preventDefault();
    navigator.share({ files: [file] }).catch((err: Error) => {
      if (err.name === "AbortError") return;
      const a = document.createElement("a");
      a.href = href;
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
    setCard(null);
    setView("form");
  };

  const btn: React.CSSProperties = {
    background: CK.accent,
    color: CK.accentText,
    borderRadius: `calc(${CK.radius} * 0.75)`,
    ...skin.button,
  };
  const note = "text-sm leading-relaxed opacity-80";
  const saveHref = cardUrl ?? qr ?? undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Check-in"
      data-inv-checkin
      className="inv-ck-fade pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center overflow-hidden p-5"
      style={{
        background: CK.backdrop,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
      onClick={onClose}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        className="inv-ck-pop relative w-full max-w-[360px] text-center outline-none"
        style={{ color: CK.text, fontFamily: CK.body }}
        onClick={(e) => e.stopPropagation()}
      >
        <CardBacking skin={skin} tag />

        <div
          className="relative max-h-[86dvh] overflow-y-auto px-6 pb-6"
          style={{ paddingTop: 28 + (skin.padTop ?? 0) }}
        >
          <CardHead skin={skin} meta={meta} tag />
          {intro && <p className={cn(note, "mb-3")}>{intro}</p>}

          {view === "loading" && <p className={note}>Memuat…</p>}

          {view === "offline" && (
            <>
              <p className={note}>
                QR belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.
              </p>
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
              <PassFace skin={skin} pass={pass} qr={qr} tag />
              <p className={cn(note, skin.QrFrame ? "mt-5" : "mt-3")}>
                Simpan QR ini (atau screenshot layar), lalu tunjukkan kepada penerima tamu saat tiba
                di lokasi acara.
              </p>
              <a
                href={saveHref}
                download={fileName(pass)}
                onClick={save}
                aria-disabled={!saveHref}
                data-inv-checkin-save={cardFile ? "card" : "qr"}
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

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full text-lg opacity-70 hover:opacity-100"
          style={skin.close}
        >
          ✕
        </button>
      </div>

      {/* salinan kartu untuk "Simpan QR": lebar tetap, tanpa tombol & batas
          tinggi, ornamen yang menjorok tetap masuk. Ada di layar (lazy-load
          gambar berjalan) tetapi tak terlihat; dilepas setelah gambar jadi. */}
      {view === "pass" && pass && qr && !cardFile && (
        <div
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 size-px overflow-hidden opacity-0"
        >
          <div
            ref={exportRef}
            style={{ width: EXPORT_W, padding: EXPORT_PAD, background: CK.exportBg }}
          >
            <div className="relative text-center" style={{ color: CK.text, fontFamily: CK.body }}>
              <CardBacking skin={skin} />
              <div className="relative px-6 pb-7" style={{ paddingTop: 28 + (skin.padTop ?? 0) }}>
                <CardHead skin={skin} meta={meta} />
                <PassFace skin={skin} pass={pass} qr={qr} fixed />
                <p className={cn(note, skin.QrFrame ? "mt-5" : "mt-3")}>
                  Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi acara.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const EXPORT_CARD_W = 360;
const EXPORT_PAD = "84px 64px 104px";
const EXPORT_W = EXPORT_CARD_W + 128;

/**
 * Bahan kartu (+ tekstur tema) dan ornamen tema; sama di dialog, gambar
 * "Simpan QR", dan mode kiosk (diperbesar). `children`: tambahan di dalam
 * bahan kartu (terpotong sudut kartu), mis. bilah waktu kiosk.
 */
export function CardBacking({
  skin,
  tag,
  children,
}: {
  skin: CheckinSkin;
  tag?: boolean;
  children?: React.ReactNode;
}) {
  const { Underlay, Ornaments } = skin;
  return (
    <>
      <div
        aria-hidden
        data-inv-checkin-surface={tag ? "" : undefined}
        className="absolute inset-0 overflow-hidden"
        style={{
          background: CK.card,
          borderRadius: CK.radius,
          border: `1px solid ${CK.border}`,
          boxShadow: "0 24px 60px rgb(0 0 0 / 0.45)",
          ...skin.card,
        }}
      >
        {Underlay && <Underlay />}
        {children}
      </div>
      {/* ornamen tema: boleh menjorok keluar kartu, di bawah isi */}
      {Ornaments && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Ornaments />
        </div>
      )}
    </>
  );
}

/** Kicker, judul "QR Check-in", pemisah, dan nama acara + tanggal. */
function CardHead({ skin, meta, tag }: { skin: CheckinSkin; meta: EventMeta; tag?: boolean }) {
  const { Divider } = skin;
  return (
    <>
      {skin.kicker && (
        <p
          className="mb-1 text-[11px] tracking-[0.28em] uppercase opacity-75"
          style={skin.kickerStyle}
        >
          {skin.kicker}
        </p>
      )}
      <p
        className="text-[30px] leading-tight"
        style={{ fontFamily: CK.title, color: CK.titleColor, ...skin.title }}
        data-inv-checkin-title={tag ? "" : undefined}
      >
        QR Check-in
      </p>
      {Divider ? (
        <Divider />
      ) : (
        <div aria-hidden className="mx-auto mt-2 mb-3 h-px w-16" style={{ background: CK.line }} />
      )}
      {meta && (
        <p
          className="mb-3 text-[12.5px] leading-snug tracking-[0.04em] opacity-80"
          data-inv-checkin-meta={tag ? "" : undefined}
        >
          {meta.title}
          {meta.date && (
            <>
              <br />
              {meta.date}
            </>
          )}
        </p>
      )}
    </>
  );
}

/** Nama tamu + ubin QR. `fixed`: lebar ubin tetap (gambar yang disimpan). */
function PassFace({
  skin,
  pass,
  qr,
  tag,
  fixed,
}: {
  skin: CheckinSkin;
  pass: Pass;
  qr: string | null;
  tag?: boolean;
  fixed?: boolean;
}) {
  const { QrFrame } = skin;
  return (
    <>
      <p
        className="text-xl font-semibold break-words"
        style={{ fontFamily: CK.name, ...skin.name }}
        data-inv-checkin-name={tag ? "" : undefined}
      >
        {pass.name}
      </p>
      <div
        data-inv-checkin-tile={tag ? "" : undefined}
        className={cn(
          "relative mx-auto",
          fixed ? "w-[240px]" : "w-[min(240px,66vw)]",
          QrFrame ? "mt-4" : "mt-3",
        )}
        style={{
          background: CK.tile,
          color: CK.qr,
          padding: CK.tilePad,
          borderRadius: `calc(${CK.radius} * 0.6)`,
        }}
      >
        <div
          className="grid aspect-square w-full place-items-center overflow-hidden"
          style={{ borderRadius: `calc(${CK.radius} * 0.4)` }}
        >
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qr}
              alt={tag ? `QR check-in untuk ${pass.name}` : ""}
              width={240}
              height={240}
              className="size-full"
              data-inv-checkin-qr={tag ? "" : undefined}
            />
          ) : (
            <span className="text-sm leading-relaxed opacity-80">Membuat QR…</span>
          )}
        </div>
        {QrFrame && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <QrFrame />
          </div>
        )}
      </div>
    </>
  );
}

type EventMeta = { title: string; date: string | null } | null;

/** "Pernikahan Nadia & Jorgi" + "Sabtu, 20 Desember 2026" untuk kepala kartu. */
function useEventMeta(): EventMeta {
  const { inv } = useInvitation();
  return useMemo(() => {
    const events = inv.data.events;
    const date = events.length > 0 ? eventDateLabel(firstEvent(events)) : null;
    if (isCouple(inv)) return { title: coupleTitle(inv.eventType, coupleNames(inv.data)), date };
    const c = inv.data.celebrant;
    return { title: celebrantTitle(inv.eventType, c.nickname ?? c.name, inv.data.occasion), date };
  }, [inv]);
}

/** State dialog QR (tombol melayang + tawaran setelah RSVP "Hadir"). */
export function useCheckinDialog() {
  const [state, setState] = useState<{ intro?: string; name?: string } | null>(null);
  const open = useCallback((o: { intro?: string; name?: string } = {}) => setState(o), []);
  const close = useCallback(() => setState(null), []);
  return { state, open, close };
}
