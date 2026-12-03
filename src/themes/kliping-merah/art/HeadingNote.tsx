"use client";

import { Anim, F, txt, u } from "../canvas";
import { CrumpledTape } from "./Ornaments";
import { paperBg } from "./textures";

/**
 * Judul bergaya catatan kertas (Direction to Venue, Wishes, Wedding Gift):
 * kertas 305 × 110 berselotip bening kusut di kanan atas & kiri bawah, judul
 * huruf tangan merah dua baris. `children` (garis/pil) diletakkan di bawah judul.
 * Tumbuh (Anim grow) seperti referensi.
 */
export function HeadingNote({
  lines,
  children,
  top = 80,
}: {
  lines: [string, string?];
  children?: React.ReactNode;
  top?: number;
}) {
  return (
    <Anim kind="grow" style={{ paddingTop: u(top) }}>
      <div
        style={{
          position: "relative",
          width: u(305),
          minHeight: u(110),
          margin: "0 auto",
          ...paperBg("var(--inv-paper-note, #efeee9)"),
          boxShadow: `0 ${u(1)} ${u(3)} rgb(0 0 0 / 0.08)`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: `${u(18)} 0`,
        }}
      >
        <h2 style={{ ...txt(F.hand, 27, 40, { color: "var(--inv-red)", ls: 2.5 }) }}>
          {lines[0]}
          {lines[1] && (
            <>
              <br />
              {lines[1]}
            </>
          )}
        </h2>
        {children}
        <CrumpledTape
          seed={3}
          style={{
            position: "absolute",
            right: u(-34),
            top: u(-5),
            width: u(75),
            height: u(40),
            transform: "rotate(35deg)",
          }}
        />
        <CrumpledTape
          seed={9}
          style={{
            position: "absolute",
            left: u(-21),
            bottom: u(-12),
            width: u(75),
            height: u(40),
            transform: "rotate(35deg)",
          }}
        />
      </div>
    </Anim>
  );
}
