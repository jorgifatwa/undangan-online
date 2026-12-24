"use client";

import { useState } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { IMG } from "../art/img";
import { Deco, IconCircleCheck, IconCircleX, IconSend } from "../art/Ornaments";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Kehadiran (sama dengan referensi): dua teko berhadapan di kepala
 * nampan; kartu formulir — Nama, pilihan "Akan hadir" / "Belum bisa hadir",
 * ucapan (boleh kosong), tombol "Kirim konfirmasi".
 */
export const FIELD: React.CSSProperties = {
  boxSizing: "border-box",
  marginTop: 6,
  width: "100%",
  borderRadius: 10,
  border: "1.5px solid rgb(60 20 20 / 0.3)",
  background: "#fff",
  padding: "0 16px",
  fontSize: 16,
  color: "#35171a",
  outline: "none",
};

export const LABEL: React.CSSProperties = {
  fontSize: 13.5,
  fontWeight: 800,
  color: "var(--card-ink)",
};

type Att = "HADIR" | "TIDAK_HADIR";

export function NampanSangjitRsvp() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [name, setName] = useState(wishName ?? "");
  const [att, setAtt] = useState<Att | null>(null);
  const [msg, setMsg] = useState("");
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ text: string; soft: boolean } | null>(null);
  const [sent, setSent] = useState<Att | null>(null);
  const pair = isCouple(inv);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr({ text: "Nama belum diisi.", soft: false });
    if (!att) return setErr({ text: "Pilih kehadiran dulu.", soft: false });
    setBusy(true);
    const r = await gb.submit({
      name,
      attendance: att,
      message: msg.trim() || undefined,
      website: hp,
    });
    setBusy(false);
    if (!r.ok) return setErr({ text: r.error, soft: !!r.soft });
    setErr(null);
    setSent(att);
    showToast("Terima kasih atas konfirmasinya");
  };

  const choice = (value: Att, label: string, icon: React.ReactNode) => {
    const on = att === value;
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setAtt(value)}
        className="ns-choice"
        style={{
          display: "inline-flex",
          minHeight: 48,
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          borderRadius: 10,
          border: `1.5px solid ${on ? "var(--ns-jade-deep)" : "rgb(60 20 20 / 0.3)"}`,
          padding: "0 8px",
          fontSize: 13.5,
          fontWeight: 700,
          background: on ? "var(--ns-jade-deep)" : "#fff",
          color: on ? "#fff6e8" : "#35171a",
          cursor: "pointer",
        }}
      >
        {icon}
        {label}
      </button>
    );
  };

  return (
    <Nampan
      id="rsvp"
      header={
        <>
          <Deco
            src={IMG.teko}
            sizes="118px"
            style={{ ...ORN, left: "50%", top: 8, width: 118, transform: "translateX(-150px)" }}
          />
          <Deco
            src={IMG.teko}
            sizes="118px"
            style={{
              ...ORN,
              left: "50%",
              top: 8,
              width: 118,
              transform: "translateX(32px) scaleX(-1)",
            }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title="Konfirmasi kehadiran" />
        <p
          className="ns-font-body"
          style={{
            maxWidth: 360,
            margin: "16px auto 0",
            textAlign: "center",
            fontSize: 14.5,
            lineHeight: 1.625,
            color: "var(--ink2)",
          }}
        >
          Supaya kami bisa menyiapkan tempat duduk, mohon beri kabar sebelum hari acara.
        </p>
        <div className="ns-zoom" style={{ marginTop: 32 }}>
          <div className="ns-card" style={{ padding: "28px 20px" }}>
            {sent ? (
              <p
                role="status"
                className="ns-font-body"
                style={{
                  padding: "16px 0",
                  textAlign: "center",
                  fontSize: 15,
                  lineHeight: 1.6,
                  color: "var(--card-ink)",
                }}
              >
                Terima kasih, <strong>{name.trim()}</strong>!{" "}
                {sent === "HADIR"
                  ? pair
                    ? "Sampai jumpa di hari bahagia kami."
                    : "Sampai jumpa di hari pertemuan!"
                  : pair
                    ? "Doa baikmu sudah lebih dari cukup bagi kami."
                    : "Semoga kita bisa berjumpa di kesempatan berikutnya."}
              </p>
            ) : (
              <form onSubmit={submit} className="ns-font-body" style={{ display: "grid", gap: 20 }}>
                <label style={{ display: "block" }}>
                  <span style={LABEL}>Nama</span>
                  <input
                    placeholder="Tulis nama lengkap"
                    value={name}
                    maxLength={80}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    className="ns-input"
                    style={{ ...FIELD, height: 48 }}
                  />
                </label>
                <div role="group" aria-label="Kehadiran">
                  <span style={LABEL}>Kehadiran</span>
                  <div
                    style={{
                      marginTop: 6,
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    {choice(
                      "HADIR",
                      "Akan hadir",
                      <IconCircleCheck style={{ width: 16, height: 16, flexShrink: 0 }} />,
                    )}
                    {choice(
                      "TIDAK_HADIR",
                      "Belum bisa hadir",
                      <IconCircleX style={{ width: 16, height: 16, flexShrink: 0 }} />,
                    )}
                  </div>
                </div>
                <label style={{ display: "block" }}>
                  <span style={LABEL}>Ucapan (boleh dikosongkan)</span>
                  <textarea
                    rows={3}
                    placeholder={
                      pair ? "Tulis ucapan untuk kami" : "Tulis pesan untuk panitia & teman-teman"
                    }
                    value={msg}
                    maxLength={1000}
                    onChange={(e) => setMsg(e.target.value)}
                    className="ns-input"
                    style={{ ...FIELD, padding: "12px 16px", resize: "none", lineHeight: 1.5 }}
                  />
                </label>
                <Honeypot value={hp} onChange={setHp} />
                {err && (
                  <p
                    role={err.soft ? "status" : "alert"}
                    style={{ fontSize: 13.5, color: err.soft ? "var(--card-ink2)" : "#a5152a" }}
                  >
                    {err.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy || !name.trim() || !att}
                  className="ns-btn"
                  style={{ width: "100%" }}
                >
                  <IconSend style={{ width: 16, height: 16 }} />
                  {busy ? "Mengirim…" : "Kirim konfirmasi"}
                </button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </Nampan>
  );
}
