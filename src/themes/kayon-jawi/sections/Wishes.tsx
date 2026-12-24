"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { IconHeart } from "../art/Ornaments";
import { Anim, Batik, F, Fade, Heading, IVORY2, Section, txt, u } from "../canvas";

/**
 * Ucapan & Doa (Kayon Jawi, sama dengan referensi): kepala "Pandonga
 * Pangestu", form putih membulat (Nama, ucapan, tombol marun "Kirim Ucapan"
 * berikon hati), lalu kartu ucapan bergaris emas di kiri (nama marun, isi,
 * waktu relatif). Daftar ucapan berada di kotak yang bergulir sendiri
 * (preferensi pemilik) — memuat 5 berikutnya saat sampai dasar.
 */
const MAX = 1000;

function ago(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "baru saja";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} hari lalu`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo} bulan lalu`;
  return `${Math.floor(mo / 12)} tahun lalu`;
}

const field: React.CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  borderRadius: u(12),
  border: "1px solid var(--inv-paper-3)",
  background: "var(--inv-paper)",
  padding: `0 ${u(16)}`,
  color: "var(--inv-ink)",
  fontFamily: F.sans,
  // ≥16px agar iPhone tidak memperbesar layar saat mengetik
  fontSize: `max(16px, ${u(14)})`,
  outline: "none",
};

export function KayonJawiWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(5);
  const [fresh, setFresh] = useState<string | null>(null);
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Nama belum diisi.");
    if (!msg.trim()) return setErr("Ucapan belum diisi.");
    setBusy(true);
    const r = await gb.submit({ name, message: msg.trim(), website: hp });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setErr(null);
    setFresh(name.trim());
    setMsg("");
    listRef.current?.scrollTo({ top: 0 });
    showToast(isCouple(inv) ? "Matur nuwun atas ucapan & doanya!" : "Matur nuwun atas pesannya!");
  };

  const pair = isCouple(inv);
  return (
    <Section
      id="ucapan"
      bg="var(--inv-paper-2)"
      style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}
    >
      <Fade edge="top" h={112} color={IVORY2} />
      <Batik size={180} opacity={0.04} />
      <Anim style={{ position: "relative", zIndex: 6 }}>
        <Heading
          label={pair ? "Pandonga Pangestu" : "Tembung Kangen"}
          title={pair ? "Ucapan & Doa" : "Pesan & Kesan"}
          dividerGap={24}
        />
      </Anim>
      <Anim style={{ position: "relative", zIndex: 6 }}>
        <form
          onSubmit={submit}
          className="kj-up"
          style={{
            position: "relative",
            marginTop: u(40),
            display: "grid",
            gap: u(12),
            borderRadius: u(24),
            border: "1px solid rgb(184 145 47 / 0.45)",
            background: "rgb(255 255 255 / 0.85)",
            padding: u(20),
          }}
        >
          <input
            aria-label="Nama"
            placeholder="Nama"
            maxLength={80}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ ...field, height: u(44) }}
          />
          <textarea
            aria-label={pair ? "Ucapan & doa" : "Pesan & kesan"}
            placeholder={pair ? "Tulis ucapan & doa terbaikmu…" : "Tulis pesan & kenanganmu…"}
            rows={3}
            maxLength={MAX}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            style={{ ...field, padding: `${u(12)} ${u(16)}`, resize: "none", lineHeight: 1.5 }}
          />
          {err && (
            <p role="alert" style={txt(F.sans, 12, 1.4, { color: "#b3261e", align: "left" })}>
              {err}
            </p>
          )}
          <Honeypot value={hp} onChange={setHp} />
          <button
            type="submit"
            disabled={busy || !name.trim() || !msg.trim()}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: u(8),
              width: "100%",
              minHeight: u(46),
              borderRadius: u(12),
              background: "var(--inv-accent)",
              ...txt(F.sans, 14, 1, { color: "var(--inv-paper)", weight: 500 }),
              opacity: busy || !name.trim() || !msg.trim() ? 0.4 : 1,
              cursor: "pointer",
            }}
          >
            <IconHeart style={{ width: u(16), height: u(16) }} />
            {busy ? "Mengirim…" : "Kirim Ucapan"}
          </button>
        </form>
      </Anim>
      <div
        ref={listRef}
        onScroll={measure}
        style={{
          position: "relative",
          zIndex: 6,
          marginTop: u(32),
          maxHeight: u(460),
          overflowY: "auto",
          overscrollBehavior: "contain",
          display: "grid",
          alignContent: "start",
          gap: u(12),
          padding: `${u(2)} ${u(2)} ${u(14)}`,
          ...(more && {
            maskImage: `linear-gradient(#000 calc(100% - ${u(60)}), transparent)`,
            WebkitMaskImage: `linear-gradient(#000 calc(100% - ${u(60)}), transparent)`,
          }),
        }}
      >
        {wishes.slice(0, shown).map((w, i) => (
          <div
            key={w.id ?? `${w.createdAt}-${w.name}`}
            className={i === 0 && fresh !== null && w.name === fresh ? "kj-new" : undefined}
            style={{
              position: "relative",
              borderRadius: u(16),
              borderLeft: `${u(3)} solid var(--inv-gold)`,
              background: "rgb(255 255 255 / 0.75)",
              padding: u(16),
              boxShadow: "0 10px 20px -16px rgb(61 26 29 / 0.6)",
              textAlign: "left",
            }}
          >
            <p
              style={{
                ...txt(F.sans, 14, 1.4, { color: "var(--inv-accent)", weight: 600, align: "left" }),
                overflowWrap: "anywhere",
              }}
            >
              {w.name}
            </p>
            {w.message && (
              <p
                style={{
                  ...txt(F.sans, 13, 1.625, { color: "var(--inv-ink-2)", align: "left" }),
                  marginTop: u(6),
                  whiteSpace: "pre-line",
                  overflowWrap: "anywhere",
                }}
              >
                {w.message}
              </p>
            )}
            <p
              suppressHydrationWarning
              style={{
                ...txt(F.sans, 10, 1.4, { color: "rgb(109 90 75 / 0.7)", align: "left" }),
                marginTop: u(8),
              }}
            >
              {ago(w.createdAt)}
            </p>
          </div>
        ))}
        {wishes.length === 0 && (
          <p style={{ ...txt(F.sans, 13, 1.5, { color: "var(--inv-ink-2)" }), padding: u(12) }}>
            Belum ada ucapan. Jadilah yang pertama!
          </p>
        )}
      </div>
      {more && (
        <p
          aria-hidden
          style={{
            position: "relative",
            zIndex: 6,
            ...txt(F.sans, 10, 1, { color: "var(--inv-ink-2)" }),
            letterSpacing: "0.1em",
            marginTop: u(10),
          }}
        >
          geser untuk ucapan lainnya ↓
        </p>
      )}
    </Section>
  );
}
