"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { StickyPhoto } from "../art/StickyPhoto";
import { Anim, Curtain, F, Section, txt, u } from "../canvas";

/**
 * Ucapan (Klise Hitam): blok berlatar foto hitam-putih gelap. Judul serif
 * "Share Your Blessing", ajakan singkat, form di panel gelap transparan
 * (isian krem membulat, tombol krem "Kirim Ucapan"), lalu daftar ucapan
 * sebagai kartu krem di dalam kotak yang bergulir sendiri (bagian bawah
 * memudar + petunjuk geser, muat 5 berikutnya saat sampai dasar) — halaman
 * tidak memanjang. Tanpa rekap kehadiran.
 * Animasi: judul naik dari balik garis, form naik, kartu ucapan naik
 * bergiliran; ucapan yang baru dikirim masuk dari atas daftar dengan sorot.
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
const ink = "#1c1c1c";
const faint = "#7a766e";

const label: React.CSSProperties = {
  ...txt(F.sans, 12, 1, { weight: 700, align: "left", color: "rgb(244 242 236 / 0.85)" }),
  display: "block",
  marginTop: u(16),
  marginBottom: u(6),
};
const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  padding: `${u(9)} ${u(14)}`,
  border: 0,
  borderRadius: u(8),
  background: "rgb(244 242 236 / 0.92)",
  color: ink,
  fontFamily: F.sans,
  // ≥16px agar iPhone tidak memperbesar layar saat mengetik
  fontSize: `max(16px, ${u(13)})`,
  outline: "none",
};
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (iso: string) => {
  const t = new Date(iso);
  return `${pad(t.getDate())}/${pad(t.getMonth() + 1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
};

export function KliseHitamWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [att, setAtt] = useState<Att | "">("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(5);
  // nama ucapan yang baru dikirim → kartunya masuk dari atas dengan sorot singkat
  const [fresh, setFresh] = useState<string | null>(null);
  // kotak daftar bergulir sendiri: `more` = masih ada ucapan di bawah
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
  const d = inv.data;
  const bg: Photo | undefined =
    d.gallery[6] ?? d.gallery[0] ?? (isCouple(inv) ? inv.data.photos.cover : undefined);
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
    setFresh(name.trim());
    setMsg("");
    showToast(
      group ? "Terima kasih atas konfirmasi & pesannya!" : "Terima kasih atas konfirmasi & doanya!",
    );
  };

  return (
    <Section id="ucapan" style={{ padding: `${u(90)} ${u(24)} ${u(70)}`, overflow: "clip" }}>
      <StickyPhoto
        photo={bg}
        radius={`0 0 ${u(14)} ${u(14)}`}
        filter="grayscale(1) brightness(0.55)"
      />
      <div style={{ position: "relative" }}>
        <Anim>
          <h2 style={{ ...txt(F.serif, 38, 1.05), textShadow: "0 2px 14px rgb(0 0 0 / 0.5)" }}>
            <Curtain>{group ? "Leave a Message" : "Share Your Blessing"}</Curtain>
          </h2>
          <p
            className="kh-rise"
            style={{ ...txt(F.sans, 12.5, 1.55), marginTop: u(16), ["--d" as string]: "0.15s" }}
          >
            Mohon konfirmasi kehadiran Anda,
            <br />
            {group
              ? "dan tinggalkan pesan & kesan untuk kami."
              : "dan kirimkan ucapan serta doa untuk kami."}
          </p>
          <form
            onSubmit={submit}
            className="kh-rise"
            style={{
              marginTop: u(30),
              padding: `${u(8)} ${u(18)} ${u(22)}`,
              background: "rgb(0 0 0 / 0.5)",
              borderRadius: u(10),
              ["--d" as string]: "0.3s",
            }}
          >
            <label htmlFor="kh-name" style={label}>
              Nama
            </label>
            <input
              id="kh-name"
              style={field}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="Nama Anda"
              autoComplete="name"
            />
            <label htmlFor="kh-att" style={label}>
              Kehadiran
            </label>
            <select
              id="kh-att"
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
            <label htmlFor="kh-msg" style={label}>
              {group ? "Pesan & kesan" : "Ucapan & doa"}
            </label>
            <textarea
              id="kh-msg"
              style={{ ...field, minHeight: u(96), resize: "vertical" }}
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
                ...txt(F.sans, 9.5, 1, { color: "rgb(244 242 236 / 0.6)", align: "right" }),
                marginTop: u(6),
              }}
            >
              {msg.length}/{MAX}
            </p>
            {err && (
              <p
                role="alert"
                style={{ ...txt(F.sans, 11, 1.4, { color: "#ffb4a8" }), marginTop: u(6) }}
              >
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
                height: u(40),
                marginTop: u(14),
                borderRadius: u(4),
                background: "var(--inv-paper)",
                ...txt(F.sans, 13, 1, { color: ink, weight: 700, ls: 0.4 }),
                opacity: busy ? 0.6 : 1,
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              {busy ? "Mengirim…" : group ? "Kirim Pesan" : "Kirim Ucapan"}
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
                    ...txt(F.sans, 11, 1, { color: "rgb(244 242 236 / 0.75)" }),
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
        </Anim>

        <p
          style={{
            ...txt(F.sans, 11, 1, { ls: 2, color: "rgb(244 242 236 / 0.75)" }),
            marginTop: u(40),
          }}
        >
          {group ? "PESAN & KESAN" : "UCAPAN & DOA"} ({wishes.length})
        </p>
        <Anim>
          <div
            ref={listRef}
            onScroll={measure}
            style={{
              margin: `${u(14)} 0 0`,
              maxHeight: u(470),
              overflowY: "auto",
              ...(more && {
                maskImage: `linear-gradient(#000 calc(100% - ${u(70)}), transparent)`,
                WebkitMaskImage: `linear-gradient(#000 calc(100% - ${u(70)}), transparent)`,
              }),
              display: "grid",
              gap: u(12),
              pointerEvents: "auto",
            }}
          >
            {wishes.slice(0, shown).map((w, i) => (
              <div
                // kunci stabil: ucapan baru di atas tidak me-mount ulang kartu lain
                key={w.id ?? `${w.createdAt}-${w.name}`}
                className={i === 0 && fresh !== null && w.name === fresh ? "kh-new" : "kh-rise"}
                style={{
                  ["--d" as string]: `${(i % 5) * 0.12}s`,
                  background: "rgb(244 242 236 / 0.94)",
                  borderRadius: u(8),
                  padding: `${u(14)} ${u(16)}`,
                }}
              >
                <p
                  style={{
                    ...txt(F.sans, 13.5, 1.3, { color: ink, weight: 700, align: "left" }),
                    overflowWrap: "anywhere",
                  }}
                >
                  {w.name}
                </p>
                <p
                  style={{
                    ...txt(F.sans, 9.5, 1.4, { color: faint, align: "left" }),
                    marginTop: u(4),
                  }}
                >
                  {w.attendance && (
                    <>
                      <span
                        style={{
                          padding: `${u(1)} ${u(7)}`,
                          border: `1px solid ${faint}`,
                          borderRadius: 999,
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
                      ...txt(F.sans, 12.5, 1.55, { color: "#33312d", align: "left" }),
                      marginTop: u(8),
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
              <p style={{ ...txt(F.sans, 12, 1.5), padding: u(12) }}>
                Belum ada ucapan. Jadilah yang pertama!
              </p>
            )}
          </div>
        </Anim>
        {more && (
          <p
            aria-hidden
            style={{
              ...txt(F.sans, 10, 1, { ls: 1, color: "rgb(244 242 236 / 0.7)" }),
              marginTop: u(10),
            }}
          >
            geser untuk ucapan lainnya ↓
          </p>
        )}
        {wishes.length > shown && (
          <p style={{ textAlign: "center", marginTop: u(16) }}>
            <button
              type="button"
              onClick={() => setShown((s) => s + 5)}
              style={{
                height: u(34),
                padding: `0 ${u(22)}`,
                borderRadius: 999,
                border: "1px solid rgb(244 242 236 / 0.7)",
                ...txt(F.sans, 11.5, 1, { ls: 0.6 }),
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              Muat lagi
            </button>
          </p>
        )}
      </div>
    </Section>
  );
}
