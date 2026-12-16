"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { CK } from "@/themes/_shared/runtime/CheckinPass";

/** Bagian bersama halaman panitia (meja tamu & kiosk): data, sumber data, gaya bertema, kamera. */
export interface DeskGuest {
  key: string;
  name: string;
  group: string | null;
  kind: "PERSONAL" | "PAPER";
  self: boolean;
  desk: boolean;
  checkedInAt: string | null;
}
export type Result =
  | { kind: "ok" | "already"; title: string; detail: string; guest: DeskGuest }
  | { kind: "error"; title: string; detail: string };

export const REFRESH_MS = 10_000;
export const SEARCH_LIMIT = 40;
/** QR yang sama terbaca lagi (masih di depan kamera) diabaikan selama ini. */
export const SAME_QR_IGNORE_MS = 5000;
/** Pop-up berhasil menutup sendiri agar tamu berikutnya bisa langsung dipindai. */
export const SUCCESS_CLOSE_MS = 2500;

const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
export const formatTime = (iso: string) => timeFmt.format(new Date(iso)).replace(".", ":");
export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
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
export function keyFromQr(
  text: string,
  slug: string,
): { key: string; name: string | null } | { other: true } | null {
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
  return s === slug ? { key: g, name: u.searchParams.get("to") } : { other: true };
}

export function sourceLabel(g: DeskGuest) {
  if (g.desk) return "Tamu dadakan";
  if (g.group) return g.group;
  if (g.kind === "PAPER") return "Undangan cetak";
  return null;
}

// ── sumber data: API sungguhan / demo dengan data contoh ────────────────────

export interface Backend {
  list(): Promise<DeskGuest[]>;
  checkIn(
    body: { key: string; name?: string | null } | { name: string },
  ): Promise<{ already: boolean; guest: DeskGuest }>;
  undo(key: string): Promise<void>;
  logout(): Promise<void>;
  /** Keluar dari mode kiosk: PIN panitia benar? (melempar ApiError bila salah) */
  verifyPin(pin: string): Promise<void>;
}

export function apiBackend(slug: string): Backend {
  const base = `/api/checkin/${encodeURIComponent(slug)}`;
  return {
    list: async () => (await api<{ guests: DeskGuest[] }>(base)).guests,
    checkIn: (body) =>
      api(base, {
        method: "POST",
        body: JSON.stringify("key" in body ? { key: body.key } : { name: body.name }),
      }),
    undo: async (key) => {
      await api(`${base}?key=${encodeURIComponent(key)}`, { method: "DELETE" });
    },
    logout: async () => {
      await api(`${base}/session`, { method: "DELETE" }).catch(() => {});
    },
    verifyPin: async (pin) => {
      await api(`${base}/session`, { method: "POST", body: JSON.stringify({ pin }) });
    },
  };
}

/** Slug undangan contoh: QR tombol demo di /preview/{tema}?checkin=1 memakai slug ini. */
export const DEMO_SLUG = "contoh";

function demoGuest(name: string, group: string | null, minutesAgo?: number): DeskGuest {
  return {
    key: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-demo`,
    name,
    group,
    kind: "PERSONAL",
    self: false,
    desk: false,
    checkedInAt:
      minutesAgo === undefined ? null : new Date(Date.now() - minutesAgo * 60_000).toISOString(),
  };
}

/** Demo: data contoh di memori — tidak ada yang tersimpan. */
export function demoBackend(): Backend {
  const guests: DeskGuest[] = [
    demoGuest("Budi Santoso", null),
    demoGuest("Tamu Contoh", null),
    demoGuest("Dewi Lestari", "Keluarga Mempelai Wanita", 12),
    demoGuest("Ahmad Fauzi", "Teman Kantor", 7),
    demoGuest("Rina Wulandari", "Teman Kantor"),
    demoGuest("Hendra Gunawan", "Alumni SMA 3", 3),
    demoGuest("Sri Rahayu", "Alumni SMA 3"),
    demoGuest("Bapak & Ibu Suryono", "Keluarga Mempelai Pria"),
    demoGuest("Putri Anggraini", null),
    demoGuest("Yoga Pratama", "Teman Kuliah"),
  ];
  const find = (key: string) => guests.find((g) => g.key === key);
  const wait = () => new Promise((r) => setTimeout(r, 250));
  return {
    list: async () => guests.map((g) => ({ ...g })),
    checkIn: async (body) => {
      await wait();
      if ("key" in body) {
        let g = find(body.key);
        // QR dari tombol demo di pratinjau tema: tamu baru dengan nama di QR
        if (!g && body.name) {
          g = { ...demoGuest(body.name, null), key: body.key };
          guests.push(g);
        }
        if (!g) throw new ApiError("QR tidak dikenal: tamu tidak ada di daftar.", 404);
        if (g.checkedInAt) return { already: true, guest: { ...g } };
        g.checkedInAt = new Date().toISOString();
        return { already: false, guest: { ...g } };
      }
      const name = body.name.trim().replace(/\s+/g, " ");
      if (name.length < 2) throw new ApiError("Nama tamu minimal 2 huruf.", 400);
      if (guests.some((g) => norm(g.name) === norm(name)))
        throw new ApiError(`"${name}" sudah ada di daftar. Cari namanya.`, 409);
      const g: DeskGuest = {
        ...demoGuest(name, null),
        desk: true,
        checkedInAt: new Date().toISOString(),
      };
      guests.push(g);
      return { already: false, guest: { ...g } };
    },
    undo: async (key) => {
      await wait();
      const g = find(key);
      if (g) g.checkedInAt = null;
    },
    logout: async () => {},
    verifyPin: async () => {},
  };
}

// ── tampilan dasar bertema ───────────────────────────────────────────────────

export const card: React.CSSProperties = {
  background: CK.card,
  color: CK.text,
  border: `1px solid ${CK.border}`,
  borderRadius: CK.radius,
};
export const accentBtn: React.CSSProperties = {
  background: CK.accent,
  color: CK.accentText,
  borderRadius: `calc(${CK.radius} * 0.75)`,
};
export const outlineBtn: React.CSSProperties = {
  border: `1px solid ${CK.border}`,
  borderRadius: `calc(${CK.radius} * 0.6)`,
};
export const inputStyle: React.CSSProperties = {
  background: "transparent",
  color: "inherit",
  border: `1px solid ${CK.border}`,
  borderRadius: `calc(${CK.radius} * 0.6)`,
};
export const STATUS = {
  ok: { bg: "#1f7a46", icon: "✓" },
  already: { bg: "#a1620a", icon: "!" },
  error: { bg: "#b42318", icon: "✕" },
} as const;

export function Spinner({ className }: { className?: string }) {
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

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-dvh"
      style={{ background: "var(--inv-ck-page, var(--inv-bg))", fontFamily: CK.body }}
    >
      {children}
    </div>
  );
}

export function Title({ names, heading }: { names: string; heading: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] tracking-[0.2em] uppercase opacity-70">Penerima Tamu</p>
      <p
        className="truncate text-xl leading-tight"
        style={{ fontFamily: CK.title, color: CK.titleColor }}
        title={`${heading} ${names}`}
      >
        {names}
      </p>
    </div>
  );
}

// ── kamera ───────────────────────────────────────────────────────────────────

/**
 * Kamera → jsQR. `facing`: kamera belakang untuk HP panitia, depan untuk
 * tablet kiosk. `hint` ditambahkan di pesan galat kamera.
 */
export function useQrCamera(
  onCode: (text: string) => void,
  facing: "environment" | "user" = "environment",
  hint = ", atau cari nama tamu di bawah",
) {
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

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(`Browser ini tidak bisa membuka kamera. Gunakan Chrome atau Safari${hint}.`);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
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
  }, [facing, hint]);

  return { videoRef, error };
}
