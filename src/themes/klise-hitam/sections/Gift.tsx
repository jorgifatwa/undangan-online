"use client";

import Image from "next/image";

import type { Photo } from "@/schemas/common";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { PaperClip } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Wedding Gift (Klise Hitam): blok berlatar foto (sudut atas membulat),
 * judul serif "Wedding Gift" di atas foto, pesan di pita gelap transparan,
 * lalu tiap rekening = kartu krem miring bergantian dengan penjepit kertas
 * (nama bank kapital, nomor besar, atas nama, tombol hitam "Salin"). Kado
 * fisik → kartu yang sama berisi penerima & alamat.
 * Animasi: judul naik, kartu diletakkan bergiliran dari sudut miring.
 */
const FALLBACK =
  "Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami. Namun, bila Anda ingin memberikan tanda kasih, dapat melalui rekening berikut.";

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
  return (
    <div
      className="kh-drop"
      style={{
        position: "relative",
        width: u(300),
        margin: "0 auto",
        transform: `rotate(${tilt}deg)`,
        ["--r0" as string]: `${tilt * 4}deg`,
        ["--d" as string]: `${0.1 + (i % 4) * 0.18}s`,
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
            onClick={onAction}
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
      <PaperClip
        style={{
          position: "absolute",
          right: u(i % 2 ? 70 : 28),
          top: u(-14),
          width: u(18),
          height: u(58),
          transform: `rotate(${i % 2 ? -5 : 5}deg)`,
        }}
      />
    </div>
  );
}

export function KliseHitamGift() {
  const { inv } = useInvitation();
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g || (!g.accounts.length && !g.physical)) return null;
  const d = inv.eventType === "WEDDING" ? inv.data : null;
  const bg: Photo | undefined = d
    ? (d.gallery[5] ?? d.gallery[0] ?? d.photos.cover)
    : inv.data.gallery[0];
  let n = 0;
  return (
    <Section id="amplop" style={{ padding: `${u(250)} 0 ${u(90)}`, overflow: "hidden" }}>
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: `${u(14)} ${u(14)} 0 0`,
          overflow: "hidden",
          background: "#1a1a1a",
        }}
      >
        {bg && (
          <Image
            src={bg.url}
            alt=""
            fill
            sizes="(max-width: 440px) 100vw, 440px"
            style={{
              objectFit: "cover",
              objectPosition: `${bg.focusX ?? 50}% ${bg.focusY ?? 20}%`,
              filter: "brightness(0.75)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgb(0 0 0 / 0) 0%, rgb(0 0 0 / 0.15) 22%, rgb(0 0 0 / 0.55) 40%, rgb(0 0 0 / 0.6) 100%)",
          }}
        />
      </div>
      <div style={{ position: "relative" }}>
        <Anim>
          <h2
            className="kh-rise"
            style={{ ...txt(F.serif, 40, 1), textShadow: "0 2px 14px rgb(0 0 0 / 0.5)" }}
          >
            Wedding Gift
          </h2>
          <p
            className="kh-rise"
            style={{
              ...txt(F.sans, 12.5, 1.55),
              background: "rgb(0 0 0 / 0.45)",
              padding: `${u(20)} ${u(28)}`,
              marginTop: u(22),
              whiteSpace: "pre-line",
              ["--d" as string]: "0.2s",
            }}
          >
            {g.intro ?? FALLBACK}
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
      </div>
    </Section>
  );
}
