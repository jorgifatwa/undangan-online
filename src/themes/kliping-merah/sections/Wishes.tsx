"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { HeadingNote } from "../art/HeadingNote";
import { CrumpledTape, MaskingTape } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";
import { occasionDecor } from "../occasion";

/**
 * Ucapan (Kliping Merah): catatan "SHARE YOUR / BLESSING", garis merah, pil
 * mesin ketik, lalu form di atas kertas catatan berselotip (isian bergaris
 * seperti formulir kertas, kolom ucapan bergaris buku tulis, tombol KIRIM
 * merah seperti tombol SALIN di Wedding Gift) dan daftar ucapan sebagai kartu
 * catatan kecil yang miring bergantian. Label berbahasa Indonesia (diisi tamu).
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
const red = "var(--inv-red)";
const ink = "#2a2a2a";
const faint = "#8a8580";
const rule = "rgb(0 0 0 / 0.3)";

const type = (size: number, o: Parameters<typeof txt>[3] = {}) =>
  txt(F.type, size, 1.4, { color: ink, align: "left", ...o });
const label: React.CSSProperties = {
  ...type(9.5, { color: faint, ls: 1.6 }),
  textTransform: "uppercase",
  display: "block",
  marginTop: u(18),
};
/** Isian bergaya formulir kertas: tanpa kotak, hanya garis bawah. */
const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  padding: `${u(6)} ${u(2)}`,
  border: 0,
  borderBottom: `1px solid ${rule}`,
  borderRadius: 0,
  background: "transparent",
  color: ink,
  fontFamily: F.type,
  // ≥16px agar iPhone tidak memperbesar layar saat mengetik
  fontSize: `max(16px, ${u(13)})`,
  outline: "none",
};
/** Garis buku tulis untuk kolom ucapan (line-height 26 kanvas). */
const LINE = 26;
const lined: React.CSSProperties = {
  ...field,
  borderBottom: 0,
  minHeight: u(LINE * 4 + 4),
  padding: `0 ${u(2)}`,
  lineHeight: u(LINE),
  backgroundImage: `repeating-linear-gradient(transparent 0 calc(${u(LINE)} - 1px), ${rule} calc(${u(LINE)} - 1px) ${u(LINE)})`,
  backgroundAttachment: "local",
  resize: "vertical",
};
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (iso: string) => {
  const t = new Date(iso);
  return `${pad(t.getDate())}/${pad(t.getMonth() + 1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
};

export function KlipingMerahWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [att, setAtt] = useState<Att | "">("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(5);
  // kotak daftar ucapan bergulir sendiri: `more` = masih ada ucapan di bawah
  // (bagian bawah memudar + petunjuk geser); sampai dasar → muat 5 berikutnya
  const listRef = useRef<HTMLDivElement | null>(null);
  const [more, setMore] = useState(false);
  const total = gb.wishes.length;
  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const left = el.scrollHeight - el.scrollTop - el.clientHeight;
    setMore(left > 8);
    if (left < 40) setShown((n) => (n < total ? n + 5 : n));
  }, [total]);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, shown]);
  const { wishes } = gb;
  // reuni/komunitas: pesan & kesan untuk panitia dan teman-teman (bukan doa restu)
  const decor = occasionDecor(inv);
  const group = decor.group;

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
    <Section id="ucapan" style={{ paddingBottom: u(60) }}>
      <HeadingNote lines={group ? ["LEAVE YOUR", "MESSAGE"] : ["SHARE YOUR", "BLESSING"]} />
      <span
        aria-hidden
        style={{
          display: "block",
          width: u(307),
          height: 1,
          margin: `${u(71)} auto 0`,
          background: red,
        }}
      />
      <p
        style={{
          ...txt(F.type, 12.5, 18, { color: "var(--inv-ink)" }),
          width: u(266),
          height: u(81),
          margin: `${u(44)} auto 0`,
          border: `1px solid ${red}`,
          borderRadius: 999,
          display: "grid",
          placeItems: "center",
        }}
      >
        <span>
          Kindly confirm &amp;
          <br />
          {group ? "leave a message for us" : "write your wishes for us"}
        </span>
      </p>

      {/* form di atas kertas catatan berselotip */}
      <Anim kind="group">
        <div
          className="km-drop"
          style={{
            position: "relative",
            width: u(340),
            margin: `${u(64)} auto 0`,
            ["--r0" as string]: "-4deg",
          }}
        >
          <form
            onSubmit={submit}
            style={{
              ...paperBg("#f3f0e8"),
              boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.14)`,
              padding: `${u(34)} ${u(26)} ${u(26)}`,
            }}
          >
            <p style={{ ...type(13, { weight: 700, ls: 2, align: "center" }) }}>
              {group ? "* TULIS PESAN *" : "* TULIS UCAPAN *"}
            </p>
            <div style={{ borderTop: `1px dashed ${rule}`, marginTop: u(12) }} />
            <label htmlFor="km-name" style={label}>
              Nama
            </label>
            <input
              id="km-name"
              style={field}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="Nama Anda"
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
              <option value="" disabled>
                Pilih kehadiran
              </option>
              {OPTIONS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <label htmlFor="km-msg" style={label}>
              {group ? "Pesan & kesan" : "Ucapan & doa"}
            </label>
            <textarea
              id="km-msg"
              style={{ ...lined, marginTop: u(4) }}
              value={msg}
              onChange={(e) => setMsg(e.target.value.slice(0, MAX))}
              placeholder={
                group
                  ? "Tulis pesan & kesan untuk panitia dan teman-teman"
                  : `Tulis ucapan untuk kedua ${decor.couple}`
              }
            />
            <p style={{ ...type(8.5, { color: faint, align: "right" }), marginTop: u(4) }}>
              {msg.length}/{MAX}
            </p>
            {err && (
              <p role="alert" style={{ ...type(10.5, { color: "#9b1c1c" }), marginTop: u(6) }}>
                {err}
              </p>
            )}
            <Honeypot value={hp} onChange={setHp} />
            <button
              type="submit"
              disabled={busy}
              style={{
                display: "block",
                width: "100%",
                height: u(38),
                marginTop: u(16),
                borderRadius: u(3),
                background: red,
                ...type(11.5, { color: "#fff", weight: 700, ls: 2.5, align: "center" }),
                boxShadow: `0 ${u(2)} ${u(4)} rgb(0 0 0 / 0.2)`,
                opacity: busy ? 0.6 : 1,
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              {busy ? "MENGIRIM…" : group ? "KIRIM PESAN" : "KIRIM UCAPAN"}
            </button>
            {(msg || att) && (
              <p style={{ textAlign: "center", marginTop: u(10) }}>
                <button
                  type="button"
                  onClick={() => {
                    setMsg("");
                    setAtt("");
                    setErr(null);
                  }}
                  style={{
                    ...type(10, { color: faint, align: "center" }),
                    textDecoration: "underline",
                    pointerEvents: "auto",
                    cursor: "pointer",
                  }}
                >
                  Batal
                </button>
              </p>
            )}
          </form>
          <MaskingTape
            tone="yellow"
            className="km-tape"
            style={{
              position: "absolute",
              left: "50%",
              top: u(-12),
              width: u(84),
              height: u(26),
              transform: "translateX(-50%) rotate(-3deg)",
              ["--d" as string]: "0.75s",
            }}
          />
        </div>
      </Anim>

      {/* daftar ucapan: kartu catatan kecil, miring bergantian */}
      <p
        style={{
          ...type(10, { color: faint, ls: 2, align: "center" }),
          marginTop: u(56),
        }}
      >
        — {group ? "PESAN & KESAN" : "UCAPAN & DOA"} ({wishes.length}) —
      </p>
      <Anim kind="group">
        <div
          ref={listRef}
          onScroll={measure}
          style={{
            width: u(380),
            margin: `${u(18)} auto 0`,
            maxHeight: u(500),
            overflowY: "auto",
            ...(more && {
              maskImage: `linear-gradient(#000 calc(100% - ${u(70)}), transparent)`,
              WebkitMaskImage: `linear-gradient(#000 calc(100% - ${u(70)}), transparent)`,
            }),
            padding: `${u(18)} ${u(20)} ${u(10)}`,
            pointerEvents: "auto",
          }}
        >
          {wishes.slice(0, shown).map((w, i) => {
            const tilt = i % 2 ? 1 : -1;
            // ditempel bergiliran; ucapan baru (setelah Kirim / Muat lagi) ikut "ditempel"
            const d = (i % 5) * 0.15;
            return (
              <div
                key={w.id ?? w.createdAt + i}
                className="km-drop"
                style={{
                  ["--d" as string]: `${d}s`,
                  ["--r0" as string]: `${tilt * 6}deg`,
                  position: "relative",
                  marginTop: i ? u(26) : 0,
                  transform: `rotate(${tilt}deg)`,
                }}
              >
                <div
                  style={{
                    ...paperBg("#faf8f2"),
                    boxShadow: `0 ${u(2)} ${u(7)} rgb(0 0 0 / 0.12)`,
                    padding: `${u(20)} ${u(18)} ${u(18)}`,
                  }}
                >
                  <p
                    style={{
                      ...txt(F.hand, 15, 1.25, { color: red, ls: 1, align: "left" }),
                      textTransform: "uppercase",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {w.name}
                  </p>
                  <p style={{ ...type(8.5, { color: faint, ls: 0.6 }), marginTop: u(4) }}>
                    {w.attendance && (
                      <>
                        <span
                          style={{
                            padding: `0 ${u(5)}`,
                            border: `1px solid ${faint}`,
                            borderRadius: u(2),
                            textTransform: "uppercase",
                          }}
                        >
                          {LABEL[w.attendance as Att] ?? w.attendance}
                        </span>{" "}
                      </>
                    )}
                    {stamp(w.createdAt)}
                  </p>
                  {w.message && (
                    <p
                      style={{
                        ...type(12, { color: ink }),
                        lineHeight: 1.6,
                        marginTop: u(10),
                        paddingTop: u(10),
                        borderTop: `1px dashed ${rule}`,
                        overflowWrap: "anywhere",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {w.message}
                    </p>
                  )}
                </div>
                {/* potongan selotip di sudut, kiri/kanan bergantian */}
                <CrumpledTape
                  seed={i % 2 ? 9 : 3}
                  className="km-tape"
                  style={{
                    ["--d" as string]: `${d + 0.7}s`,
                    position: "absolute",
                    top: u(-10),
                    [i % 2 ? "right" : "left"]: u(14),
                    width: u(52),
                    height: u(20),
                    transform: `rotate(${i % 2 ? 24 : -24}deg)`,
                  }}
                />
              </div>
            );
          })}
          {wishes.length === 0 && (
            <p style={{ ...type(11.5, { color: faint, align: "center" }), padding: u(12) }}>
              Belum ada ucapan. Jadilah yang pertama!
            </p>
          )}
        </div>
      </Anim>
      {more && (
        <p
          aria-hidden
          style={{
            ...type(9.5, { color: "#8a8580", ls: 1.4, align: "center" }),
            marginTop: u(8),
          }}
        >
          geser untuk ucapan lainnya ↓
        </p>
      )}
      {wishes.length > shown && (
        <p style={{ textAlign: "center", marginTop: u(20) }}>
          <button
            type="button"
            onClick={() => setShown((s) => s + 5)}
            style={{
              height: u(32),
              padding: `0 ${u(22)}`,
              borderRadius: 999,
              border: `1px solid ${red}`,
              ...type(10.5, { color: red, ls: 1.2, align: "center" }),
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            MUAT LAGI
          </button>
        </p>
      )}
    </Section>
  );
}
