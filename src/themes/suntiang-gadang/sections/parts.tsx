"use client";

import Image, { type StaticImageData } from "next/image";

import { cn } from "@/lib/utils";
import type { Photo } from "@/schemas/common";

import { IMG } from "../art/img";
import { Deco } from "../canvas";

/** "2026-12-19" → "19 · 12 · 2026" (format tanggal cover referensi). */
export function dotDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${d} · ${m} · ${y}` : iso;
}

const ARCH = "999px 999px 10px 10px";

/**
 * Foto dalam bingkai lengkung songket bermahkota kaluak (cover & penutup).
 * Tinggi/lebar diatur lewat `className` (rasio 4:5).
 */
export function ArchPhoto({
  photo,
  priority,
  className,
  sizes = "260px",
  fallback,
  alt = "Foto mempelai",
}: {
  photo?: Photo;
  /** Gambar pengganti bila foto kosong (acara kelompok: pemandangan rumah gadang). */
  fallback?: StaticImageData;
  alt?: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  return (
    <div
      className={cn("relative aspect-[4/5]", className)}
      style={{ filter: "drop-shadow(0 18px 24px rgba(60,25,10,0.45))" }}
    >
      <div className="sg-songket absolute inset-0" style={{ borderRadius: ARCH }} />
      <div
        className="absolute inset-[6px] border-[1.5px] border-[var(--sg-gold)] bg-[var(--sg-black)]"
        style={{ borderRadius: ARCH }}
      />
      <div className="absolute inset-[10px] overflow-hidden" style={{ borderRadius: ARCH }}>
        {!photo && fallback && (
          <Image src={fallback} alt="" fill sizes={sizes} className="object-cover" />
        )}
        {photo && (
          <Image
            src={photo.url}
            alt={photo.alt ?? alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover"
            style={{ objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 30}%` }}
          />
        )}
      </div>
      <Deco
        src={IMG.kaluakCrest}
        sizes="100px"
        className="absolute top-[-12%] left-[34%] h-auto w-[32%] drop-shadow-[0_4px_6px_rgba(60,20,0,0.4)]"
      />
    </div>
  );
}

/** Tiang umbul-umbul Minang (hitam-merah-kuning) berkibar. */
export function Flag({ flip, delay }: { flip?: boolean; delay: string }) {
  return (
    <svg
      viewBox="0 0 60 240"
      className="h-full w-auto"
      overflow="visible"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M8 240 L8 22 Q8 6 22 4 Q34 3 40 10"
        fill="none"
        stroke="#8a6a3c"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M8 240 L8 22" stroke="#c9a46a" strokeWidth="1" opacity="0.6" />
      {[60, 110, 160].map((y) => (
        <line key={y} x1="6" x2="10" y1={y} y2={y} stroke="#5d4526" strokeWidth="1.2" />
      ))}
      <g transform="translate(9 14)">
        <g className="sg-flag" style={{ ["--delay" as string]: delay }}>
          <path d="M0 0 L12 0 L12 150 Q6 160 0 150 Z" fill="#1e1612" />
          <path d="M12 0 L24 0 L24 146 Q18 158 12 150 Z" fill="#9e1b22" />
          <path d="M24 0 L36 0 L36 140 Q30 152 24 146 Z" fill="#e2b51f" />
          <path d="M0 0 L36 0" stroke="#c9a227" strokeWidth="1.4" />
        </g>
      </g>
    </svg>
  );
}
