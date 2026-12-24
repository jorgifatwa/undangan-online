"use client";

import { useState } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { paperCard } from "../art/Ornaments";
import { StickyPanel } from "../art/StickyPanel";
import { EnterGroup, F, Section, txt, u } from "../canvas";
import { ScriptCard } from "./Gift";

/**
 * Share your Blessing (ucapan + RSVP menyatu), seperti referensi: panel bersudut membulat dengan latar foto
 * hitam-putih yang menempel saat digulir; kartu marun judul skrip; form di
 * kartu kertas krem (bahasa Indonesia — diisi tamu); rekap kehadiran sebagai
 * tiga label kertas; ucapan sebagai kartu surat kecil.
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
const ink = "#3c2a22";
const line = "1px solid rgb(90 42 42 / 0.35)";

const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  padding: `${u(7)} ${u(2)}`,
  border: 0,
  borderBottom: line,
  borderRadius: 0,
  background: "transparent",
  color: ink,
  fontFamily: F.serif,
  fontSize: `max(16px, ${u(13)})`,
  outline: "none",
};
const label: React.CSSProperties = {
  ...txt(F.sans, 8, 1.2, { color: "#7a5a50", ls: 1.6, align: "left" }),
  textTransform: "uppercase",
  display: "block",
  marginTop: u(16),
};
const paperLetter: React.CSSProperties = {
  ...paperCard(),
  outline: "1px solid rgb(120 90 80 / 0.35)",
  outlineOffset: u(-6),
};

export function SuratMarunWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [att, setAtt] = useState<Att | "">("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(5);
  const d = inv.data;
  const bg = isCouple(inv)
    ? (inv.data.photos.strip[1] ?? inv.data.photos.cover)
    : (d.gallery[3] ?? d.gallery[0]);
  // reuni/komunitas: pesan & kesan untuk panitia dan teman-teman (bukan doa restu)
  const decor = occasionDecor(inv);
  const group = decor.group;
  const { wishes, stats } = gb;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Nama belum diisi.");
    // kehadiran dipilih tamu sendiri (bukan otomatis "Hadir") agar RSVP akurat
    if (!att) return setErr("Pilih kehadiran dulu.");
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
    showToast(
      group ? "Terima kasih atas konfirmasi & pesannya!" : "Terima kasih atas konfirmasi & doanya!",
    );
  };

  return (
    <Section id="ucapan" bg="var(--inv-maroon)" groups>
      <EnterGroup threshold={0.05} style={{ paddingTop: u(40) }}>
        <StickyPanel photo={bg} filter="grayscale(1)" tint="rgb(20 18 18 / 0.25)">
          <div style={{ padding: `${u(50)} ${u(10)} ${u(50)}` }}>
            <div data-a>
              <ScriptCard
                left={group ? "Leave a" : "Share your"}
                right={group ? "Message" : "Blessing"}
              />
            </div>
            <p
              data-a
              style={{
                ...txt(F.sans, 12, 1.7, { color: "#f2d48a" }),
                margin: `${u(26)} ${u(24)} 0`,
                textShadow: "0 1px 6px rgb(0 0 0 / 0.6)",
                ["--d" as string]: "0.1s",
              }}
            >
              We are overjoyed to celebrate with you!
              <br />
              {group
                ? "Kindly fill the RSVP and leave a message for us."
                : "Kindly fill the RSVP and write your wishes for us."}
            </p>

            <form
              onSubmit={submit}
              data-a="drop"
              style={{
                margin: `${u(26)} ${u(14)} 0`,
                padding: `${u(26)} ${u(26)} ${u(24)}`,
                ...paperLetter,
                ["--d" as string]: "0.2s",
                ["--drop-r" as string]: "-2deg",
              }}
            >
              <p
                className="sm-write"
                style={txt(F.script, 26, 1.1, { color: "var(--inv-maroon)" })}
              >
                {group ? "Kirim Pesan" : "Kirim Ucapan"}
              </p>
              <label htmlFor="sm-name" style={label}>
                Nama
              </label>
              <input
                id="sm-name"
                style={field}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                placeholder="Nama Anda"
                autoComplete="name"
              />
              <label htmlFor="sm-att" style={label}>
                Kehadiran
              </label>
              <select
                id="sm-att"
                style={{ ...field, appearance: "auto" }}
                value={att}
                onChange={(e) => setAtt(e.target.value as Att)}
              >
                <option value="" disabled>
                  Pilih kehadiran
                </option>
                {OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <label htmlFor="sm-msg" style={label}>
                {group ? "Pesan & kesan" : "Ucapan & doa"}
              </label>
              <textarea
                id="sm-msg"
                style={{ ...field, minHeight: u(70), resize: "vertical", lineHeight: 1.5 }}
                value={msg}
                onChange={(e) => setMsg(e.target.value.slice(0, MAX))}
                placeholder={
                  group
                    ? "Tulis pesan & kesan untuk panitia dan teman-teman"
                    : `Tulis ucapan untuk kedua ${decor.couple}`
                }
              />
              <p
                style={{
                  ...txt(F.sans, 7.5, 1.2, { color: "#8a7a70", align: "right" }),
                  marginTop: u(4),
                }}
              >
                {msg.length}/{MAX}
              </p>
              {err && (
                <p
                  role="alert"
                  style={{
                    ...txt(F.sans, 10, 1.4, { color: "#9b1c1c", align: "left" }),
                    marginTop: u(6),
                  }}
                >
                  {err}
                </p>
              )}
              <Honeypot value={hp} onChange={setHp} />
              <div style={{ textAlign: "center", marginTop: u(14) }}>
                <button
                  type="submit"
                  disabled={busy}
                  style={{
                    padding: `${u(8)} ${u(26)}`,
                    borderRadius: 999,
                    background: "var(--inv-maroon)",
                    ...txt(F.sans, 10, 1, { color: "#f4f0e6", ls: 0.6 }),
                    pointerEvents: "auto",
                    cursor: "pointer",
                    opacity: busy ? 0.6 : 1,
                  }}
                >
                  {busy ? "Mengirim…" : "Kirim"}
                </button>
              </div>
            </form>

            {/* rekap kehadiran: tiga label kertas */}
            <div data-a style={{ marginTop: u(34), ["--d" as string]: "0.1s" }}>
              <p
                style={{
                  ...txt(F.serif, 22, 1.2, { color: "#f4f0e6" }),
                  textShadow: "0 1px 6px rgb(0 0 0 / 0.5)",
                }}
              >
                Attendance
              </p>
              <div
                style={{ display: "flex", justifyContent: "center", gap: u(10), marginTop: u(14) }}
              >
                {(
                  [
                    [stats.hadir, "Hadir"],
                    [stats.ragu ?? 0, "Ragu"],
                    [stats.tidakHadir, "Tidak hadir"],
                  ] as const
                ).map(([v, l], k) => (
                  <div
                    key={l}
                    style={{
                      width: u(96),
                      padding: `${u(14)} 0 ${u(12)}`,
                      ...paperLetter,
                      transform: `rotate(${[-2, 1, 2.5][k]}deg)`,
                    }}
                  >
                    <p
                      style={{
                        ...txt(F.serif, 28, 1, { color: "var(--inv-maroon)" }),
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {v}
                    </p>
                    <p
                      style={{
                        ...txt(F.sans, 7.5, 1.2, { color: "#5a4a40", ls: 1 }),
                        textTransform: "uppercase",
                        marginTop: u(6),
                      }}
                    >
                      {l}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* daftar ucapan: kartu surat kecil */}
            <div data-a style={{ margin: `${u(30)} ${u(14)} 0`, ["--d" as string]: "0.2s" }}>
              {wishes.slice(0, shown).map((w, i) => (
                <div
                  key={w.id ?? w.createdAt + i}
                  style={{
                    marginTop: i ? u(12) : 0,
                    padding: `${u(18)} ${u(20)}`,
                    ...paperLetter,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "baseline", gap: u(8) }}>
                    <p
                      style={{
                        ...txt(F.serif, 15, 1.25, {
                          italic: true,
                          color: "var(--inv-maroon)",
                          align: "left",
                        }),
                        flex: 1,
                        minWidth: 0,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {w.name}
                    </p>
                    {w.attendance && (
                      <span
                        style={{
                          flexShrink: 0,
                          padding: `${u(2)} ${u(8)}`,
                          border: "1px solid rgb(90 42 42 / 0.4)",
                          borderRadius: 999,
                          ...txt(F.sans, 7, 1.2, { color: "#5a2a2a" }),
                        }}
                      >
                        {LABEL[w.attendance as Att] ?? w.attendance}
                      </span>
                    )}
                  </div>
                  <p
                    style={{
                      ...txt(F.sans, 7.5, 1.2, { color: "#8a7a70", align: "left", ls: 0.4 }),
                      marginTop: u(3),
                    }}
                  >
                    {new Date(w.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  {w.message && (
                    <p
                      style={{
                        ...txt(F.sans, 10.5, 1.6, { color: ink, align: "left" }),
                        marginTop: u(8),
                        paddingTop: u(8),
                        borderTop: "1px dashed rgb(90 42 42 / 0.25)",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {w.message}
                    </p>
                  )}
                </div>
              ))}
              {wishes.length === 0 && (
                <p
                  style={{
                    ...txt(F.sans, 10.5, 1.4, { color: "#f4efe6" }),
                    textShadow: "0 1px 6px rgb(0 0 0 / 0.5)",
                  }}
                >
                  {group
                    ? "Belum ada pesan. Jadilah yang pertama!"
                    : "Belum ada ucapan. Jadilah yang pertama!"}
                </p>
              )}
              {wishes.length > shown && (
                <div style={{ textAlign: "center", marginTop: u(16) }}>
                  <button
                    type="button"
                    onClick={() => setShown((s) => s + 5)}
                    style={{
                      padding: `${u(7)} ${u(22)}`,
                      borderRadius: 999,
                      border: "1px solid rgb(244 240 230 / 0.8)",
                      background: "rgb(20 12 10 / 0.35)",
                      ...txt(F.sans, 10, 1, { color: "#f4f0e6", ls: 0.4 }),
                      pointerEvents: "auto",
                      cursor: "pointer",
                    }}
                  >
                    Lihat ucapan lainnya
                  </button>
                </div>
              )}
            </div>
          </div>
        </StickyPanel>
      </EnterGroup>
    </Section>
  );
}
