"use client";

import { motion } from "framer-motion";

import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../_shared/runtime/context";
import { GuestGreeting, useInvitationTitle } from "../_shared/sections/Cover";
import { FillPhoto } from "../_shared/sections/ui";
import type { CoverProps } from "../types";

/**
 * Sampul Gapura Senja: transparan — adegan 3D (Backdrop) terlihat di belakang,
 * kamera terbang masuk ke lorong. Nama tampil sejak HTML pertama; tiap huruf
 * membalik masuk (rotateX, transform saja — tetap terhitung LCP). Saat dibuka,
 * teks maju ke arah penonton & memudar sementara kamera menembus gapura.
 */
export function GapuraCover({ onOpen }: CoverProps) {
  const { inv } = useInvitation();
  const { kicker, title } = useInvitationTitle();
  const photo = isCouple(inv) ? inv.data.photos.cover : inv.data.celebrant.photo;
  const date = eventDateLabel(firstEvent(inv.data.events));

  return (
    <motion.div
      className="gs-cover relative flex h-full flex-col items-center justify-center overflow-hidden px-8 text-center"
      exit={{ opacity: 0, scale: 1.35 }}
      transition={{ duration: 0.9, ease: [0.55, 0, 0.35, 1] }}
    >
      <div className="relative">
        <p className="gs-in text-[11px] tracking-[0.34em] uppercase" style={{ "--i": 0 } as never}>
          {kicker}
        </p>
        {photo && (
          <div
            className="gs-in gs-arch-photo relative mx-auto mt-5 aspect-[3/4] w-32 overflow-hidden"
            style={{ "--i": 1 } as never}
          >
            <FillPhoto photo={photo} sizes="140px" priority />
          </div>
        )}
        <h1
          className="gs-names mt-4 text-[3.2rem] leading-[1.12] [overflow-wrap:anywhere]"
          aria-label={title}
        >
          {title.split(/(\s+)/).map((word, w) =>
            /^\s+$/.test(word) ? (
              word
            ) : (
              // kata tidak terpotong di tengah saat dibungkus
              <span key={w} className="inline-block whitespace-nowrap" aria-hidden>
                {[...word].map((ch, c) => (
                  <span key={c} className="gs-letter" style={{ "--d": w * 3 + c } as never}>
                    {ch}
                  </span>
                ))}
              </span>
            ),
          )}
        </h1>
        <p className="gs-in mt-3 text-sm tracking-[0.16em]" style={{ "--i": 3 } as never}>
          {date}
        </p>
        <GuestGreeting className="gs-in mt-7 line-clamp-3" />
        <button
          type="button"
          onClick={onOpen}
          className="gs-in gs-open inv-btn pointer-events-auto mt-7"
          style={{ "--i": 5 } as never}
        >
          Buka Undangan
        </button>
      </div>
    </motion.div>
  );
}
