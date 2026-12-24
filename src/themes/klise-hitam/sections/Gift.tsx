"use client";

import { useEffect, useState } from "react";

import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { WaPill } from "./Couple";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { PaperClip } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { StickyPhoto } from "../art/StickyPhoto";
import { Anim, Curtain, F, Section, txt, u } from "../canvas";

/**
 * Wedding Gift (Klise Hitam): blok berlatar foto mengambang (sticky, sudut
 * atas membulat), label "— TANDA KASIH —", judul "WEDDING" serif tinggi
 * dengan "Gift" huruf sambung menimpa, garis tegak, pesan,
 * lalu tiap rekening = kartu krem miring bergantian dengan penjepit kertas
 * (nama bank kapital, nomor besar, atas nama, tombol hitam "Salin"). Kado
 * fisik → kartu yang sama berisi penerima & alamat.
 * Animasi: WEDDING naik dari balik garis, "Gift" ditulis, kartu keluar dari
 * balik kartu di atasnya lalu penjepitnya menjepit; tombol Salin menstempel
 * cap hijau "TERSALIN ✓" di kartu.
 */

function Card({
  title,
  big,
  lines,
  action,
  onAction,
  i,
}: {
  title: string;
  big?: string;
  lines: string[];
  action: string;
  onAction: () => void;
  i: number;
}) {
  const ink = "var(--inv-ink)";
  const tilt = i % 2 ? 1.4 : -1.4;
  // cap "TERSALIN ✓" distempel setiap tombol ditekan (key baru → animasi ulang)
  const [stamp, setStamp] = useState(0);
  useEffect(() => {
    if (!stamp) return;
    const t = window.setTimeout(() => setStamp(0), 1800);
    return () => window.clearTimeout(t);
  }, [stamp]);
  return (
    <div
      className="kh-emerge"
      style={{
        position: "relative",
        width: u(300),
        margin: "0 auto",
        transform: `rotate(${tilt}deg)`,
        ["--rot" as string]: `${tilt}deg`,
        ["--d" as string]: "0.05s",
      }}
    >
      <div
        style={{
          ...paperBg("var(--inv-paper)"),
          padding: `${u(26)} ${u(24)} ${u(22)}`,
          boxShadow: `0 ${u(6)} ${u(16)} rgb(0 0 0 / 0.45)`,
        }}
      >
        <p style={{ ...txt(F.sans, 11, 1, { color: ink, weight: 700, ls: 2.4, align: "left" }) }}>
          {title.toUpperCase()}
        </p>
        {big && (
          <p
            style={{
              ...txt(F.sans, 21, 1.2, { color: ink, weight: 700, ls: 1.2, align: "left" }),
              marginTop: u(14),
              fontVariantNumeric: "tabular-nums",
              overflowWrap: "anywhere",
            }}
          >
            {big}
          </p>
        )}
        {lines.map((l, k) => (
          <p
            key={k}
            style={{
              ...txt(F.sans, 11.5, 1.5, { color: "#55524c", align: "left" }),
              marginTop: u(k ? 2 : big ? 4 : 12),
              whiteSpace: "pre-line",
              overflowWrap: "anywhere",
            }}
          >
            {l}
          </p>
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            borderTop: "1px solid rgb(0 0 0 / 0.15)",
            marginTop: u(16),
            paddingTop: u(14),
          }}
        >
          <button
            type="button"
            onClick={() => {
              onAction();
              setStamp((n) => n + 1);
            }}
            style={{
              height: u(32),
              padding: `0 ${u(18)}`,
              borderRadius: 999,
              background: "#1c1c1c",
              ...txt(F.sans, 11.5, 1, { color: "#f4f2ec", weight: 700, ls: 0.6 }),
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            {action}
          </button>
        </div>
      </div>
      {stamp > 0 && (
        <span
          key={stamp}
          aria-hidden
          className="kh-stamp-now"
          style={{
            position: "absolute",
            left: u(22),
            bottom: u(22),
            padding: `${u(4)} ${u(10)}`,
            border: `${u(2)} solid #2f6b3a`,
            borderRadius: u(4),
            ...txt(F.sans, 11, 1, { color: "#2f6b3a", weight: 700, ls: 2 }),
            pointerEvents: "none",
          }}
        >
          TERSALIN ✓
        </span>
      )}
      <PaperClip
        className="kh-clip"
        style={{
          position: "absolute",
          right: u(i % 2 ? 70 : 28),
          top: u(-14),
          width: u(18),
          height: u(58),
          transform: `rotate(${i % 2 ? -5 : 5}deg)`,
          ["--cr" as string]: `${i % 2 ? -5 : 5}deg`,
          ["--d" as string]: "0.7s",
        }}
      />
    </div>
  );
}

export function KliseHitamGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g || (!g.accounts.length && !g.physical)) return null;
  const d = isCouple(inv) ? inv.data : null;
  const bg: Photo | undefined = d
    ? (d.gallery[5] ?? d.gallery[0] ?? d.photos.cover)
    : inv.data.gallery[0];
  let n = 0;
  const decor = occasionDecor(inv);
  const fee = decor.group && g.mode === "fee";
  // judul serif tinggi + huruf sambung: WEDDING Gift / ENGAGEMENT Gift / IURAN HTM / REUNION Gift
  const big = fee ? "IURAN" : decor.noun;
  const script = fee ? "HTM" : "Gift";
  const bigSize = big.length > 7 ? (58 * 7.4) / big.length : 58;
  return (
    <Section id="amplop" style={{ padding: `${u(110)} 0 ${u(90)}`, overflow: "clip" }}>
      <StickyPhoto
        photo={bg}
        radius={`${u(14)} ${u(14)} 0 0`}
        focusY={20}
        filter="brightness(0.75)"
        overlay="linear-gradient(180deg, rgb(0 0 0 / 0.55) 0%, rgb(0 0 0 / 0.35) 40%, rgb(0 0 0 / 0.55) 100%)"
      />
      <div style={{ position: "relative" }}>
        <Anim>
          <p
            className="kh-rise"
            style={txt(F.sans, 10, 1, { ls: 3, color: "rgb(244 242 236 / 0.75)" })}
          >
            {fee ? "— PARTISIPASI —" : "— TANDA KASIH —"}
          </p>
          {/* "WEDDING" serif tinggi, "Gift" huruf sambung menimpa (motif GETTING Married) */}
          <h2
            aria-label={fee ? "Iuran / HTM" : `${decor.noun.toLowerCase()} gift`}
            style={{ position: "relative", height: u(118), marginTop: u(18) }}
          >
            <span
              aria-hidden
              style={{
                display: "block",
                ...txt(F.serif, bigSize, 1, { ls: -0.5 }),
                marginTop: u((58 - bigSize) * 0.6),
                transform: "scaleY(1.18)",
                transformOrigin: "50% 0",
                textShadow: "0 2px 16px rgb(0 0 0 / 0.55)",
              }}
            >
              <Curtain d={0.1}>{big}</Curtain>
            </span>
            <span
              aria-hidden
              className="kh-write"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: u(40),
                ...txt(F.script, 58, 1.4),
                transform: "rotate(-7deg)",
                textShadow: "0 2px 10px rgb(0 0 0 / 0.6)",
                ["--d" as string]: "0.55s",
                ["--dur" as string]: "0.9s",
              }}
            >
              {script}
            </span>
          </h2>
          <span
            aria-hidden
            className="kh-grow-y"
            style={{
              display: "block",
              width: 1,
              height: u(34),
              margin: `${u(20)} auto 0`,
              background: "rgb(244 242 236 / 0.6)",
              ["--d" as string]: "0.9s",
            }}
          />
          <p
            className="kh-rise"
            style={{
              ...txt(F.sans, 12.5, 1.65, { color: "rgb(244 242 236 / 0.92)" }),
              padding: `0 ${u(46)}`,
              marginTop: u(18),
              whiteSpace: "pre-line",
              textShadow: "0 1px 8px rgb(0 0 0 / 0.6)",
              ["--d" as string]: "1s",
            }}
          >
            {g.intro ?? fallback}
          </p>
        </Anim>
        <div style={{ display: "grid", gap: u(40), marginTop: u(56) }}>
          {g.accounts.map((a) => {
            const i = n++;
            return (
              <Anim key={`${a.bank}-${a.number}`}>
                <Card
                  i={i}
                  title={a.bank}
                  big={a.number}
                  lines={[`a.n. ${a.holder}`]}
                  action="Salin Nomor"
                  onAction={() => copy(a.number.replace(/\s/g, ""), "Berhasil disalin")}
                />
              </Anim>
            );
          })}
          {g.physical && (
            <Anim>
              <Card
                i={n++}
                title="Kirim Kado"
                lines={[
                  ...(g.physical.recipient ? [`Penerima: ${g.physical.recipient}`] : []),
                  ...(g.physical.phone ? [`Telp: ${g.physical.phone}`] : []),
                  g.physical.address,
                ]}
                action="Salin Alamat"
                onAction={() => copy(g.physical!.address, "Berhasil disalin")}
              />
            </Anim>
          )}
        </div>
        {decor.group && g.confirmContacts.length > 0 && (
          <Anim>
            <p
              className="kh-rise"
              style={{
                ...txt(F.sans, 11, 1.6, { color: "rgb(244 242 236 / 0.9)", ls: 1 }),
                marginTop: u(48),
                textShadow: "0 1px 8px rgb(0 0 0 / 0.6)",
              }}
            >
              {fee ? "Konfirmasi pembayaran iuran" : "Konfirmasi pengiriman hadiah"}
            </p>
            <div
              className="kh-rise"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: u(10),
                padding: `0 ${u(30)}`,
                marginTop: u(14),
                ["--d" as string]: "0.3s",
              }}
            >
              {g.confirmContacts.map((c) => (
                <WaPill key={c.phone} c={c} />
              ))}
            </div>
          </Anim>
        )}
      </div>
    </Section>
  );
}
