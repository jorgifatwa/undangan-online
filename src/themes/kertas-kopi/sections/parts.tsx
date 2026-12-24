"use client";

import { firstEvent } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { Photo } from "@/schemas/common";
import { isCouple, type AnyInvitationData } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { FillPhoto } from "../../_shared/sections/ui";

/** Foto sampul/pembuka: foto sampul pasangan, foto tokoh, atau foto galeri pertama. */
export function heroPhoto(inv: AnyInvitationData): Photo | undefined {
  const own = isCouple(inv) ? inv.data.photos.cover : inv.data.celebrant.photo;
  return own ?? inv.data.gallery[0];
}

/** Foto penutup: foto penutup, lalu foto galeri terakhir. */
export function closingPhoto(inv: AnyInvitationData): Photo | undefined {
  const own = isCouple(inv) ? inv.data.photos.closing : inv.data.closingPhoto;
  return own ?? (inv.data.gallery.length > 1 ? inv.data.gallery.at(-1) : undefined);
}

/** "26.10.2026" dari tanggal acara pertama. */
export function numericDate(inv: AnyInvitationData): string {
  const [y, m, d] = firstEvent(inv.data.events).date.split("-");
  return `${d}.${m}.${y}`;
}

/** Nama besar huruf sambung: pasangan dua baris ("Sekar / & Raka"), selain itu satu judul. */
export function BigNames({
  inv,
  title,
  className,
}: {
  inv: AnyInvitationData;
  title: string;
  className?: string;
}) {
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    return (
      <h1 className={cn("kk-names", className)}>
        <span className="block">{shortName(a)}</span>
        <span className="kk-names-2 block">&amp; {shortName(b)}</span>
      </h1>
    );
  }
  return <h1 className={cn("kk-names kk-names-one", className)}>{title}</h1>;
}

/** Foto penuh hitam-putih + rona varian + gradasi gelap di bawah. */
export function DarkPhoto({
  photo,
  priority,
  // foto hitam-putih & digelapkan: resolusi ±70% cukup tajam dan jauh lebih ringan (LCP)
  sizes = "(max-width: 440px) 72vw, 320px",
}: {
  photo?: Photo;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className="kk-photo" aria-hidden>
      {photo ? (
        <FillPhoto photo={photo} sizes={sizes} priority={priority} className="kk-photo-img" />
      ) : (
        <div className="kk-photo-empty" />
      )}
      <div className="kk-photo-shade" />
    </div>
  );
}

/** Tepi kertas sobek di atas blok berwarna `tone` (warna blok itu sendiri). */
export function Tear({ tone, flip }: { tone: "dark" | "cream"; flip?: boolean }) {
  return <div className={cn("kk-tear", `kk-tear-${tone}`, flip && "kk-tear-flip")} aria-hidden />;
}

/** Panah ke bawah (gulir). */
export function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" aria-hidden>
      <path d="M6 7l6 5 6-5M6 12l6 5 6-5" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Hati garis tangan yang melingkari tanggal acara di kalender. */
export function HeartRing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 44" className={className} fill="none" stroke="currentColor" aria-hidden>
      <path
        d="M24 40.5C17 35 5.5 27.5 4.2 17.8 3.2 10.6 8 4.6 14.3 4.4c4.6-.1 7.8 2.6 9.7 6.4 1.9-3.8 5.1-6.5 9.7-6.4 6.3.2 11.1 6.2 10.1 13.4C42.5 27.5 31 35 24 40.5Z"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M23.2 40c1.2.9 2.4.6 3.4-.4" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * Ikon garis waktu (garis 1.4px, viewBox 32) — dipilih dari nama acara.
 * ------------------------------------------------------------------------- */

type IconKind =
  | "rings"
  | "toast"
  | "dine"
  | "camera"
  | "dome"
  | "cake"
  | "people"
  | "gift"
  | "music"
  | "home"
  | "spark";

const RULES: [RegExp, IconKind][] = [
  [/akad|ijab|nikah|pemberkatan|janji|sumpah|lamar|tunang|seserahan|sangjit|cincin/, "rings"],
  [/makan|jamuan|santap|ramah|banket|lunch|dinner|brunch|prasmanan/, "dine"],
  [/foto|photo|dokumentasi/, "camera"],
  [/aqiqah|akikah|khitan|sunat/, "dome"],
  [/resepsi|walimah|pesta|perayaan|party|ngunduh|unduh|syukuran|tasyakur|selamatan/, "toast"],
  [/ulang|tahun|birthday|tiup|lilin/, "cake"],
  [
    /aqiqah|khitan|sunat|pengajian|tahlil|doa|ibadah|misa|gereja|masjid|kajian|halal|maulid/,
    "dome",
  ],
  [/reuni|temu|kumpul|gathering|komunitas|silaturahmi|meet/, "people"],
  [/hadiah|kado|tukar/, "gift"],
  [/musik|band|hiburan|dansa|karaoke|akustik/, "music"],
  [/rumah|pindah/, "home"],
];

export function iconFor(name: string): IconKind {
  const n = name.toLowerCase();
  return RULES.find(([re]) => re.test(n))?.[1] ?? "spark";
}

const PATHS: Record<IconKind, React.ReactNode> = {
  rings: (
    <>
      <circle cx="12.5" cy="19" r="7" />
      <circle cx="19.5" cy="19" r="7" />
      <path d="M14 7.5l2-3 2 3-2 2.2z" />
    </>
  ),
  toast: (
    <>
      <path d="M8 5h6l-.6 7a2.4 2.4 0 0 1-4.8 0z" />
      <path d="M11 14.5V24M8 24h6" />
      <path d="M18 5h6l-.6 7a2.4 2.4 0 0 1-4.8 0z" />
      <path d="M21 14.5V24M18 24h6" />
      <path d="M15 3.5l1 1.5M17 3.5l-1 1.5" />
    </>
  ),
  dine: (
    <>
      <path d="M10 5v7a2.5 2.5 0 0 0 5 0V5M12.5 5v22" />
      <path d="M22 27V5c-2.6 1.6-3.6 5-3.6 9.5 0 1.4.8 2.2 2 2.2H22" />
    </>
  ),
  camera: (
    <>
      <rect x="5" y="10" width="22" height="15" rx="2.5" />
      <path d="M11.5 10l1.8-3h5.4l1.8 3" />
      <circle cx="16" cy="17.5" r="4.4" />
      <path d="M23 13.3h.01" />
    </>
  ),
  dome: (
    <>
      <path d="M8 27V17c0-4.6 3.6-8.4 8-8.4s8 3.8 8 8.4v10" />
      <path d="M16 8.6V4.5M14.3 6h3.4" />
      <path d="M5.5 27h21M13.2 27v-5a2.8 2.8 0 0 1 5.6 0v5" />
    </>
  ),
  cake: (
    <>
      <path d="M6 27h20M7.5 27V17.5h17V27" />
      <path d="M7.5 21.5c2 1.6 3.7 1.6 5.6 0 1.9 1.6 3.7 1.6 5.6 0 1.9 1.6 3.7 1.6 5.8 0" />
      <path d="M12 17.5v-4M16 17.5v-4M20 17.5v-4" />
      <path d="M12 10.8c-.9-.9-.6-2 0-2.8.6.8.9 1.9 0 2.8zM16 10.8c-.9-.9-.6-2 0-2.8.6.8.9 1.9 0 2.8zM20 10.8c-.9-.9-.6-2 0-2.8.6.8.9 1.9 0 2.8z" />
    </>
  ),
  people: (
    <>
      <circle cx="11" cy="11" r="3.6" />
      <circle cx="21.5" cy="12" r="3" />
      <path d="M4.5 25c.6-4.4 3.2-7 6.5-7s5.9 2.6 6.5 7" />
      <path d="M17.8 19.2c1-.8 2.3-1.2 3.7-1.2 2.9 0 5 2.2 5.5 6" />
    </>
  ),
  gift: (
    <>
      <rect x="6" y="13" width="20" height="13" rx="1.5" />
      <path d="M4.5 9.5h23V13h-23zM16 9.5V26" />
      <path d="M16 9.5c-2.5 0-6-1-5-3.6C12 3.6 15 6 16 9.5c1-3.5 4-5.9 5-3.6 1 2.6-2.5 3.6-5 3.6z" />
    </>
  ),
  music: (
    <>
      <path d="M12 23V8.5l13-3V20" />
      <ellipse cx="9" cy="23" rx="3" ry="2.4" />
      <ellipse cx="22" cy="20" rx="3" ry="2.4" />
      <path d="M12 12.5l13-3" />
    </>
  ),
  home: (
    <>
      <path d="M5 15.5L16 6l11 9.5" />
      <path d="M8 13v13h16V13M13.5 26v-6.5h5V26" />
    </>
  ),
  spark: (
    <>
      <path d="M16 4.5c.9 5.7 2.8 7.6 8.5 8.5-5.7.9-7.6 2.8-8.5 8.5-.9-5.7-2.8-7.6-8.5-8.5 5.7-.9 7.6-2.8 8.5-8.5z" />
      <path d="M24 21.5c.4 2.2 1.1 3 3.3 3.3-2.2.4-2.9 1.1-3.3 3.3-.4-2.2-1.1-2.9-3.3-3.3 2.2-.3 2.9-1.1 3.3-3.3z" />
    </>
  ),
};

export function TimelineIcon({ kind, className }: { kind: IconKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[kind]}
    </svg>
  );
}
