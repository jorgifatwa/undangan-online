"use client";

import { eventStart, firstEvent } from "@/lib/datetime";

import { useCountdown } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Hitung mundur (Kliping Merah): empat kotak putih susu bersudut tak sama
 * dengan bayangan dalam, angka berkontur gelap, di bawah garis putus-putus
 * tebal. Tidak pernah disembunyikan: setelah acara lewat semua "00"
 * (perilaku referensi). Animasi: garis putus-putus terbentang, kotak muncul
 * bergiliran, angka berganti dengan efek kartu jungkir (papan jadwal).
 */
const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");

export function KlipingMerahCountdown() {
  const { inv } = useInvitation();
  const cd = useCountdown(eventStart(firstEvent(inv.data.events)));
  const over = cd.ready && cd.done;
  const cells = [
    [cd.days, "Days"],
    [cd.hours, "Hours"],
    [cd.minutes, "Minutes"],
    [cd.seconds, "Seconds"],
  ] as const;
  return (
    <Section id="hitungMundur" minHeight={144}>
      <Anim kind="group">
      <span
        aria-hidden
        className="km-span"
        style={{
          display: "block",
          width: u(212),
          margin: `${u(38)} auto 0`,
          borderTop: `${u(4)} dashed #988d8d69`,
        }}
      />
      <div
        role="timer"
        aria-label="Hitung mundur menuju acara"
        style={{
          width: u(212),
          margin: "0 auto",
          background: "rgb(128 128 128 / 0.04)",
          padding: `${u(5)} ${u(5)} ${u(5)}`,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        {cells.map(([v, l], i) => (
          <div
            key={l}
            className="km-pop"
            style={{
              ["--d" as string]: `${0.4 + i * 0.12}s`,
              width: u(46),
              height: u(46),
              borderRadius: `${u(8)} ${u(14)} ${u(8)} ${u(8)}`,
              background: "rgb(255 255 255 / 0.75)",
              boxShadow: `inset ${u(2)} ${u(2)} ${u(5)} #43434361`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                ...txt(F.alata, 15.5, 1, { color: "#fff" }),
                WebkitTextStroke: `1px #212529`,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {/* key = nilai → angka baru "jungkir" masuk saat berganti */}
              <span key={cd.ready && !over ? v : "x"} className="km-flip">
                {cd.ready && !over ? pad(v) : "00"}
              </span>
            </span>
            <span style={{ ...txt(F.alata, 10, 1, { color: "#212529" }), marginTop: u(5) }}>
              {l}
            </span>
          </div>
        ))}
      </div>
      </Anim>
    </Section>
  );
}
