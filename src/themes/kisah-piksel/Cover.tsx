"use client";

import { motion } from "framer-motion";

import { eventDateLabel, firstEvent } from "@/lib/datetime";

import { useInvitation } from "../_shared/runtime/context";
import { GuestGreeting, useInvitationTitle } from "../_shared/sections/Cover";
import type { CoverProps } from "../types";

/** Pudar bertahap seperti layar game lama. */
const stepped = (t: number) => Math.floor(t * 4) / 4;

/**
 * Sampul = layar judul game: nama pasangan bertipe piksel berbayang keras,
 * "TEKAN START" berkedip, tombol buka bergaya tombol game. Latar transparan —
 * langit piksel & tokoh di jalur bawah terlihat di belakangnya.
 */
export function PixelCover({ onOpen }: CoverProps) {
  const { inv } = useInvitation();
  const { kicker, title } = useInvitationTitle();
  const date = eventDateLabel(firstEvent(inv.data.events));
  const names = title.split(/\s+&\s+/);

  return (
    <motion.div
      className="kp-cover relative flex h-full flex-col items-center px-6 pt-[13vh] text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: stepped }}
    >
      <div className="kp-title-box kp-pop w-full max-w-[340px] px-5 pt-5 pb-6">
        <p className="kp-kicker text-[11px] tracking-[0.2em] uppercase">{kicker}</p>
        <h1 className="kp-names mt-3 leading-[1.05] [overflow-wrap:anywhere]" aria-label={title}>
          {names.length === 2 ? (
            <>
              <span className="block">{names[0]}</span>
              <span className="kp-heart my-1 block" aria-hidden>
                ♥
              </span>
              <span className="block">{names[1]}</span>
            </>
          ) : (
            title
          )}
        </h1>
        <p className="kp-date mt-4 text-sm">{date}</p>
      </div>
      <GuestGreeting className="kp-guest mt-6 line-clamp-3" />
      <p className="kp-press mt-6 text-xs tracking-[0.2em]">TEKAN START</p>
      <button type="button" onClick={onOpen} className="inv-btn kp-start pointer-events-auto mt-3">
        ▶ Buka Undangan
      </button>
    </motion.div>
  );
}
