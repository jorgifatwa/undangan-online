"use client";

import Image from "next/image";

import type { Photo } from "@/schemas/common";

import { u } from "../canvas";

/**
 * Panel bersudut membulat dengan latar foto yang MENEMPEL saat digulir (seperti
 * referensi): lapisan sticky setinggi layar di dalam panel ber-`overflow: clip`
 * — latar diam, isi bergulir di atasnya, tidak terlihat "berganti".
 * `position: fixed` tidak dipakai karena kanvas memakai container-type.
 */
export function StickyPanel({
  photo,
  filter,
  tint,
  children,
  style,
}: {
  photo?: Photo;
  /** filter CSS foto latar, mis. "grayscale(1)". */
  filter?: string;
  /** lapisan warna di atas foto (keterbacaan). */
  tint?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const pos = photo ? `${photo.focusX ?? 50}% ${photo.focusY ?? 40}%` : undefined;
  return (
    <div
      style={{
        position: "relative",
        overflow: "clip",
        borderRadius: u(18),
        background: "#2a2626",
        ...style,
      }}
    >
      <div
        aria-hidden
        style={{
          position: "sticky",
          top: 0,
          height: "100svh",
          marginBottom: "-100svh",
          overflow: "hidden",
        }}
      >
        {photo && (
          <div style={{ position: "absolute", inset: 0, filter }}>
            <Image
              src={photo.url}
              alt=""
              fill
              sizes="440px"
              style={{ objectFit: "cover", objectPosition: pos }}
            />
          </div>
        )}
        {tint && <div style={{ position: "absolute", inset: 0, background: tint }} />}
      </div>
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}
