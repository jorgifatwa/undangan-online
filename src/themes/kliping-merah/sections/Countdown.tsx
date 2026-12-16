"use client";

import { eventStart, firstEvent } from "@/lib/datetime";

import { useCountdown } from "../../_shared/hooks";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Hitung mundur (Kliping Merah): empat kalender meja sobek — dua ring jilid,
 * kepala merah berlabel (Days/Hours/Minutes/Seconds), halaman krem dengan
 * angka tulisan tangan, tumpukan halaman di bawahnya. Tidak pernah
 * disembunyikan: setelah acara lewat semua "00" (perilaku referensi).
 * Animasi: kalender muncul bergiliran; angka berganti seperti halaman dibalik.
 * Buku Tamu Digital aktif → tombol merah "QR CHECK-IN" (gaya "BUKA PETA") di
 * bawah tanggal, tetap ada di hari acara.
 */
const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");
const red = "var(--inv-red)";

function Ring({ left }: { left: string }) {
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        left,
        top: u(-7),
        width: u(6),
        height: u(14),
        marginLeft: u(-3),
        borderRadius: u(3),
        background: "linear-gradient(90deg, #2b2b2b, #6a6a6a 50%, #2b2b2b)",
        zIndex: 1,
      }}
    />
  );
}

export function KlipingMerahCountdown() {
  const { inv } = useInvitation();
  const openCheckin = useCheckinOpen();
  const ev = firstEvent(inv.data.events);
  const cd = useCountdown(eventStart(ev));
  const over = cd.ready && cd.done;
  const [y, m, d] = ev.date.split("-");
  const cells = [
    [cd.days, "Days"],
    [cd.hours, "Hours"],
    [cd.minutes, "Minutes"],
    [cd.seconds, "Seconds"],
  ] as const;
  return (
    <Section id="hitungMundur" style={{ padding: `${u(34)} 0 ${u(40)}` }}>
      <Anim kind="group">
        <p className="km-pop" style={txt(F.hand, 17, 1.2, { color: red, ls: 2 })}>
          COUNTING THE DAYS
        </p>
        <div
          role="timer"
          aria-label="Hitung mundur menuju acara"
          style={{
            display: "flex",
            justifyContent: "center",
            gap: u(10),
            marginTop: u(22),
          }}
        >
          {cells.map(([v, l], i) => (
            <div
              key={l}
              className="km-pop"
              style={{
                ["--d" as string]: `${0.25 + i * 0.12}s`,
                position: "relative",
                width: u(76),
                transform: `rotate(${[-1.5, 1, -0.8, 1.6][i]}deg)`,
              }}
            >
              <Ring left="28%" />
              <Ring left="72%" />
              {/* kepala kalender */}
              <div
                style={{
                  height: u(22),
                  borderRadius: `${u(5)} ${u(5)} 0 0`,
                  background: red,
                  display: "grid",
                  placeItems: "center",
                  ...txt(F.mono, 8, 1, { color: "#fff", ls: 1.2 }),
                  textTransform: "uppercase",
                }}
              >
                {l}
              </div>
              {/* halaman + tumpukan halaman di bawahnya */}
              <div
                style={{
                  ...paperBg("#faf8f2"),
                  height: u(58),
                  borderRadius: `0 0 ${u(3)} ${u(3)}`,
                  boxShadow: `0 ${u(2)} 0 #ebe7de, 0 ${u(4)} 0 #ddd8cd, 0 ${u(6)} ${u(9)} rgb(0 0 0 / 0.16)`,
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden",
                  perspective: u(200),
                }}
              >
                {/* key = nilai → halaman baru "dibalik" turun saat angka berganti */}
                <span
                  key={cd.ready && !over ? v : "x"}
                  className="km-flip"
                  style={{
                    ...txt(F.hand, 28, 1, { color: "#2a2a2a" }),
                    fontVariantNumeric: "tabular-nums",
                    transformOrigin: "50% 0",
                  }}
                >
                  {cd.ready && !over ? pad(v) : "00"}
                </span>
              </div>
            </div>
          ))}
        </div>
        <p
          className="km-fade"
          style={{
            ...txt(F.mono, 8.5, 1, { color: "#8a8580", ls: 2 }),
            marginTop: u(22),
            ["--d" as string]: "0.8s",
          }}
        >
          UNTIL {d}.{m}.{y}
        </p>
        {openCheckin && (
          <div
            className="km-pop"
            style={{ ["--d" as string]: "0.95s", marginTop: u(26), textAlign: "center" }}
          >
            <button
              type="button"
              onClick={openCheckin}
              data-inv-checkin-inline
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: u(8),
                height: u(38),
                padding: `0 ${u(24)}`,
                border: "none",
                borderRadius: u(3),
                background: red,
                cursor: "pointer",
                ...txt(F.type, 11, 1, { color: "#fff", weight: 700, ls: 2.5 }),
                boxShadow: `0 ${u(2)} ${u(4)} rgb(0 0 0 / 0.2)`,
                transform: "rotate(-1deg)",
                pointerEvents: "auto",
              }}
            >
              <QrIcon style={{ width: u(15), height: u(15) }} />
              QR CHECK-IN
            </button>
          </div>
        )}
      </Anim>
    </Section>
  );
}
