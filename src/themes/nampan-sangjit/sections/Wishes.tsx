"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { IMG } from "../art/img";
import { Deco, IconSend, Tassel } from "../art/Ornaments";
import { JadePlatter } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";
import { FIELD } from "./Rsvp";

/**
 * Nampan Ucapan (sama dengan referensi): piring giok & peoni di kepala
 * nampan; kartu formulir (Nama, ucapan, "Kirim ucapan"), lalu tiap ucapan =
 * kartu merah bergaris emas dengan jumbai giok di kiri (nama emas, isi,
 * waktu). Daftar ucapan berada di kotak yang bergulir sendiri (preferensi
 * pemilik) dan memuat 5 berikutnya saat sampai dasar.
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

export function NampanSangjitWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<{ text: string; soft: boolean } | null>(null);
  const [shown, setShown] = useState(5);
  const [fresh, setFresh] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const wishes = gb.wishes.filter((w) => w.message);
  const total = wishes.length;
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
  const pair = isCouple(inv);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr({ text: "Nama belum diisi.", soft: false });
    if (!msg.trim()) return setErr({ text: "Ucapan belum diisi.", soft: false });
    setBusy(true);
    const r = await gb.submit({ name, message: msg.trim(), website: hp });
    setBusy(false);
    if (!r.ok) return setErr({ text: r.error, soft: !!r.soft });
    setErr(null);
    setFresh(name.trim());
    setMsg("");
    listRef.current?.scrollTo({ top: 0 });
    showToast(isCouple(inv) ? "Terima kasih atas ucapannya!" : "Terima kasih atas pesannya!");
  };

  return (
    <Nampan
      id="ucapan"
      header={
        <>
          <JadePlatter
            style={{ ...ORN, left: 28, top: 36, width: 92, transform: "rotate(-12deg)" }}
          />
          <Deco
            src={IMG.peoni}
            sizes="178px"
            style={{ ...ORN, right: -20, top: 12, width: 178, transform: "scaleX(-1)" }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title={pair ? "Ucapan untuk kami" : "Pesan & kesan"} />
        <form
          onSubmit={submit}
          className="ns-card ns-font-body ns-up"
          style={{
            marginTop: 32,
            display: "grid",
            gap: 12,
            padding: "20px 20px 24px",
            ["--d" as string]: "0.1s",
          }}
        >
          <input
            aria-label="Nama"
            placeholder="Nama"
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="ns-input"
            style={{ ...FIELD, height: 48 }}
          />
          <textarea
            aria-label="Ucapan"
            placeholder={pair ? "Tulis ucapanmu" : "Tulis pesan & kenanganmu"}
            rows={3}
            maxLength={MAX}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            className="ns-input"
            style={{ ...FIELD, padding: "12px 16px", resize: "none", lineHeight: 1.5 }}
          />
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
            disabled={busy || !name.trim() || !msg.trim()}
            className="ns-btn"
            style={{ width: "100%" }}
          >
            <IconSend style={{ width: 16, height: 16 }} /> {busy ? "Mengirim…" : "Kirim ucapan"}
          </button>
        </form>
      </Reveal>
      <div
        ref={listRef}
        onScroll={measure}
        style={{
          marginTop: 32,
          maxHeight: 470,
          overflowY: "auto",
          overscrollBehavior: "contain",
          display: "grid",
          alignContent: "start",
          gap: 16,
          padding: "2px 2px 14px",
          ...(more && {
            maskImage: "linear-gradient(#000 calc(100% - 60px), transparent)",
            WebkitMaskImage: "linear-gradient(#000 calc(100% - 60px), transparent)",
          }),
        }}
      >
        {wishes.slice(0, shown).map((w, i) => (
          <div
            key={w.id ?? `${w.createdAt}-${w.name}`}
            className={["ns-font-body", i === 0 && fresh !== null && w.name === fresh && "ns-new"]
              .filter(Boolean)
              .join(" ")}
            style={{
              position: "relative",
              borderRadius: 12,
              background: "var(--ns-red)",
              padding: "16px 20px 16px 46px",
              color: "#fff4e6",
              boxShadow: "0 10px 18px -10px rgb(60 5 10 / 0.8), 0 0 0 1.5px var(--ns-gold)",
              textAlign: "left",
            }}
          >
            <Tassel
              fill="#e9a6a6"
              style={{ position: "absolute", left: 13, top: 12, height: 66, width: 17 }}
            />
            <p
              style={{
                fontSize: 14.5,
                fontWeight: 800,
                color: "#f7e2b0",
                overflowWrap: "anywhere",
              }}
            >
              {w.name}
            </p>
            <p
              style={{
                marginTop: 4,
                whiteSpace: "pre-line",
                overflowWrap: "anywhere",
                fontSize: 14.5,
                lineHeight: 1.625,
              }}
            >
              {w.message}
            </p>
            <p suppressHydrationWarning style={{ marginTop: 8, fontSize: 12, color: "#f3cfc4" }}>
              {ago(w.createdAt)}
            </p>
          </div>
        ))}
        {total === 0 && (
          <p
            className="ns-font-body"
            style={{ padding: 12, textAlign: "center", fontSize: 14, color: "var(--ink2)" }}
          >
            Belum ada ucapan. Jadilah yang pertama!
          </p>
        )}
      </div>
      {more && (
        <p
          aria-hidden
          className="ns-font-body"
          style={{
            marginTop: 10,
            textAlign: "center",
            fontSize: 11,
            letterSpacing: "0.08em",
            color: "var(--ink2)",
          }}
        >
          geser untuk ucapan lainnya ↓
        </p>
      )}
    </Nampan>
  );
}
