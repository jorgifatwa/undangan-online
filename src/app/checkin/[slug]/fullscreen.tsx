"use client";

import { useEffect, useState } from "react";

import { CK } from "@/themes/_shared/runtime/CheckinPass";

/**
 * Layar penuh tanpa bar browser. Android, iPad & komputer: lewat ketukan.
 * iPhone Safari tidak mendukungnya → halaman ditambahkan ke Layar Utama
 * (manifest.webmanifest di rute ini), lihat InstallHint.
 */
type FsDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void>;
};
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

const fsElement = () =>
  document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement ?? null;

export function enterFullscreen() {
  const el = document.documentElement as FsEl;
  const req = el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el);
  return req ? Promise.resolve(req()).catch(() => {}) : Promise.resolve();
}

export function exitFullscreen() {
  const doc = document as FsDoc;
  if (!fsElement()) return;
  const exit = doc.exitFullscreen?.bind(doc) ?? doc.webkitExitFullscreen?.bind(doc);
  if (exit) Promise.resolve(exit()).catch(() => {});
}

/** Dibuka dari Layar Utama (tanpa bar browser sama sekali). */
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function useFullscreen() {
  const [state, setState] = useState({ supported: false, active: false, standalone: false });
  useEffect(() => {
    const doc = document as FsDoc;
    const read = () =>
      setState({
        supported: Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled),
        active: fsElement() !== null,
        standalone: isStandalone(),
      });
    const t = window.setTimeout(read, 0);
    document.addEventListener("fullscreenchange", read);
    document.addEventListener("webkitfullscreenchange", read);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("fullscreenchange", read);
      document.removeEventListener("webkitfullscreenchange", read);
    };
  }, []);
  const toggle = () => (state.active ? exitFullscreen() : void enterFullscreen());
  return { ...state, toggle };
}

export function FullscreenIcon({ active, className }: { active: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "size-4"}
      aria-hidden
    >
      {active ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      ) : (
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      )}
    </svg>
  );
}

/** iPhone (tanpa API layar penuh): cara menghilangkan bar Safari, sampai dibuka dari Layar Utama. */
export function InstallHint() {
  const { supported, standalone } = useFullscreen();
  const [hidden, setHidden] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(
      () => setIos(/iP(hone|od|ad)/.test(navigator.userAgent) || navigator.maxTouchPoints > 1),
      0,
    );
    return () => window.clearTimeout(t);
  }, []);
  if (!ios || supported || standalone || hidden) return null;
  return (
    <div
      className="flex items-start gap-3 p-4 text-sm"
      style={{
        background: CK.card,
        color: CK.text,
        border: `1px solid ${CK.border}`,
        borderRadius: CK.radius,
      }}
      data-desk-install-hint
    >
      <FullscreenIcon active={false} className="mt-0.5 size-5 shrink-0" />
      <p className="min-w-0 flex-1 leading-relaxed">
        <strong>Layar penuh di iPhone:</strong> ketuk tombol Bagikan di Safari, pilih{" "}
        <strong>Tambahkan ke Layar Utama</strong>, lalu buka &ldquo;Penerima Tamu&rdquo; dari Layar
        Utama. Halaman terbuka tanpa bar browser.
      </p>
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="Tutup petunjuk"
        className="shrink-0 opacity-60"
      >
        ✕
      </button>
    </div>
  );
}
