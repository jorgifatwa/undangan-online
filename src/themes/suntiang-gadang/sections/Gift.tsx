"use client";

import Image from "next/image";
import { useState } from "react";

import { isGroupEvent } from "@/lib/event-types";
import { cn } from "@/lib/utils";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { IMG } from "../art/img";
import { CaranoMark, Caps, Deco, Fade, IconCopy, IconGift, Rv, Section, Words } from "../canvas";
import { ContactButton } from "./Couple";
import { Flag } from "./parts";

/**
 * Section Kado Digital (sama dengan referensi): halaman rumah gadang
 * berlatar sticky dengan umbul-umbul, kalimat pengantar, carano melayang;
 * tiap rekening = kartu songket merah berlapis gradasi (bank, nomor,
 * pemilik, "Salin Nomor"); kado fisik = kartu kertas dengan "Salin Alamat".
 */

function CopyBtn({ label, onCopy, light }: { label: string; onCopy: () => void; light?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        onCopy();
        setOn(true);
        window.setTimeout(() => setOn(false), 1600);
      }}
      className={cn(
        "sg-font-body inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition",
        light
          ? "border-[rgb(var(--sg-gold-3-rgb)/0.7)] bg-black/15 text-[var(--sg-paper)] hover:bg-black/25 active:bg-black/30"
          : "border-[rgb(var(--sg-gold-rgb)/0.6)] bg-white/60 text-[var(--sg-ink)] hover:bg-white active:bg-white",
      )}
    >
      <IconCopy className="h-3.5 w-3.5" />
      {on ? "Tersalin" : label}
    </button>
  );
}

export function SuntiangGadangGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g || (g.accounts.length === 0 && !g.physical && !g.qris)) return null;
  const ph = g.physical;
  const cards = g.accounts.length + (g.qris ? 1 : 0) + (ph ? 1 : 0);
  // reuni/komunitas mode "Iuran / HTM"
  const fee = g.mode === "fee" && isGroupEvent(inv.eventType);
  return (
    <Section id="amplop" style={{ minHeight: `${100 + 27 * cards}svh` }}>
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
      >
        <Deco
          src={IMG.halaman}
          className="absolute inset-0 h-full w-full object-cover"
          sizes="(max-width: 480px) 100vw, 480px"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(251,243,228,0.6) 0%, rgba(251,243,228,0.15) 35%, rgba(30,15,8,0.15) 100%)",
          }}
        />
        <div className="absolute bottom-[14%] left-[3%] h-[24%]">
          <Flag delay="-0.4s" />
        </div>
      </div>
      <Fade side="top" rgb="46,25,18" className="h-40" />
      <Fade side="bottom" rgb="251,243,228" className="h-44" />
      <div className="relative z-10 px-6 pt-[16svh] pb-[26svh]">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-red)]">
            {fee ? "Partisipasi" : "Tanda kasih"}
          </Caps>
          <Words
            text={fee ? "Iuran / HTM" : "Kado Digital"}
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
          />
        </div>
        <Rv v="up" d={0.2}>
          <p className="sg-font-body mx-auto mt-4 max-w-[320px] rounded-2xl bg-[rgb(var(--sg-paper-rgb)/0.85)] px-5 py-3.5 text-center text-[13px] leading-relaxed font-medium whitespace-pre-line text-[var(--sg-ink)] shadow-[0_12px_24px_-16px_rgba(40,20,10,0.6)]">
            {g.intro ?? fallback}
          </p>
        </Rv>
        <Rv v="zoom" d={0.3} t={1.7}>
          <Deco
            src={IMG.carano}
            sizes="96px"
            className="sg-float mx-auto mt-5 h-auto w-24 drop-shadow-[0_10px_12px_rgba(60,30,0,0.45)]"
          />
        </Rv>
        <div className="mt-6 space-y-5">
          {g.accounts.map((a, i) => (
            <div key={`${a.bank}-${a.number}`} style={{ perspective: 900 }}>
              <Rv v="tilt" d={i % 2 ? 0.25 : 0}>
                <div className="relative overflow-hidden rounded-[22px] p-6 text-[var(--sg-paper)] shadow-[0_24px_40px_-20px_rgba(60,8,12,0.9)] ring-1 ring-[var(--sg-gold)]">
                  <div aria-hidden className="sg-songket absolute inset-0" />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(120deg,rgba(60,6,10,0.9)_0%,rgba(122,18,24,0.72)_55%,rgba(30,22,18,0.85)_100%)]"
                  />
                  <CaranoMark fill="#f1d98a" className="absolute top-5 right-5 h-7 w-auto" />
                  <div className="relative">
                    <p className="sg-font-caps text-[10px] tracking-[0.4em] text-[var(--sg-gold-3)] uppercase">
                      {a.bank}
                    </p>
                    <p className="sg-font-display mt-3 text-[1.7rem] font-semibold tracking-[0.12em] break-all">
                      {a.number}
                    </p>
                    <p className="sg-font-body mt-1 text-sm opacity-90">a.n. {a.holder}</p>
                    <div className="mt-4">
                      <CopyBtn
                        light
                        label="Salin Nomor"
                        onCopy={() => copy(a.number.replace(/\s/g, ""), "Nomor rekening disalin")}
                      />
                    </div>
                  </div>
                </div>
              </Rv>
            </div>
          ))}
          {g.qris && (
            <Rv v="up" d={0.2}>
              <div className="relative rounded-[22px] border border-[rgb(var(--sg-gold-rgb)/0.6)] bg-[rgb(var(--sg-paper-rgb)/0.95)] p-6 text-center shadow-[0_18px_30px_-20px_rgba(40,20,10,0.6)]">
                <p className="sg-font-display text-xl font-semibold text-[var(--sg-ink)]">QRIS</p>
                <div className="relative mx-auto mt-3 aspect-square w-[220px] max-w-full overflow-hidden rounded-xl bg-white ring-1 ring-[var(--sg-gold)]">
                  <Image
                    src={g.qris.url}
                    alt={g.qris.alt ?? "Kode QRIS"}
                    fill
                    sizes="220px"
                    className="object-contain"
                  />
                </div>
              </div>
            </Rv>
          )}
          {ph && (
            <Rv v="up" d={0.2}>
              <div className="relative rounded-[22px] border border-[rgb(var(--sg-gold-rgb)/0.6)] bg-[rgb(var(--sg-paper-rgb)/0.95)] p-6 text-center shadow-[0_18px_30px_-20px_rgba(40,20,10,0.6)]">
                <IconGift className="mx-auto h-6 w-6 text-[var(--sg-red)]" />
                <p className="sg-font-display mt-2 text-xl font-semibold text-[var(--sg-ink)]">
                  Kirim Kado
                </p>
                <p className="sg-font-body mt-2 text-[13px] leading-relaxed text-[var(--sg-ink-2)]">
                  {ph.recipient && (
                    <>
                      <span className="font-medium text-[var(--sg-ink)]">{ph.recipient}</span>
                      <br />
                    </>
                  )}
                  <span className="whitespace-pre-line">{ph.address}</span>
                  {ph.phone && (
                    <>
                      <br />
                      {ph.phone}
                    </>
                  )}
                </p>
                <div className="mt-4">
                  <CopyBtn
                    label="Salin Alamat"
                    onCopy={() =>
                      copy(
                        [ph.recipient, ph.address, ph.phone].filter(Boolean).join("\n"),
                        "Alamat disalin",
                      )
                    }
                  />
                </div>
                {g.confirmContacts.length > 0 && (
                  <p className="sg-font-body mt-4 text-[12.5px] leading-relaxed text-[var(--sg-ink-2)]">
                    Konfirmasi kiriman:{" "}
                    {g.confirmContacts.map((c, i) => (
                      <span key={c.phone}>
                        {i > 0 && ", "}
                        <span className="font-semibold">{c.name}</span> ({c.phone})
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </Rv>
          )}
          {fee && g.confirmContacts.length > 0 && (
            <Rv v="up" d={0.1}>
              <div className="text-center">
                <p className="sg-font-body text-[13px] text-[var(--sg-ink-2)]">
                  Konfirmasi pembayaran iuran:
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {g.confirmContacts.map((c) => (
                    <ContactButton key={c.phone} name={c.name} phone={c.phone} />
                  ))}
                </div>
              </div>
            </Rv>
          )}
        </div>
      </div>
    </Section>
  );
}
