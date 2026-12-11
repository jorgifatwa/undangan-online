"use client";

import jsQR from "jsqr";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { CK } from "@/themes/_shared/runtime/CheckinPass";

/**
 * Halaman panitia (meja penerima tamu). Tampilan memakai token tema
 * (--inv-ck-* → token umum) yang dipasang halaman server di [data-inv-root].
 *  - scan QR tamu (kamera belakang, jsQR) → pop-up hasil: berhasil / sudah
 *    check-in (jam) / QR tidak dikenal
 *  - cari nama (tamu tanpa QR) + tambah tamu dadakan
 *  - daftar diperbarui tiap 10 dtk (beberapa HP panitia sekaligus)
 */
interface DeskGuest {
  key: string;
  name: string;
  group: string | null;
  kind: "PERSONAL" | "PAPER";
  self: boolean;
  desk: boolean;
  checkedInAt: string | null;
}
type Result =
  | { kind: "ok" | "already"; title: string; detail: string; guest: DeskGuest }
  | { kind: "error"; title: string; detail: string };

const REFRESH_MS = 10_000;
const SEARCH_LIMIT = 40;
/** QR yang sama terbaca lagi (masih di depan kamera) diabaikan selama ini. */
const SAME_QR_IGNORE_MS = 5000;
/** Pop-up berhasil menutup sendiri agar tamu berikutnya bisa langsung dipindai. */
const SUCCESS_CLOSE_MS = 2500;

const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
const formatTime = (iso: string) => timeFmt.format(new Date(iso)).replace(".", ":");
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new ApiError("Koneksi terputus. Periksa internet HP ini.", 0);
  }
  const j = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new ApiError(j.error ?? "Terjadi kesalahan. Coba lagi.", r.status);
  return j;
}

/** Isi QR → kunci tamu undangan ini; `other` = QR undangan lain. */
export function keyFromQr(text: string, slug: string): { key: string } | { other: true } | null {
  let u: URL;
  try {
    u = new URL(text);
  } catch {
    return null;
  }
  const segs = u.pathname.split("/").filter(Boolean);
  const s = segs[0] === "u" ? segs[1] : segs[0];
  const g = u.searchParams.get("g");
  if (!s || !g) return null;
  return s === slug ? { key: g } : { other: true };
}

function sourceLabel(g: DeskGuest) {
  if (g.desk) return "Tamu dadakan";
  if (g.group) return g.group;
  if (g.kind === "PAPER") return "Undangan cetak";
  return null;
}

// ── tampilan dasar bertema ───────────────────────────────────────────────────

const card: React.CSSProperties = {
  background: CK.card,
  color: CK.text,
  border: `1px solid ${CK.border}`,
  borderRadius: CK.radius,
};
const accentBtn: React.CSSProperties = {
  background: CK.accent,
  color: CK.accentText,
  borderRadius: `calc(${CK.radius} * 0.75)`,
};
const outlineBtn: React.CSSProperties = {
  border: `1px solid ${CK.border}`,
  borderRadius: `calc(${CK.radius} * 0.6)`,
};
const inputStyle: React.CSSProperties = {
  background: "transparent",
  color: "inherit",
  border: `1px solid ${CK.border}`,
  borderRadius: `calc(${CK.radius} * 0.6)`,
};
const STATUS = {
  ok: { bg: "#1f7a46", icon: "✓" },
  already: { bg: "#a1620a", icon: "!" },
  error: { bg: "#b42318", icon: "✕" },
} as const;

function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("animate-spin", className)} aria-hidden>
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        opacity=".25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-dvh"
      style={{ background: "var(--inv-ck-page, var(--inv-bg))", fontFamily: CK.body }}
    >
      {children}
    </div>
  );
}

function Title({ names, heading }: { names: string; heading: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] tracking-[0.2em] uppercase opacity-70">Penerima Tamu</p>
      <p
        className="truncate text-xl leading-tight"
        style={{ fontFamily: CK.title, color: CK.accent }}
        title={`${heading} ${names}`}
      >
        {names}
      </p>
    </div>
  );
}

// ── aplikasi ─────────────────────────────────────────────────────────────────

export function DeskApp({
  slug,
  names,
  heading,
  initial,
}: {
  slug: string;
  names: string;
  heading: string;
  initial: { authorized: boolean; viaAccount: boolean; pinSet: boolean };
}) {
  const [state, setState] = useState(initial);
  return state.authorized ? (
    <Desk
      slug={slug}
      names={names}
      heading={heading}
      viaAccount={state.viaAccount}
      onLoggedOut={() => setState({ authorized: false, viaAccount: false, pinSet: true })}
    />
  ) : (
    <PinScreen
      slug={slug}
      names={names}
      heading={heading}
      pinSet={state.pinSet}
      onIn={() => setState({ authorized: true, viaAccount: false, pinSet: true })}
    />
  );
}

function PinScreen({
  slug,
  names,
  heading,
  pinSet,
  onIn,
}: {
  slug: string;
  names: string;
  heading: string;
  pinSet: boolean;
  onIn: () => void;
}) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/api/checkin/${encodeURIComponent(slug)}/session`, {
        method: "POST",
        body: JSON.stringify({ pin }),
      });
      onIn();
    } catch (err) {
      setError((err as Error).message);
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <main className="grid min-h-dvh place-items-center p-5">
        <form onSubmit={submit} className="w-full max-w-sm p-6 text-center shadow-xl" style={card}>
          <p className="text-[11px] tracking-[0.2em] uppercase opacity-70">Penerima Tamu</p>
          <h1
            className="mt-1 text-3xl leading-tight"
            style={{ fontFamily: CK.title, color: CK.accent }}
          >
            {names}
          </h1>
          <p className="mt-1 text-sm opacity-75">{heading}</p>
          <div aria-hidden className="mx-auto my-4 h-px w-16" style={{ background: CK.line }} />
          {pinSet ? (
            <>
              <label htmlFor="desk-pin" className="text-sm">
                Masukkan PIN panitia (6 angka) dari pemilik acara.
              </label>
              <input
                id="desk-pin"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                placeholder="••••••"
                aria-invalid={!!error}
                className="mt-3 w-full px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none"
                style={inputStyle}
              />
              {error && (
                <p role="alert" className="mt-2 text-sm" style={{ color: STATUS.error.bg }}>
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy || pin.length !== 6}
                className="mt-4 flex w-full items-center justify-center gap-2 py-3 font-semibold disabled:opacity-50"
                style={accentBtn}
              >
                {busy && <Spinner className="size-4" />}
                Masuk
              </button>
            </>
          ) : (
            <p className="text-sm leading-relaxed opacity-80">
              PIN panitia belum diatur. Minta pemilik acara mengatur PIN di menu Check-in pada akun
              undangannya, lalu buka link ini lagi.
            </p>
          )}
        </form>
      </main>
    </Shell>
  );
}

// ── kamera ───────────────────────────────────────────────────────────────────

function useQrCamera(onCode: (text: string) => void) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onCodeRef = useRef(onCode);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const hint = ", atau cari nama tamu di bawah";

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(`Browser ini tidak bisa membuka kamera. Gunakan Chrome atau Safari${hint}.`);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
      } catch (err) {
        setError(
          (err as DOMException).name === "NotAllowedError"
            ? `Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser${hint}.`
            : `Kamera tidak bisa dibuka. Tutup aplikasi lain yang memakai kamera${hint}.`,
        );
        return;
      }
      if (stopped) return stream.getTracks().forEach((t) => t.stop());
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play().catch(() => {});
      let last = 0;
      const scan = (time: number) => {
        if (stopped) return;
        frame = requestAnimationFrame(scan);
        if (time - last < 120 || video.readyState < 2 || !ctx) return;
        last = time;
        // frame diperkecil: cukup untuk QR di depan kamera & ringan di HP lama
        const scale = Math.min(1, 640 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
        if (code?.data) onCodeRef.current(code.data);
      };
      frame = requestAnimationFrame(scan);
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return { videoRef, error };
}

function Scanner({ onCode, onStop }: { onCode: (t: string) => void; onStop: () => void }) {
  const { videoRef, error } = useQrCamera(onCode);
  return (
    <div className="relative overflow-hidden bg-black" style={{ borderRadius: CK.radius }}>
      {error ? (
        <p className="p-5 pr-24 text-sm leading-relaxed text-white/90">{error}</p>
      ) : (
        <>
          <video
            ref={videoRef}
            playsInline
            muted
            className="aspect-square w-full object-cover"
            data-desk-video
          />
          <div className="pointer-events-none absolute inset-[16%] rounded-2xl border-2 border-white/85 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
          <p className="pointer-events-none absolute inset-x-0 bottom-2 px-4 text-center text-xs leading-snug text-white/90">
            Arahkan QR ke dalam kotak. Tidak terbaca? Naikkan kecerahan layar tamu, atau cari
            namanya di bawah.
          </p>
        </>
      )}
      <button
        type="button"
        onClick={onStop}
        className="absolute top-3 right-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white"
      >
        Tutup kamera
      </button>
    </div>
  );
}

// ── pop-up hasil ─────────────────────────────────────────────────────────────

function ResultModal({
  result,
  onUndo,
  onClose,
}: {
  result: Result;
  onUndo: (g: DeskGuest) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const t = result.kind === "ok" ? window.setTimeout(onClose, SUCCESS_CLOSE_MS) : undefined;
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [result, onClose]);
  const st = STATUS[result.kind];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={result.title}
      data-desk-result={result.kind}
      className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden text-center shadow-2xl"
        style={card}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-6 pb-5" style={{ background: st.bg, color: "#fff" }}>
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-white/20 text-3xl font-bold">
            {st.icon}
          </div>
          <p className="mt-3 text-2xl leading-tight break-words" style={{ fontFamily: CK.title }}>
            {result.title}
          </p>
          <p className="mt-1 text-sm opacity-95">{result.detail}</p>
        </div>
        <div className="flex flex-col gap-2 p-4">
          {"guest" in result && result.guest.checkedInAt && (
            <button
              type="button"
              onClick={() => onUndo(result.guest)}
              className="py-2.5 text-sm"
              style={outlineBtn}
            >
              Batalkan check-in (salah orang)
            </button>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="py-3 font-semibold"
            style={accentBtn}
          >
            {result.kind === "ok" ? "Tamu berikutnya" : "Tutup"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── meja tamu ────────────────────────────────────────────────────────────────

function Desk({
  slug,
  names,
  heading,
  viaAccount,
  onLoggedOut,
}: {
  slug: string;
  names: string;
  heading: string;
  viaAccount: boolean;
  onLoggedOut: () => void;
}) {
  const base = `/api/checkin/${encodeURIComponent(slug)}`;
  const [guests, setGuests] = useState<DeskGuest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [query, setQuery] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // QR yang terbaca selama pop-up terbuka diabaikan (kamera masih melihat QR yang sama)
  const resultOpen = useRef(false);
  const lastScan = useRef({ key: "", at: 0 });
  useEffect(() => {
    resultOpen.current = result !== null;
  }, [result]);
  const closeResult = useCallback(() => {
    // QR di balik peringatan kemungkinan masih di depan kamera: beri waktu menjauhkannya
    lastScan.current.at = Date.now();
    setResult(null);
  }, []);

  const handleError = useCallback(
    (err: unknown) => {
      if ((err as ApiError).status === 401) onLoggedOut();
      return (err as Error).message;
    },
    [onLoggedOut],
  );

  const load = useCallback(async () => {
    if (document.hidden) return;
    try {
      const j = await api<{ guests: DeskGuest[] }>(base);
      setGuests(j.guests);
      setLoadError(null);
    } catch (err) {
      setLoadError(handleError(err));
    } finally {
      setLoaded(true);
    }
  }, [base, handleError]);

  useEffect(() => {
    const first = window.setTimeout(load, 0);
    const t = window.setInterval(load, REFRESH_MS);
    const onVis = () => !document.hidden && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [load]);

  const remember = (g: DeskGuest) =>
    setGuests((cur) =>
      cur.some((x) => x.key === g.key) ? cur.map((x) => (x.key === g.key ? g : x)) : [...cur, g],
    );

  const checkIn = async (body: { key: string } | { name: string }) => {
    setBusyKey("key" in body ? body.key : "__new");
    try {
      const j = await api<{ already: boolean; guest: DeskGuest }>(base, {
        method: "POST",
        body: JSON.stringify(body),
      });
      remember(j.guest);
      navigator.vibrate?.(j.already ? [70, 60, 70] : 70);
      setResult(
        j.already
          ? {
              kind: "already",
              title: j.guest.name,
              detail: `Sudah check-in pukul ${formatTime(j.guest.checkedInAt!)}.`,
              guest: j.guest,
            }
          : {
              kind: "ok",
              title: j.guest.name,
              detail:
                "name" in body
                  ? "Tamu dadakan ditambahkan & tercatat hadir."
                  : "Check-in berhasil. Selamat datang!",
              guest: j.guest,
            },
      );
      if ("name" in body) setQuery("");
    } catch (err) {
      navigator.vibrate?.([120, 60, 120]);
      setResult({ kind: "error", title: "Check-in gagal", detail: handleError(err) });
    } finally {
      setBusyKey(null);
    }
  };
  const checkInRef = useRef(checkIn);
  useEffect(() => {
    checkInRef.current = checkIn;
  });

  const onCode = useCallback(
    (text: string) => {
      if (resultOpen.current) return;
      const now = Date.now();
      if (text === lastScan.current.key && now - lastScan.current.at < SAME_QR_IGNORE_MS) return;
      lastScan.current = { key: text, at: now };
      resultOpen.current = true;
      const parsed = keyFromQr(text, slug);
      if (parsed && "key" in parsed) void checkInRef.current({ key: parsed.key });
      else {
        navigator.vibrate?.([120, 60, 120]);
        setResult({
          kind: "error",
          title: parsed ? "QR undangan lain" : "Bukan QR check-in",
          detail: parsed
            ? "QR ini untuk acara lain. Minta tamu membuka QR Check-in di undangan acara ini, atau cari namanya."
            : "Minta tamu membuka tombol QR di undangannya, atau cari namanya di bawah.",
        });
      }
    },
    [slug],
  );

  const undo = async (g: DeskGuest) => {
    try {
      await api(`${base}?key=${encodeURIComponent(g.key)}`, { method: "DELETE" });
      remember({ ...g, checkedInAt: null });
      setResult({
        kind: "already",
        title: g.name,
        detail: "Check-in dibatalkan.",
        guest: { ...g, checkedInAt: null },
      });
    } catch (err) {
      setResult({ kind: "error", title: "Gagal membatalkan", detail: handleError(err) });
    }
  };

  const logout = async () => {
    await api(`${base}/session`, { method: "DELETE" }).catch(() => {});
    onLoggedOut();
  };

  const arrived = useMemo(
    () =>
      guests
        .filter((g) => g.checkedInAt)
        .sort((a, b) => b.checkedInAt!.localeCompare(a.checkedInAt!)),
    [guests],
  );
  const q = norm(query);
  const matches = useMemo(() => {
    if (!q) return [];
    return guests
      .filter((g) => norm(g.name).includes(q))
      .sort(
        (a, b) =>
          Number(!norm(a.name).startsWith(q)) - Number(!norm(b.name).startsWith(q)) ||
          a.name.localeCompare(b.name, "id"),
      )
      .slice(0, SEARCH_LIMIT);
  }, [guests, q]);
  const exact = guests.some((g) => norm(g.name) === q);

  return (
    <Shell>
      <header
        className="sticky top-0 z-10 pt-[env(safe-area-inset-top)] backdrop-blur"
        style={{ background: CK.card, color: CK.text, borderBottom: `1px solid ${CK.border}` }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-3">
          <Title names={names} heading={heading} />
          <div className="ml-auto shrink-0 text-right">
            <p className="text-[11px] tracking-wider uppercase opacity-70">Sudah hadir</p>
            <p className="text-lg font-semibold" aria-live="polite" data-desk-count>
              {loaded ? (
                <>
                  {arrived.length}
                  <span className="text-sm font-normal opacity-70"> / {guests.length}</span>
                </>
              ) : (
                <Spinner className="ml-auto size-4" />
              )}
            </p>
          </div>
          {!viaAccount && (
            <button
              type="button"
              onClick={logout}
              className="shrink-0 px-2.5 py-1.5 text-xs"
              style={outlineBtn}
            >
              Keluar
            </button>
          )}
        </div>
      </header>

      <main
        className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-4 pb-16"
        style={{ color: CK.text }}
      >
        {loadError && (
          <p role="alert" className="rounded-lg bg-[#fdf1f1] p-3 text-sm text-[#9b1c1c]">
            {loadError}
          </p>
        )}

        {scanning ? (
          <Scanner onCode={onCode} onStop={() => setScanning(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setScanning(true)}
            className="flex items-center justify-center gap-3 py-5 text-lg font-semibold shadow-md active:scale-[0.99]"
            // cincin warna kartu: tetap terlihat di latar halaman gelap (Renda Rimba, Surat Marun)
            style={{
              ...accentBtn,
              boxShadow: `0 0 0 2px ${CK.card}, 0 6px 16px rgb(0 0 0 / 0.18)`,
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-6"
              aria-hidden
            >
              <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10" />
            </svg>
            Scan QR Tamu
          </button>
        )}

        <section className="p-4" style={card}>
          <label htmlFor="desk-search" className="text-sm font-semibold">
            Tamu tanpa QR? Cari namanya
          </label>
          <input
            id="desk-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nama tamu…"
            autoComplete="off"
            className="mt-2 w-full px-3 py-2.5 text-base outline-none"
            style={inputStyle}
          />
          {q && (
            <ul className="mt-2 divide-y" style={{ borderColor: CK.border }}>
              {matches.map((g) => (
                <li
                  key={g.key}
                  className="flex items-center gap-3 py-2.5"
                  style={{ borderColor: CK.border }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{g.name}</p>
                    {sourceLabel(g) && (
                      <p className="truncate text-xs opacity-65">{sourceLabel(g)}</p>
                    )}
                  </div>
                  {g.checkedInAt ? (
                    <span className="shrink-0 rounded-full bg-[#e6f4ea] px-2.5 py-1 text-xs font-medium text-[#1f6b3a]">
                      ✓ {formatTime(g.checkedInAt)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => checkIn({ key: g.key })}
                      disabled={busyKey !== null}
                      className="flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
                      style={accentBtn}
                    >
                      {busyKey === g.key && <Spinner className="size-3.5" />}
                      Check-in
                    </button>
                  )}
                </li>
              ))}
              {matches.length === 0 && (
                <li className="py-3 text-sm opacity-70">Tidak ada tamu dengan nama itu.</li>
              )}
            </ul>
          )}
          {q.length >= 2 && !exact && (
            <button
              type="button"
              onClick={() => checkIn({ name: query })}
              disabled={busyKey !== null}
              className="mt-3 flex w-full items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium disabled:opacity-50"
              style={{
                ...outlineBtn,
                borderStyle: "dashed",
                borderColor: CK.accent,
                color: CK.accent,
              }}
            >
              {busyKey === "__new" && <Spinner className="size-3.5" />}
              Tambah “{query.trim()}” sebagai tamu dadakan & check-in
            </button>
          )}
        </section>

        <section className="p-4" style={card}>
          <h2 className="text-sm font-semibold">Baru tiba</h2>
          {arrived.length === 0 ? (
            <p className="mt-2 text-sm opacity-70">
              {loaded ? "Belum ada tamu yang check-in." : "Memuat…"}
            </p>
          ) : (
            <ul className="mt-1 divide-y" data-desk-arrived>
              {arrived.slice(0, 8).map((g) => (
                <li
                  key={g.key}
                  className="flex items-center gap-3 py-2"
                  style={{ borderColor: CK.border }}
                >
                  <span className="w-12 shrink-0 text-sm tabular-nums opacity-70">
                    {formatTime(g.checkedInAt!)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{g.name}</p>
                    {sourceLabel(g) && (
                      <p className="truncate text-xs opacity-65">{sourceLabel(g)}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {result && <ResultModal result={result} onUndo={undo} onClose={closeResult} />}
    </Shell>
  );
}
