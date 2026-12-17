"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { ThemeAssetsProvider } from "@/themes/_shared/assets";
import { CardBacking, CK } from "@/themes/_shared/runtime/CheckinPass";
import { type LoadedCheckinSkin, loadCheckinSkin } from "@/themes/checkin-skins";
import type { CheckinSkin } from "@/themes/types";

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

/** Lebar kartu QR tamu di HP: ornamen kulit tema diukur untuk lebar ini. */
const SKIN_CARD_W = 360;
/** Lebar ubin QR di kartu HP: bingkai QR tema diukur untuk lebar ini. */
const SKIN_TILE_W = 240;
/** Pembesaran maksimum ornamen: lebih besar lagi menutupi teks & kamera. */
const SKIN_MAX_SCALE = 1.5;
const skinScale = (width: number) => Math.min(width / SKIN_CARD_W, SKIN_MAX_SCALE);

/** Lebar elemen (border-box), diperbarui saat layar berubah ukuran/orientasi. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Lapisan ornamen ukuran HP yang diperbesar `scale` kali, memenuhi induknya. */
function Scaled({ scale, children }: { scale: number; children: React.ReactNode }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0"
      style={{
        width: `${100 / scale}%`,
        height: `${100 / scale}%`,
        transform: `scale(${scale})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  );
}

/** Bahan kartu + ornamen tema seukuran kartu kiosk (kulit tema dibuat untuk HP). */
function KioskBacking({
  skin,
  width,
  children,
}: {
  skin: CheckinSkin;
  width: number;
  children?: React.ReactNode;
}) {
  if (!width) return null;
  return (
    <Scaled scale={skinScale(width)}>
      <CardBacking skin={skin}>{children}</CardBacking>
    </Scaled>
  );
}

/** Gaya huruf kulit tema tanpa ukuran/jarak (ukuran kiosk mengikuti layar). */
function typo(style?: CSSProperties): CSSProperties {
  if (!style) return {};
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { fontSize, lineHeight, margin, marginTop, marginBottom, ...rest } = style;
  return rest;
}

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
  skin,
  onClose,
}: {
  result: KioskResult;
  souvenir: boolean;
  skin: CheckinSkin;
  onClose: () => void;
}) {
  const [cardRef, cardW] = useWidth<HTMLDivElement>();
  const scale = skinScale(cardW);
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
        ref={cardRef}
        className="desk-pop relative w-full max-w-[min(92vw,720px)] text-center"
        style={{ color: CK.text }}
      >
        <KioskBacking skin={skin} width={cardW}>
          <div
            aria-hidden
            className="desk-timer absolute inset-x-0 bottom-0 h-[3px]"
            style={{ animationDuration: `${ms}ms`, background: CK.line }}
          />
        </KioskBacking>
        <div
          className="relative px-[6vmin]"
          style={{
            paddingTop: `calc(2vmin + ${(28 + (skin.padTop ?? 0)) * scale}px)`,
            paddingBottom: `calc(2vmin + ${32 * scale}px)`,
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
                style={{ fontFamily: CK.title, color: CK.titleColor, ...typo(skin.title) }}
              >
                Selamat datang,
              </p>
              <h2
                className="mt-[1vmin] text-[min(7vmin,52px)] leading-tight font-semibold [overflow-wrap:anywhere]"
                style={{ fontFamily: CK.name, ...typo(skin.name) }}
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
                style={{ fontFamily: CK.name, ...typo(skin.name) }}
              >
                {result.name ?? result.title}
              </h2>
              <p className="mt-[2.5vmin] text-[min(4.5vmin,32px)] leading-snug opacity-85">
                {result.detail}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Kiosk({
  slug,
  themeId,
  names,
  backend,
  pinSet,
  souvenir,
  onExit,
  onLoggedOut,
}: {
  slug: string;
  /** Tema undangan: kartu kiosk dibalut kulit kartu QR tema (bahan + ornamen). */
  themeId: string;
  names: string;
  backend: Backend;
  /** PIN belum diatur (pemilik tanpa PIN / demo): keluar cukup dengan konfirmasi. */
  pinSet: boolean;
  souvenir: boolean;
  onExit: () => void;
  onLoggedOut: () => void;
}) {
  const [result, setResult] = useState<KioskResult | null>(null);
  const [loaded, setLoaded] = useState<LoadedCheckinSkin | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadCheckinSkin(themeId)
      ?.then((l) => !cancelled && setLoaded(l))
      .catch(() => {
        /* gagal memuat chunk → kartu polos bertoken warna */
      });
    return () => {
      cancelled = true;
    };
  }, [themeId]);
  const skin = loaded?.skin ?? {};
  const [cardRef, cardW] = useWidth<HTMLDivElement>();
  const [camRef, camW] = useWidth<HTMLDivElement>();
  const scale = skinScale(cardW);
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
    <ThemeAssetsProvider assets={loaded?.assets}>
      <div
        className="fixed inset-0 overflow-hidden select-none"
        style={{ background: "var(--inv-ck-page, var(--inv-bg))", fontFamily: CK.body }}
        data-kiosk
      >
        {skin.Backdrop ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
            data-kiosk-backdrop
          >
            <skin.Backdrop />
          </div>
        ) : (
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at center, transparent 40%, rgb(0 0 0 / 0.28))",
            }}
          />
        )}
        <main className="relative flex h-full items-center justify-center px-[3vmin] py-[5vmin]">
          <div
            ref={cardRef}
            className="relative w-full max-w-[min(94vw,640px)] text-center"
            style={{ color: CK.text }}
            data-kiosk-card
          >
            <KioskBacking skin={skin} width={cardW} />
            <div
              className="relative flex flex-col items-center gap-[1.4vmin] px-[5vmin]"
              style={{
                paddingTop: `${(28 + (skin.padTop ?? 0)) * scale}px`,
                paddingBottom: `${34 * scale}px`,
              }}
            >
              <p
                className="text-[min(2.6vmin,18px)] tracking-[0.4em] uppercase"
                style={{ color: CK.titleColor, ...typo(skin.kickerStyle) }}
              >
                Selamat datang
              </p>
              <h1
                className="text-[min(7.5vmin,72px)] leading-[1.1]"
                style={{ fontFamily: CK.title, color: CK.titleColor, ...typo(skin.title) }}
              >
                {names}
              </h1>
              {skin.Divider && scale > 0 ? (
                // pemisah tema ukuran HP, diperbesar seperti ornamen kartunya
                <div aria-hidden className="-my-[1vmin] w-full" style={{ zoom: scale }}>
                  <skin.Divider />
                </div>
              ) : (
                <div aria-hidden className="h-px w-[14vmin]" style={{ background: CK.line }} />
              )}
              <div ref={camRef} className="relative w-[min(50vmin,520px,38vh)] shrink-0">
                <div
                  className="relative aspect-square w-full overflow-hidden bg-black/70 shadow-xl"
                  style={{
                    borderRadius: `calc(${CK.radius} * 1.4)`,
                    border: `1.5px solid ${CK.line}`,
                  }}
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
                      style={{
                        background: "linear-gradient(90deg, transparent, #fff, transparent)",
                      }}
                    />
                  )}
                </div>
                {skin.QrFrame && camW > 0 && (
                  <Scaled scale={camW / SKIN_TILE_W}>
                    <skin.QrFrame />
                  </Scaled>
                )}
              </div>
              <p className="mt-[1vmin] text-[min(3.8vmin,30px)] leading-snug">
                Arahkan QR undangan Anda ke kamera
              </p>
              <p className="max-w-[74%] text-[min(2.6vmin,17px)] leading-snug opacity-70">
                Belum terbaca? Naikkan kecerahan layar HP Anda, atau menuju penerima tamu.
              </p>
            </div>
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

        {result && <ResultView result={result} souvenir={souvenir} skin={skin} onClose={close} />}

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
                <button
                  type="submit"
                  className="mt-4 w-full py-2.5 font-semibold"
                  style={accentBtn}
                >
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
    </ThemeAssetsProvider>
  );
}
