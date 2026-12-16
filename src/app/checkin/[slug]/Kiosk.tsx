"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { CK } from "@/themes/_shared/runtime/CheckinPass";

import {
  accentBtn,
  ApiError,
  type Backend,
  formatTime,
  inputStyle,
  keyFromQr,
  outlineBtn,
  SAME_QR_IGNORE_MS,
  STATUS,
  useQrCamera,
} from "./desk-shared";
import { exitFullscreen, FullscreenIcon, useFullscreen } from "./fullscreen";

/**
 * MODE KIOSK: tablet di meja penerima tamu, tamu memindai QR-nya sendiri di
 * kamera depan → "Selamat datang, {nama}" (+ "Silakan ambil souvenir" bila
 * diaktifkan) → siap untuk tamu berikutnya. Bertema seperti undangan; tamu
 * tidak bisa mengubah apa pun; keluar hanya dengan PIN panitia.
 */
const OK_MS = 3500;
/** "Sudah check-in" & galat tampil lebih lama agar panitia di dekatnya sempat membaca. */
const NOTICE_MS = 5000;
const COUNT_REFRESH_MS = 15_000;

interface KioskResult {
  kind: "ok" | "already" | "error";
  name?: string;
  title?: string;
  detail: string;
}

/** Pesan untuk TAMU (pesan API ditulis untuk panitia). */
function guestError(err: unknown): KioskResult {
  const { status, message } = err as ApiError;
  if (status === 400 && /undangan grup/i.test(message))
    return {
      kind: "error",
      title: "QR undangan grup",
      detail: "Silakan buat QR atas nama Anda di undangan, atau menuju penerima tamu.",
    };
  if (status === 404)
    return { kind: "error", title: "QR tidak dikenali", detail: "Silakan menuju penerima tamu." };
  if (!status)
    return { kind: "error", title: "Koneksi terputus", detail: "Silakan menuju penerima tamu." };
  return {
    kind: "error",
    title: "Check-in belum berhasil",
    detail: "Silakan menuju penerima tamu.",
  };
}

function ResultView({
  result,
  souvenir,
  onClose,
}: {
  result: KioskResult;
  souvenir: boolean;
  onClose: () => void;
}) {
  const ms = result.kind === "ok" ? OK_MS : NOTICE_MS;
  useEffect(() => {
    const t = window.setTimeout(onClose, ms);
    return () => window.clearTimeout(t);
  }, [result, onClose, ms]);
  const st = STATUS[result.kind];
  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label={result.name ?? result.title}
      data-kiosk-result={result.kind}
      className="desk-fade fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-[5vmin] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="desk-pop relative w-full max-w-[min(92vw,720px)] overflow-hidden px-[6vmin] pt-[7vmin] pb-[7vmin] text-center shadow-2xl"
        style={{
          background: CK.card,
          color: CK.text,
          border: `1px solid ${CK.border}`,
          borderRadius: `calc(${CK.radius} * 2)`,
        }}
      >
        <div
          aria-hidden
          className="mx-auto grid size-[14vmin] max-h-28 max-w-28 place-items-center rounded-full text-[7vmin] font-bold text-white shadow-lg"
          style={{ background: st.bg }}
        >
          {result.kind === "ok" ? (
            <svg
              viewBox="0 0 24 24"
              className="size-[55%]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : result.kind === "already" ? (
            "!"
          ) : (
            "✕"
          )}
        </div>
        {result.kind === "ok" ? (
          <>
            <p
              className="mt-[3vmin] text-[min(8vmin,60px)] leading-tight"
              style={{ fontFamily: CK.title, color: CK.titleColor }}
            >
              Selamat datang,
            </p>
            <h2
              className="mt-[1vmin] text-[min(7vmin,52px)] leading-tight font-semibold [overflow-wrap:anywhere]"
              style={{ fontFamily: CK.name }}
            >
              {result.name}
            </h2>
            <p className="mt-[3vmin] text-[min(4.2vmin,30px)] leading-snug opacity-85">
              Terima kasih telah hadir.
            </p>
            {souvenir && (
              <p
                className="mt-[1.5vmin] text-[min(5vmin,36px)] leading-snug font-semibold"
                style={{ color: CK.titleColor }}
              >
                Silakan ambil souvenir.
              </p>
            )}
          </>
        ) : (
          <>
            <h2
              className="mt-[4vmin] text-[min(7vmin,52px)] leading-tight font-semibold [overflow-wrap:anywhere]"
              style={{ fontFamily: CK.name }}
            >
              {result.name ?? result.title}
            </h2>
            <p className="mt-[2.5vmin] text-[min(4.5vmin,32px)] leading-snug opacity-85">
              {result.detail}
            </p>
          </>
        )}
        <div
          aria-hidden
          className="desk-timer absolute inset-x-0 bottom-0 h-[0.8vmin] min-h-1"
          style={{ animationDuration: `${ms}ms`, background: CK.line }}
        />
      </div>
    </div>
  );
}

export function Kiosk({
  slug,
  names,
  backend,
  pinSet,
  souvenir,
  onExit,
  onLoggedOut,
}: {
  slug: string;
  names: string;
  backend: Backend;
  /** PIN belum diatur (pemilik tanpa PIN / demo): keluar cukup dengan konfirmasi. */
  pinSet: boolean;
  souvenir: boolean;
  onExit: () => void;
  onLoggedOut: () => void;
}) {
  const [result, setResult] = useState<KioskResult | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const busy = useRef(false);
  const shown = useRef<KioskResult | null>(null);
  const lastScan = useRef({ key: "", at: 0 });
  const exitRef = useRef(false);
  useEffect(() => {
    exitRef.current = exitOpen;
  }, [exitOpen]);

  const loadCount = useCallback(async () => {
    try {
      setCount((await backend.list()).filter((g) => g.checkedInAt).length);
    } catch (err) {
      if ((err as ApiError).status === 401) onLoggedOut();
    }
  }, [backend, onLoggedOut]);
  useEffect(() => {
    const first = window.setTimeout(loadCount, 0);
    const t = window.setInterval(loadCount, COUNT_REFRESH_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [loadCount]);

  // Layar tablet tetap menyala selama kiosk berjalan (kunci lepas saat tab tersembunyi → ambil lagi)
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const take = async () => {
      try {
        if (document.visibilityState === "visible")
          lock = (await navigator.wakeLock?.request("screen")) ?? null;
      } catch {
        /* tidak didukung / ditolak */
      }
    };
    void take();
    document.addEventListener("visibilitychange", take);
    return () => {
      document.removeEventListener("visibilitychange", take);
      lock?.release().catch(() => {});
    };
  }, []);

  const show = (r: KioskResult) => {
    shown.current = r;
    setResult(r);
  };
  const close = useCallback(() => {
    // QR di balik pemberitahuan kemungkinan masih diacungkan: abaikan sebentar lagi
    if (shown.current && shown.current.kind !== "ok") lastScan.current.at = Date.now();
    shown.current = null;
    setResult(null);
  }, []);

  const onCode = useCallback(
    async (text: string) => {
      if (busy.current || shown.current || exitRef.current) return;
      const now = Date.now();
      if (text === lastScan.current.key && now - lastScan.current.at < SAME_QR_IGNORE_MS) return;
      lastScan.current = { key: text, at: now };
      const parsed = keyFromQr(text, slug);
      if (!parsed || !("key" in parsed)) {
        navigator.vibrate?.([120, 60, 120]);
        show({
          kind: "error",
          title: parsed ? "QR acara lain" : "Bukan QR undangan",
          detail: "Silakan buka QR Check-in di undangan acara ini, atau menuju penerima tamu.",
        });
        return;
      }
      busy.current = true;
      try {
        const j = await backend.checkIn({ key: parsed.key, name: parsed.name });
        if (j.already)
          show({
            kind: "already",
            name: j.guest.name,
            detail: `Sudah check-in pukul ${formatTime(j.guest.checkedInAt!)}.`,
          });
        else {
          show({ kind: "ok", name: j.guest.name, detail: "" });
          setCount((n) => (n === null ? n : n + 1));
        }
      } catch (err) {
        if ((err as ApiError).status === 401) return onLoggedOut();
        show(guestError(err));
      } finally {
        busy.current = false;
        lastScan.current.at = Date.now();
      }
    },
    [backend, slug, onLoggedOut],
  );

  const { videoRef, error } = useQrCamera(
    (t) => void onCode(t),
    "user",
    ", lalu muat ulang halaman ini",
  );
  const fullscreen = useFullscreen();

  const leave = () => {
    exitFullscreen();
    onExit();
  };
  const tryExit = async (value: string) => {
    setPinError(null);
    try {
      await backend.verifyPin(value);
      leave();
    } catch (err) {
      setPinError((err as Error).message);
      setPin("");
    }
  };

  const corners = [
    "left-[12%] top-[12%] border-l-[3px] border-t-[3px] rounded-tl-[2vmin]",
    "right-[12%] top-[12%] border-r-[3px] border-t-[3px] rounded-tr-[2vmin]",
    "left-[12%] bottom-[12%] border-b-[3px] border-l-[3px] rounded-bl-[2vmin]",
    "right-[12%] bottom-[12%] border-b-[3px] border-r-[3px] rounded-br-[2vmin]",
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none"
      style={{ background: "var(--inv-ck-page, var(--inv-bg))", fontFamily: CK.body }}
      data-kiosk
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgb(0 0 0 / 0.28))",
        }}
      />
      <main className="relative flex h-full items-center justify-center p-[3vmin]">
        <div
          className="flex max-h-full w-full max-w-[min(94vw,760px)] flex-col items-center gap-[2.2vmin] overflow-hidden px-[5vmin] py-[4vmin] text-center shadow-2xl"
          style={{
            background: CK.card,
            color: CK.text,
            border: `1px solid ${CK.border}`,
            borderRadius: `calc(${CK.radius} * 2)`,
          }}
        >
          <p
            className="text-[min(2.6vmin,18px)] tracking-[0.4em] uppercase"
            style={{ color: CK.titleColor }}
          >
            Selamat datang
          </p>
          <h1
            className="text-[min(8.5vmin,80px)] leading-[1.1]"
            style={{ fontFamily: CK.title, color: CK.titleColor }}
          >
            {names}
          </h1>
          <div aria-hidden className="h-px w-[14vmin]" style={{ background: CK.line }} />
          <div
            className="relative aspect-square w-[min(50vmin,520px)] shrink-0 overflow-hidden bg-black/70 shadow-xl"
            style={{ borderRadius: `calc(${CK.radius} * 1.4)`, border: `1.5px solid ${CK.line}` }}
          >
            {error ? (
              <p className="flex h-full items-center justify-center p-[5vmin] text-[min(3.4vmin,22px)] leading-relaxed text-white/90">
                {error}
              </p>
            ) : (
              // dicerminkan seperti cermin → tamu menggeser HP ke arah yang mereka kira
              <video
                ref={videoRef}
                playsInline
                muted
                className="size-full object-cover"
                style={{ transform: "scaleX(-1)" }}
                data-desk-video
              />
            )}
            {!error &&
              corners.map((pos) => (
                <span
                  key={pos}
                  aria-hidden
                  className={cn("pointer-events-none absolute h-[14%] w-[14%]", pos)}
                  style={{ borderColor: "#fff" }}
                />
              ))}
            {!error && (
              <span
                aria-hidden
                className="desk-scanline pointer-events-none absolute inset-x-[14%] h-[2px]"
                style={{ background: "linear-gradient(90deg, transparent, #fff, transparent)" }}
              />
            )}
          </div>
          <p className="text-[min(4.2vmin,32px)] leading-snug">
            Arahkan QR undangan Anda ke kamera
          </p>
          <p className="text-[min(2.6vmin,17px)] leading-snug opacity-70">
            Belum terbaca? Naikkan kecerahan layar HP Anda, atau menuju penerima tamu.
          </p>
        </div>
      </main>

      <p
        className="absolute bottom-[2.5vmin] left-[3vmin] rounded-full bg-black/35 px-3 py-1 text-[min(2.4vmin,15px)] text-white"
        aria-live="polite"
        data-kiosk-count
      >
        {count === null ? "…" : `${count} tamu telah hadir`}
      </p>
      {fullscreen.supported && !fullscreen.active && (
        <button
          type="button"
          onClick={fullscreen.toggle}
          className="absolute top-[2.5vmin] right-[2.5vmin] flex items-center gap-2 rounded-full bg-black/35 px-3.5 py-2 text-[min(2.4vmin,15px)] text-white backdrop-blur-sm"
        >
          <FullscreenIcon active={false} className="size-[1.1em]" />
          Layar penuh
        </button>
      )}
      <button
        type="button"
        onClick={() => setExitOpen(true)}
        aria-label="Keluar dari mode kiosk"
        className="absolute right-[2.5vmin] bottom-[2vmin] rounded-full bg-black/35 px-3 py-1 text-[min(2.4vmin,15px)] text-white opacity-60 hover:opacity-100"
      >
        Panitia
      </button>

      {result && <ResultView result={result} souvenir={souvenir} onClose={close} />}

      {exitOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
          onClick={() => setExitOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!pinSet) leave();
              else if (pin.length === 6) void tryExit(pin);
            }}
            className="w-full max-w-xs p-6 text-center"
            style={{
              background: CK.card,
              color: CK.text,
              border: `1px solid ${CK.border}`,
              borderRadius: CK.radius,
            }}
            data-kiosk-exit
          >
            <p className="text-base font-semibold">Keluar dari mode kiosk</p>
            {pinSet ? (
              <>
                <p className="mt-1 text-sm opacity-75">Masukkan PIN panitia.</p>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={6}
                  value={pin}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setPin(v);
                    if (v.length === 6) void tryExit(v);
                  }}
                  aria-label="PIN panitia"
                  className="mt-3 w-full px-3 py-3 text-center text-2xl tracking-[0.6em] outline-none"
                  style={inputStyle}
                />
                {pinError && (
                  <p role="alert" className="mt-2 text-sm" style={{ color: STATUS.error.bg }}>
                    {pinError}
                  </p>
                )}
              </>
            ) : (
              <button type="submit" className="mt-4 w-full py-2.5 font-semibold" style={accentBtn}>
                Keluar
              </button>
            )}
            <button
              type="button"
              onClick={() => setExitOpen(false)}
              className="mt-3 w-full py-2.5 text-sm"
              style={outlineBtn}
            >
              Batal
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
