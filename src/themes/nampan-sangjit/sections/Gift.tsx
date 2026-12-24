"use client";

import Image from "next/image";
import { useState } from "react";

import { isGroupEvent } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { IMG } from "../art/img";
import { Deco, Emblem, IconCopy } from "../art/Ornaments";
import { Angpau } from "../art/Svg.generated";
import { ContactButton } from "./Couple";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Angpau (sama dengan referensi): dua amplop angpau & jeruk-lilin di
 * kepala nampan; tiap rekening = amplop merah dengan tutup lengkung marun,
 * segel emas 囍, nama bank, nomor, pemilik, tombol "Salin nomor"; kado fisik
 * = kartu gading dengan amplop kecil, alamat, & tombol "Salin alamat".
 */

function CopyBtn({ label, onCopy, light }: { label: string; onCopy: () => void; light?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      data-on={on}
      onClick={() => {
        onCopy();
        setOn(true);
        window.setTimeout(() => setOn(false), 1600);
      }}
      className={["ns-btn-ghost", "ns-font-body", light && "ns-copy-light"]
        .filter(Boolean)
        .join(" ")}
    >
      <IconCopy style={{ width: 14, height: 14 }} />
      {on ? "Tersalin" : label}
    </button>
  );
}

const ENVELOPE: React.CSSProperties = {
  position: "relative",
  overflow: "hidden",
  borderRadius: 14,
  background: "var(--ns-red)",
  padding: "92px 24px 28px",
  textAlign: "center",
  color: "#fff4e6",
  boxShadow: "0 18px 28px -14px rgb(60 5 10 / 0.85), 0 0 0 1.5px var(--ns-gold)",
};

function Flap() {
  const { inv } = useInvitation();
  return (
    <>
      <svg
        viewBox="0 0 400 96"
        preserveAspectRatio="none"
        aria-hidden
        style={{ position: "absolute", left: 0, right: 0, top: 0, height: 72, width: "100%" }}
      >
        <path
          d="M0 0 H400 V14 Q200 150 0 14 Z"
          fill="#7d0d1e"
          stroke="#c99a4b"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: "50%",
          top: 32,
          display: "flex",
          height: 52,
          width: 52,
          transform: "translateX(-50%)",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 9999,
          background: "#ecd09a",
          boxShadow: "0 3px 8px rgb(0 0 0 / 0.45)",
        }}
      >
        <Emblem pair={isCouple(inv)} color="#8f1023" style={{ width: 32 }} />
      </span>
    </>
  );
}

export function NampanSangjitGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g || (g.accounts.length === 0 && !g.physical && !g.qris)) return null;
  const ph = g.physical;
  // reuni/komunitas mode "Iuran / HTM"
  const fee = g.mode === "fee" && isGroupEvent(inv.eventType);
  return (
    <Nampan
      id="amplop"
      header={
        <>
          <Angpau style={{ ...ORN, left: 36, top: 32, height: 92, transform: "rotate(-16deg)" }} />
          <Angpau style={{ ...ORN, left: 84, top: 28, height: 92, transform: "rotate(8deg)" }} />
          <Deco
            src={IMG.jerukLilin}
            sizes="160px"
            style={{ ...ORN, right: 0, top: 20, width: 160 }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title={fee ? "Iuran / HTM" : "Angpau digital"} />
        <p
          className="ns-font-body"
          style={{
            maxWidth: 360,
            margin: "16px auto 0",
            whiteSpace: "pre-line",
            textAlign: "center",
            fontSize: 14.5,
            lineHeight: 1.625,
            color: "var(--ink2)",
          }}
        >
          {g.intro ?? fallback}
        </p>
      </Reveal>
      <div style={{ marginTop: 32, display: "grid", gap: 28 }}>
        {g.accounts.map((a, i) => (
          <Reveal key={`${a.bank}-${a.number}`}>
            <div className={i % 2 ? "ns-from-r" : "ns-from-l"} style={ENVELOPE}>
              <Flap />
              <p className="ns-font-head" style={{ fontSize: "1.2rem", color: "#f3d9a0" }}>
                {a.bank}
              </p>
              <p
                className="ns-font-body ns-num"
                style={{
                  marginTop: 8,
                  wordBreak: "break-all",
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                  color: "#fff",
                }}
              >
                {a.number}
              </p>
              <p className="ns-font-body" style={{ marginTop: 4, fontSize: 14, color: "#fdeedd" }}>
                a.n. {a.holder}
              </p>
              <div style={{ marginTop: 20 }}>
                <CopyBtn
                  light
                  label="Salin nomor"
                  onCopy={() => copy(a.number.replace(/\s/g, ""), "Nomor rekening disalin")}
                />
              </div>
            </div>
          </Reveal>
        ))}
        {g.qris && (
          <Reveal>
            <div
              className="ns-card ns-up"
              style={{ padding: "24px 24px 28px", textAlign: "center" }}
            >
              <p className="ns-font-head" style={{ fontSize: "1.3rem", color: "var(--card-acc)" }}>
                QRIS
              </p>
              <div
                style={{
                  position: "relative",
                  margin: "12px auto 0",
                  width: 220,
                  maxWidth: "100%",
                  aspectRatio: "1",
                  overflow: "hidden",
                  borderRadius: 10,
                  background: "#fff",
                  boxShadow: "0 0 0 1.5px var(--ns-gold)",
                }}
              >
                <Image
                  src={g.qris.url}
                  alt={g.qris.alt ?? "Kode QRIS"}
                  fill
                  sizes="220px"
                  style={{ objectFit: "contain" }}
                />
              </div>
            </div>
          </Reveal>
        )}
        {ph && (
          <Reveal>
            <div
              className="ns-card ns-up"
              style={{ padding: "24px 24px 28px", textAlign: "center" }}
            >
              <Angpau style={{ display: "block", margin: "0 auto", height: 64 }} />
              <p
                className="ns-font-head"
                style={{ marginTop: 12, fontSize: "1.3rem", color: "var(--card-acc)" }}
              >
                Kirim kado
              </p>
              <p
                className="ns-font-body"
                style={{ marginTop: 8, fontSize: 14, lineHeight: 1.625, color: "var(--card-ink2)" }}
              >
                {ph.recipient && (
                  <>
                    <span style={{ fontWeight: 700, color: "var(--card-ink)" }}>
                      {ph.recipient}
                    </span>
                    <br />
                  </>
                )}
                <span style={{ whiteSpace: "pre-line" }}>{ph.address}</span>
                {ph.phone && (
                  <>
                    <br />
                    {ph.phone}
                  </>
                )}
              </p>
              <div style={{ marginTop: 16 }}>
                <CopyBtn
                  label="Salin alamat"
                  onCopy={() =>
                    copy(
                      [ph.recipient, ph.address, ph.phone].filter(Boolean).join("\n"),
                      "Alamat disalin",
                    )
                  }
                />
              </div>
              {g.confirmContacts.length > 0 && (
                <p
                  className="ns-font-body"
                  style={{
                    marginTop: 16,
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: "var(--card-ink2)",
                  }}
                >
                  Konfirmasi kiriman:{" "}
                  {g.confirmContacts.map((c, i) => (
                    <span key={c.phone}>
                      {i > 0 && ", "}
                      <span style={{ fontWeight: 700 }}>{c.name}</span> ({c.phone})
                    </span>
                  ))}
                </p>
              )}
            </div>
          </Reveal>
        )}
        {fee && g.confirmContacts.length > 0 && (
          <Reveal>
            <div className="ns-up" style={{ textAlign: "center" }}>
              <p className="ns-font-body" style={{ fontSize: 14, color: "var(--ink2)" }}>
                Konfirmasi pembayaran iuran:
              </p>
              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                {g.confirmContacts.map((c) => (
                  <ContactButton key={c.phone} name={c.name} phone={c.phone} />
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </Nampan>
  );
}
