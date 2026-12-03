import Image from "next/image";

import type { Photo } from "@/schemas/common";

/**
 * Latar foto "mengambang" seperti referensi (sticky background): foto
 * setinggi layar diam di tempat sementara isi section bergulir di atasnya,
 * dan hanya terlihat di dalam batas section-nya.
 * Teknik `position: sticky` di dalam lapisan `overflow: clip` (bukan
 * background-attachment: fixed, yang diabaikan Safari iOS & mahal saat
 * scroll). Section induk juga harus `overflow: clip`, jangan `hidden` —
 * `hidden` membuat wadah scroll baru sehingga sticky tidak bekerja.
 */
export function StickyPhoto({
  photo,
  filter,
  overlay,
  radius,
  focusY = 30,
}: {
  photo?: Photo;
  filter?: string;
  /** Lapisan gradien di atas foto (ikut diam bersama foto). */
  overlay?: string;
  radius?: string;
  focusY?: number;
}) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: radius,
        overflow: "clip",
        background: "#1a1a1a",
      }}
    >
      <div style={{ position: "sticky", top: 0, height: "100lvh", maxHeight: "100%" }}>
        {photo && (
          <Image
            src={photo.url}
            alt=""
            fill
            sizes="(max-width: 440px) 100vw, 440px"
            style={{
              objectFit: "cover",
              objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? focusY}%`,
              filter,
            }}
          />
        )}
        {overlay && <div style={{ position: "absolute", inset: 0, background: overlay }} />}
      </div>
    </div>
  );
}
