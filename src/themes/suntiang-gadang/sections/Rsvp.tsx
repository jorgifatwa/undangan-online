"use client";

import { useState } from "react";

import { firstEvent } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { Honeypot, useGuestbook } from "../../_shared/runtime/guestbook";
import { IMG } from "../art/img";
import {
  Caps,
  Deco,
  IconCircleCheck,
  IconCircleX,
  IconSend,
  Rv,
  SeamMist,
  Section,
  Words,
} from "../canvas";

/**
 * Section Kehadiran (sama dengan referensi): kertas gading bersongket samar,
 * kabut di sambungan atas, dua sudut kaluak; kartu formulir berpita songket
 * — Nama, "Akan hadir" / "Belum bisa hadir", ucapan (opsional), "Kirim
 * Konfirmasi".
 */
export const FIELD =
  "w-full rounded-xl border border-[var(--sg-paper-3)] bg-[var(--sg-paper)] px-4 text-base text-[var(--sg-ink)] outline-none transition focus:border-[var(--sg-gold)]";

type Att = "HADIR" | "TIDAK_HADIR";

/** Seminggu sebelum acara pertama, mis. "12 Desember 2026". */
function deadline(date: string): string {
  const d = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 7);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function SuntiangGadangRsvp() {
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
  const ev = inv.data.events.length ? firstEvent(inv.data.events) : null;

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
        className={cn(
          "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition",
          on
            ? "border-[var(--sg-red)] bg-[var(--sg-red)] text-[var(--sg-paper)]"
            : "border-[var(--sg-paper-3)] bg-[var(--sg-paper)] text-[var(--sg-ink-2)] hover:border-[rgb(var(--sg-red-rgb)/0.4)]",
        )}
      >
        {icon}
        {label}
      </button>
    );
  };

  return (
    <Section id="rsvp" className="sg-paper isolate px-6 pt-36 pb-24">
      <SeamMist src={IMG.kabut2} />
      <div aria-hidden className="sg-songket-faint" />
      <Deco
        src={IMG.kaluakCorner}
        sizes="80px"
        className="absolute top-16 left-2 h-auto w-20 opacity-80"
      />
      <Deco
        src={IMG.kaluakCorner}
        sizes="80px"
        className="absolute top-16 right-2 h-auto w-20 -scale-x-100 opacity-80"
      />
      <div className="relative text-center">
        <Caps ls="0.42em" className="text-[var(--sg-red)]">
          Konfirmasi
        </Caps>
        <Words
          text="Kehadiran"
          className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
        />
      </div>
      <Rv v="up" d={0.2}>
        <p className="sg-font-body mx-auto mt-4 max-w-xs text-center text-[13px] leading-relaxed text-[var(--sg-ink-2)]">
          {ev
            ? `Mohon konfirmasi sebelum ${deadline(ev.date)} ya.`
            : "Mohon konfirmasi kehadiranmu ya."}
        </p>
      </Rv>
      <div style={{ perspective: 900 }}>
        <Rv v="tilt" d={0.2}>
          <div className="relative mt-10 overflow-hidden rounded-[22px] border border-[rgb(var(--sg-gold-rgb)/0.6)] bg-white/85 p-6 pt-8 shadow-[0_24px_40px_-28px_rgba(60,20,10,0.7)]">
            <div
              aria-hidden
              className="sg-songket absolute inset-x-0 top-0 h-2.5"
              style={{ boxShadow: "inset 0 -1.5px 0 #c9a227" }}
            />
            {sent ? (
              <p
                role="status"
                className="sg-font-body py-4 text-center text-[14px] leading-relaxed text-[var(--sg-ink)]"
              >
                Tarimo kasih, <strong>{name.trim()}</strong>!{" "}
                {sent === "HADIR"
                  ? pair
                    ? `Sampai jumpa di hari ${inv.eventType === "LAMARAN" ? "maminang" : "baralek"} kami.`
                    : "Sampai jumpa di hari pertemuan!"
                  : pair
                    ? "Doa baikmu sudah lebih dari cukup bagi kami."
                    : "Semoga kita bisa berjumpa di lain kesempatan."}
              </p>
            ) : (
              <form onSubmit={submit} className="sg-font-body space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--sg-ink-2)]">Nama</span>
                  <input
                    placeholder="Nama kamu"
                    value={name}
                    maxLength={80}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    className={cn(FIELD, "mt-1.5 h-11")}
                  />
                </label>
                <div role="group" aria-label="Kehadiran">
                  <span className="text-xs font-medium text-[var(--sg-ink-2)]">Kehadiran</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {choice(
                      "HADIR",
                      "Akan hadir",
                      <IconCircleCheck
                        className={cn("h-4 w-4 shrink-0", att !== "HADIR" && "text-[#4e7a4a]")}
                      />,
                    )}
                    {choice(
                      "TIDAK_HADIR",
                      "Belum bisa hadir",
                      <IconCircleX
                        className={cn(
                          "h-4 w-4 shrink-0",
                          att !== "TIDAK_HADIR" && "text-[var(--sg-red)]",
                        )}
                      />,
                    )}
                  </div>
                </div>
                <label className="block">
                  <span className="text-xs font-medium text-[var(--sg-ink-2)]">
                    Ucapan &amp; doa (opsional)
                  </span>
                  <textarea
                    rows={3}
                    placeholder={
                      pair
                        ? "Tulis ucapan & doa terbaikmu…"
                        : "Tulis pesan untuk panitia & kawan-kawan…"
                    }
                    value={msg}
                    maxLength={1000}
                    onChange={(e) => setMsg(e.target.value)}
                    className={cn(FIELD, "mt-1.5 resize-none py-3")}
                  />
                </label>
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
                  disabled={busy || !name.trim() || !att}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sg-red)] text-sm font-medium text-[var(--sg-paper)] transition hover:bg-[var(--sg-red-2)] disabled:opacity-40"
                >
                  <IconSend className="h-4 w-4" />
                  {busy ? "Mengirim…" : "Kirim Konfirmasi"}
                </button>
              </form>
            )}
          </div>
        </Rv>
      </div>
    </Section>
  );
}
