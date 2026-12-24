"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { Caps, IconHeart, Rv, RvDivider, Section, Words } from "../canvas";
import { FIELD } from "./Rsvp";

/**
 * Section Ucapan (sama dengan referensi): pita songket di atas, "Ucapan &
 * Doa", formulir (Nama, ucapan, "Kirim Ucapan"), lalu kartu ucapan putih
 * (nama merah, isi, waktu). Daftar ucapan berada di kotak yang bergulir
 * sendiri (preferensi pemilik) & memuat 5 berikutnya saat sampai dasar.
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

export function SuntiangGadangWishes() {
  const { inv, wishName, showToast } = useInvitation();
  const gb = useGuestbook();
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(wishName ?? "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<{ text: string; soft: boolean } | null>(null);
  const [shown, setShown] = useState(5);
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
    setMsg("");
    listRef.current?.scrollTo({ top: 0 });
    showToast(isCouple(inv) ? "Terima kasih atas ucapannya!" : "Terima kasih atas pesannya!");
  };

  return (
    <Section id="ucapan" className="sg-paper-2 px-6 pt-20 pb-28">
      <div
        aria-hidden
        className="sg-songket relative h-3"
        style={{ boxShadow: "inset 0 2px 0 #c9a227, inset 0 -2px 0 #c9a227" }}
      />
      <div className="relative text-center">
        <Caps ls="0.42em" className="text-[var(--sg-red)]">
          {pair ? "Doa & harapan" : "Kaba dari kawan"}
        </Caps>
        <Words
          text={pair ? "Ucapan & Doa" : "Pesan & Kesan"}
          className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
        />
      </div>
      <RvDivider className="mt-5" />
      <Rv v="up" d={0.2}>
        <form
          onSubmit={submit}
          className="sg-font-body mt-10 space-y-3 rounded-3xl border border-[rgb(var(--sg-gold-rgb)/0.4)] bg-white/80 p-5"
        >
          <input
            aria-label="Nama"
            placeholder="Nama"
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={cn(FIELD, "h-11")}
          />
          <textarea
            aria-label="Ucapan"
            placeholder={pair ? "Tulis ucapan & doa terbaikmu…" : "Tulis pesan & kenanganmu…"}
            rows={3}
            maxLength={MAX}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            className={cn(FIELD, "resize-none py-3")}
          />
          <Honeypot value={hp} onChange={setHp} />
          {err && (
            <p
              role={err.soft ? "status" : "alert"}
              className={cn(
                "text-[13px]",
                err.soft ? "text-[var(--sg-ink-2)]" : "text-[var(--sg-red)]",
              )}
            >
              {err.text}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !name.trim() || !msg.trim()}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sg-red)] text-sm font-medium text-[var(--sg-paper)] transition hover:opacity-90 disabled:opacity-40"
          >
            <IconHeart className="h-4 w-4" /> {busy ? "Mengirim…" : "Kirim Ucapan"}
          </button>
        </form>
      </Rv>
      <div
        ref={listRef}
        onScroll={measure}
        className="mt-8 max-h-[460px] space-y-3 overflow-y-auto overscroll-contain px-0.5 pb-3"
        style={
          more
            ? {
                maskImage: "linear-gradient(#000 calc(100% - 56px), transparent)",
                WebkitMaskImage: "linear-gradient(#000 calc(100% - 56px), transparent)",
              }
            : undefined
        }
      >
        {wishes.slice(0, shown).map((w) => (
          <div
            key={w.id ?? `${w.createdAt}-${w.name}`}
            className="sg-font-body rounded-2xl border border-[var(--sg-paper-3)] bg-white/70 p-4"
          >
            <p className="text-sm font-semibold [overflow-wrap:anywhere] text-[var(--sg-red)]">
              {w.name}
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed break-words whitespace-pre-line text-[var(--sg-ink-2)]">
              {w.message}
            </p>
            <p
              suppressHydrationWarning
              className="mt-2 text-[10px] text-[rgb(var(--sg-ink-2-rgb)/0.7)]"
            >
              {ago(w.createdAt)}
            </p>
          </div>
        ))}
        {total === 0 && (
          <p className="sg-font-body p-3 text-center text-[13px] text-[var(--sg-ink-2)]">
            Belum ada ucapan. Jadilah yang pertama!
          </p>
        )}
      </div>
      {more && (
        <p
          aria-hidden
          className="sg-font-body mt-2.5 text-center text-[11px] tracking-[0.08em] text-[var(--sg-ink-2)]"
        >
          geser untuk ucapan lainnya ↓
        </p>
      )}
    </Section>
  );
}
