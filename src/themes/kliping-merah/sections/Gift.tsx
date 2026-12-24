"use client";

import { useEffect, useState } from "react";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { HeadingNote } from "../art/HeadingNote";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";
import { occasionDecor } from "../occasion";
import { WaButton } from "./Group";

/**
 * Wedding Gift (Kliping Merah): catatan "WEDDING GIFT", garis merah, kotak
 * pesan bertepi merah membulat (mesin ketik), lalu tiap rekening sebagai
 * struk kertas bergerigi (bank, nomor, pemilik, tombol SALIN). Kado fisik →
 * struk yang sama berisi penerima & alamat. Animasi: struk keluar dari mesin
 * kasir (meluncur turun); menekan SALIN menstempel cap
 * merah "TERSALIN" miring di atas struk.
 * Lamaran: "ENGAGEMENT / GIFT". Reuni & komunitas: "IURAN / HTM" (mode fee)
 * atau "TANDA KASIH", lalu tombol WhatsApp konfirmasi panitia.
 */

/** Tepi atas & bawah bergerigi seperti struk yang disobek (gigi tinggi 6 px kanvas). */
const RECEIPT_CLIP = (() => {
  const n = 22;
  const h = u(6);
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const x = `${((i / (n * 2)) * 100).toFixed(3)}%`;
    const up = i % 2 === 0;
    top.push(`${x} ${up ? "0" : h}`);
    bot.unshift(`${x} ${up ? "100%" : `calc(100% - ${h})`}`);
  }
  return `polygon(${[...top, ...bot].join(",")})`;
})();

const dashed = `${u(1)} dashed rgb(0 0 0 / 0.35)`;
const mono = (size: number, o: Parameters<typeof txt>[3] = {}) =>
  txt(F.type, size, 1.35, { color: "#2a2a2a", ...o });

/**
 * Struk kertas: kertas krem bergerigi atas-bawah, sedikit miring bergantian,
 * isi bergaya mesin ketik (judul, garis putus-putus, baris label : nilai),
 * tombol salin merah di bawah.
 */
function Receipt({
  title,
  rows,
  action,
  onAction,
  tilt,
}: {
  title: string;
  rows: [string, string][];
  action: string;
  onAction: () => void;
  tilt: number;
}) {
  // cap "TERSALIN" distempel setiap tombol ditekan (key baru → animasi ulang)
  const [stamp, setStamp] = useState(0);
  useEffect(() => {
    if (!stamp) return;
    const t = window.setTimeout(() => setStamp(0), 1800);
    return () => window.clearTimeout(t);
  }, [stamp]);
  return (
    <div
      style={{
        position: "relative",
        width: u(262),
        margin: "0 auto",
        transform: `rotate(${tilt}deg)`,
        filter: `drop-shadow(0 ${u(3)} ${u(5)} rgb(0 0 0 / 0.16))`,
      }}
    >
      <div
        style={{
          ...paperBg("#f3f0e8"),
          clipPath: RECEIPT_CLIP,
          padding: `${u(26)} ${u(22)} ${u(28)}`,
        }}
      >
        <p style={{ ...mono(13, { weight: 700, ls: 2 }), textTransform: "uppercase" }}>
          * {title} *
        </p>
        <div style={{ borderTop: dashed, margin: `${u(12)} 0` }} />
        {rows.map(([k, v]) => (
          <div
            key={k}
            style={{
              display: "grid",
              gridTemplateColumns: `${u(62)} 1fr`,
              alignItems: "baseline",
              gap: u(8),
              marginTop: u(6),
            }}
          >
            <span style={mono(9.5, { align: "left", color: "#777", ls: 0.6 })}>{k}</span>
            <span
              style={{
                ...mono(k === "NO. REK" ? 14 : 11, {
                  align: "right",
                  ls: k === "NO. REK" ? 1 : 0.4,
                }),
                overflowWrap: "anywhere",
                whiteSpace: "pre-line",
              }}
            >
              {v}
            </span>
          </div>
        ))}
        <div style={{ borderTop: dashed, margin: `${u(14)} 0 ${u(14)}` }} />
        <p style={{ textAlign: "center" }}>
          <button
            type="button"
            onClick={() => {
              onAction();
              setStamp((n) => n + 1);
            }}
            style={{
              padding: `${u(6)} ${u(20)}`,
              background: "var(--inv-red)",
              borderRadius: u(3),
              ...mono(10.5, { color: "#fff", weight: 700, ls: 2 }),
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            {action}
          </button>
        </p>
      </div>
      {stamp > 0 && (
        <span
          key={stamp}
          aria-hidden
          className="km-stamp-now"
          style={{
            position: "absolute",
            right: u(14),
            top: "38%",
            padding: `${u(4)} ${u(10)}`,
            border: `${u(2)} solid var(--inv-red)`,
            borderRadius: u(4),
            ...mono(12, { color: "var(--inv-red)", weight: 700, ls: 2.5 }),
            background: "rgb(243 240 232 / 0.55)",
            mixBlendMode: "multiply",
            pointerEvents: "none",
            ["--r" as string]: "-12deg",
          }}
        >
          TERSALIN
        </span>
      )}
    </div>
  );
}

export function KlipingMerahGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g) return null;
  const decor = occasionDecor(inv);
  const fee = decor.group && g.mode === "fee";
  const heading: [string, string?] = decor.group
    ? [fee ? "IURAN / HTM" : "TANDA KASIH"]
    : decor.lamaran
      ? ["ENGAGEMENT", "GIFT"]
      : ["WEDDING GIFT"];
  const msgBox: React.CSSProperties = {
    width: u(266),
    margin: "0 auto",
    border: "1px solid var(--inv-red)",
    padding: `${u(24)} ${u(28)}`,
  };

  return (
    <Section id="amplop" style={{ paddingBottom: u(80) }}>
      <HeadingNote lines={heading} />
      <span
        aria-hidden
        style={{
          display: "block",
          width: u(307),
          height: 1,
          margin: `${u(70)} auto 0`,
          background: "var(--inv-red)",
        }}
      />
      <p
        style={{
          ...msgBox,
          marginTop: u(44),
          borderRadius: u(40),
          ...txt(F.type, 12.5, 18, { color: "var(--inv-ink)" }),
          whiteSpace: "pre-line",
        }}
      >
        {g.intro ?? fallback}
      </p>

      {g.accounts.length > 0 && (
        <Anim kind="group" style={{ marginTop: u(80) }}>
          {g.accounts.map((a, i) => (
            // struk keluar dari mesin kasir: meluncur turun, bergiliran
            <div
              key={`${a.bank}-${a.number}`}
              className="km-feed"
              style={{ marginTop: i ? u(30) : 0, ["--d" as string]: `${i * 0.45}s` }}
            >
              <Receipt
                title={a.bank}
                rows={[
                  ["NO. REK", a.number],
                  ["A.N", a.holder.toUpperCase()],
                ]}
                action="SALIN"
                onAction={() => copy(a.number.replace(/\s/g, ""), "Berhasil disalin")}
                tilt={i % 2 ? 1.2 : -1.2}
              />
            </div>
          ))}
        </Anim>
      )}

      {g.physical && (
        <Anim kind="group" style={{ marginTop: u(g.accounts.length ? 30 : 80) }}>
          <div className="km-feed">
            <Receipt
              title="Kirim Kado"
              rows={[
                ...(g.physical.recipient
                  ? ([["PENERIMA", g.physical.recipient]] as [string, string][])
                  : []),
                ...(g.physical.phone ? ([["TELP", g.physical.phone]] as [string, string][]) : []),
                ["ALAMAT", g.physical.address],
              ]}
              action="SALIN ALAMAT"
              onAction={() => copy(g.physical!.address, "Berhasil disalin")}
              tilt={g.accounts.length % 2 ? 1.2 : -1.2}
            />
          </div>
        </Anim>
      )}

      {decor.group && g.confirmContacts.length > 0 && (
        <Anim kind="group" style={{ marginTop: u(40) }}>
          <div className="km-feed" style={{ width: u(300), margin: "0 auto" }}>
            <p style={txt(F.type, 11, 1.5, { color: "var(--inv-ink)", ls: 1 })}>
              {fee ? "Konfirmasi pembayaran iuran:" : "Konfirmasi pengiriman hadiah:"}
            </p>
            <div style={{ display: "grid", gap: u(10), marginTop: u(12) }}>
              {g.confirmContacts.map((c) => (
                <WaButton key={c.phone} c={c} />
              ))}
            </div>
          </div>
        </Anim>
      )}
    </Section>
  );
}
