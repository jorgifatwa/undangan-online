"use client";

import { useState } from "react";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { HeadingNote } from "../art/HeadingNote";
import { F, Section, txt, u } from "../canvas";

/**
 * Ucapan (Kliping Merah): catatan "SHARE YOUR / BLESSING", garis merah, pil
 * mesin ketik "Kindly confirm & write your wishes for us", lalu kartu bergaris
 * berisi form RSVP (input membulat), rekap kehadiran (pil "Attendance" + tiga
 * angka besar), dan daftar ucapan bergulir (kartu putih bertepi putus-putus).
 * Label form berbahasa Indonesia (diisi tamu), seperti Surat Marun.
 */
type Att = "HADIR" | "RAGU" | "TIDAK_HADIR";
const OPTIONS: [Att, string][] = [
  ["HADIR", "Insya Allah hadir"],
  ["RAGU", "Masih ragu"],
  ["TIDAK_HADIR", "Maaf, tidak bisa hadir"],
];
const LABEL: Record<Att, string> = {
  HADIR: "Hadir",
  RAGU: "Masih ragu",
  TIDAK_HADIR: "Tidak hadir",
};
const MAX = 300;
const muted = "var(--inv-muted, #808080)";
const teal = "var(--inv-teal, #356364)";
const line = "#dcdad5";

const label: React.CSSProperties = {
  ...txt(F.pop, 11.5, 1.2, { color: muted, weight: 700, align: "left" }),
  display: "block",
  margin: `${u(10)} 0 ${u(4)}`,
};
const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  height: u(28),
  padding: `0 ${u(10)}`,
  border: `1px solid ${line}`,
  borderRadius: 999,
  background: "#ffffffe6",
  color: "var(--inv-ink)",
  fontFamily: F.pop,
  fontSize: `max(16px, ${u(11)})`,
  outline: "none",
};
const pill = (color: string): React.CSSProperties => ({
  minWidth: u(66),
  height: u(25),
  padding: `0 ${u(14)}`,
  borderRadius: 999,
  border: `1px solid ${color}`,
  background: "transparent",
  ...txt(F.pop, 10.5, 1.2, { color }),
  pointerEvents: "auto",
  cursor: "pointer",
});
const pad = (n: number) => String(n).padStart(2, "0");
/** dd/mm/yyyy HH:mm:ss seperti referensi. */
const stamp = (iso: string) => {
  const t = new Date(iso);
  return `${pad(t.getDate())}/${pad(t.getMonth() + 1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
};

function UserIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" style={{ width: u(13), height: u(13), flexShrink: 0 }}>
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <circle cx="8" cy="6.2" r="2.7" fill="#fff" />
      <path d="M3.2 13.1c1-2 2.8-3 4.8-3s3.8 1 4.8 3" fill="#fff" />
    </svg>
  );
}

function Rule({ dir }: { dir: "l" | "r" }) {
  return (
    <span
      aria-hidden
      style={{
        flex: 1,
        height: u(2),
        background: `linear-gradient(${dir === "l" ? "90deg" : "270deg"}, transparent, ${muted})`,
      }}
    />
  );
}

export function KlipingMerahWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [att, setAtt] = useState<Att>("HADIR");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(5);
  if (inv.eventType !== "WEDDING") return null;
  const { wishes, stats } = gb;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Nama belum diisi.");
    setBusy(true);
    const r = await gb.submit({
      name,
      attendance: att,
      message: msg.trim() || undefined,
      website: hp,
    });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setErr(null);
    setMsg("");
    showToast("Terima kasih atas konfirmasi & doanya!");
  };

  return (
    <Section id="ucapan" style={{ paddingBottom: u(40) }}>
      <HeadingNote lines={["SHARE YOUR", "BLESSING"]} />
      <span
        aria-hidden
        style={{
          display: "block",
          width: u(307),
          height: 1,
          margin: `${u(71)} auto 0`,
          background: "var(--inv-red)",
        }}
      />
      <p
        style={{
          ...txt(F.type, 12.5, 18, { color: "var(--inv-ink)" }),
          width: u(266),
          height: u(81),
          margin: `${u(44)} auto 0`,
          border: "1px solid var(--inv-red)",
          borderRadius: 999,
          display: "grid",
          placeItems: "center",
        }}
      >
        <span>
          Kindly confirm &amp;
          <br />
          write your wishes for us
        </span>
      </p>

      <div
        style={{
          margin: `${u(46)} ${u(20)} 0`,
          padding: `${u(22)} 0 ${u(22)}`,
          background: "rgb(255 255 255 / 0.08)",
          border: `${u(2)} solid ${line}`,
          borderRadius: u(8),
        }}
      >
        <form onSubmit={submit} style={{ padding: `0 ${u(22)}` }}>
          <label htmlFor="km-name" style={{ ...label, marginTop: 0 }}>
            Nama
          </label>
          <input
            id="km-name"
            style={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            placeholder="Nama"
            autoComplete="name"
          />
          <label htmlFor="km-att" style={label}>
            Kehadiran
          </label>
          <select
            id="km-att"
            style={{ ...field, appearance: "auto" }}
            value={att}
            onChange={(e) => setAtt(e.target.value as Att)}
          >
            {OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <label htmlFor="km-msg" style={label}>
            Ucapan
          </label>
          <textarea
            id="km-msg"
            style={{
              ...field,
              height: u(84),
              padding: `${u(8)} ${u(10)}`,
              borderRadius: u(12),
              resize: "vertical",
              lineHeight: 1.5,
            }}
            value={msg}
            onChange={(e) => setMsg(e.target.value.slice(0, MAX))}
            placeholder="Ucapan"
          />
          <p style={{ ...txt(F.pop, 7.5, 1.2, { color: muted, align: "right" }), marginTop: u(3) }}>
            {msg.length}/{MAX}
          </p>
          {err && (
            <p
              role="alert"
              style={{
                ...txt(F.pop, 10, 1.4, { color: "#9b1c1c", align: "left" }),
                marginTop: u(4),
              }}
            >
              {err}
            </p>
          )}
          <Honeypot value={hp} onChange={setHp} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: u(6) }}>
            <button
              type="button"
              onClick={() => {
                setMsg("");
                setAtt("HADIR");
                setErr(null);
              }}
              style={pill("#ffc107")}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              style={{ ...pill(teal), opacity: busy ? 0.6 : 1 }}
            >
              {busy ? "Mengirim…" : "Kirim ›"}
            </button>
          </div>
        </form>

        {/* rekap kehadiran */}
        <div style={{ borderTop: `1px solid ${line}`, margin: `${u(20)} ${u(10)} 0` }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: u(12),
            margin: `${u(12)} ${u(-22)} 0`,
          }}
        >
          <Rule dir="l" />
          <span
            style={{
              width: u(163),
              padding: `${u(2)} 0`,
              borderRadius: 999,
              background: "var(--inv-teal-dark, #072d2e)",
              ...txt(F.alata, 14.5, 1.2, { color: "#fff" }),
            }}
          >
            Attendance
          </span>
          <Rule dir="r" />
        </div>
        {(
          [
            [stats.ragu ?? 0, "Masih ragu"],
            [stats.hadir, "Hadir"],
            [stats.tidakHadir, "Tidak hadir"],
          ] as const
        ).map(([v, l], k) => (
          <div key={l} style={{ marginTop: u(k ? 40 : 34) }}>
            <p style={txt(F.alata, 26, 1.2, { color: muted })}>{v}</p>
            <p style={txt(F.pop, 9.5, 1.4, { color: muted, weight: 600 })}>{l}</p>
          </div>
        ))}
        <div style={{ borderTop: `1px solid ${line}`, margin: `${u(30)} ${u(10)} 0` }} />

        {/* daftar ucapan (bergulir di dalam kotak) */}
        <div
          style={{
            margin: `${u(14)} ${u(24)} 0`,
            maxHeight: u(578),
            overflowY: "auto",
            background: "#e9e8e4",
            borderRadius: u(12),
            padding: u(8),
            pointerEvents: "auto",
          }}
        >
          {wishes.slice(0, shown).map((w, i) => (
            <div
              key={w.id ?? w.createdAt + i}
              style={{
                margin: u(6),
                marginTop: i ? u(22) : u(6),
                padding: `${u(10)} ${u(8)} ${u(16)}`,
                background: "#ffffffe6",
                borderRadius: u(6),
                outline: `${u(2)} dashed #dcdcdc`,
                outlineOffset: u(4),
              }}
            >
              <p
                style={{
                  ...txt(F.sans, 13, 1.3, { color: muted, weight: 700, align: "left" }),
                  display: "flex",
                  alignItems: "center",
                  gap: u(4),
                  overflowWrap: "anywhere",
                }}
              >
                <UserIcon />
                {w.name}
              </p>
              {w.attendance && (
                <span
                  style={{
                    display: "inline-block",
                    marginTop: u(4),
                    padding: `${u(1)} ${u(7)}`,
                    border: `1px solid ${muted}`,
                    borderRadius: 999,
                    ...txt(F.sans, 8.5, 1.3, { color: muted }),
                  }}
                >
                  {LABEL[w.attendance as Att] ?? w.attendance}
                </span>
              )}
              <p
                style={{
                  ...txt(F.sans, 8.5, 1.3, { color: muted, align: "left" }),
                  marginTop: u(6),
                }}
              >
                {stamp(w.createdAt)}
              </p>
              {w.message && (
                <p
                  style={{
                    ...txt(F.sans, 13, 1.5, { color: "#555", align: "left" }),
                    marginTop: u(10),
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-line",
                  }}
                >
                  {w.message}
                </p>
              )}
            </div>
          ))}
          {wishes.length === 0 && (
            <p style={{ ...txt(F.sans, 11, 1.5, { color: muted }), padding: u(16) }}>
              Belum ada ucapan. Jadilah yang pertama!
            </p>
          )}
        </div>
        {wishes.length > shown && (
          <div style={{ textAlign: "center", marginTop: u(22) }}>
            <button
              type="button"
              onClick={() => setShown((s) => s + 5)}
              style={{
                ...pill(teal),
                width: u(153),
                height: u(30),
                ...txt(F.pop, 12, 1, { color: teal }),
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: u(4),
              }}
            >
              <svg aria-hidden viewBox="0 0 16 16" style={{ width: u(11), height: u(11) }}>
                <path
                  d="M13.5 6A5.8 5.8 0 0 0 3 4.5M2.5 10A5.8 5.8 0 0 0 13 11.5M3 1.5v3h3M13 14.5v-3h-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Muat lagi
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}
