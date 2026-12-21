"use client";

import { motion } from "framer-motion";

import { eventDateLabel, firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import type { CoverProps } from "../../types";
import { useInvitation } from "../runtime/context";
import { GuestGreeting, useInvitationTitle } from "../sections/Cover";
import { FillPhoto } from "../sections/ui";
import { BasicCorner, BasicDivider } from "./Ornament";

/**
 * Cover kerangka Basic: untaian bunga di keempat sudut, foto lengkung kecil
 * (bila ada), nama, tanggal, nama tamu, tombol buka. Nama & nama tamu tampil
 * sejak HTML pertama (animasi masuk hanya transform CSS).
 */
export function BasicCover({ onOpen }: CoverProps) {
  const { inv } = useInvitation();
  const { kicker, title } = useInvitationTitle();
  const photo = isCouple(inv) ? inv.data.photos.cover : inv.data.celebrant.photo;
  const date = eventDateLabel(firstEvent(inv.data.events));

  return (
    <motion.div
      className="b-cover relative flex h-full flex-col items-center justify-center overflow-hidden px-8 text-center"
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
    >
      <BasicCorner pos="tl" />
      <BasicCorner pos="tr" />
      <BasicCorner pos="bl" />
      <BasicCorner pos="br" />

      <div className="relative">
        <p className="b-enter b-kicker text-[11px] tracking-[0.32em] uppercase">{kicker}</p>
        {photo && (
          <div className="b-enter b-arch relative mx-auto mt-5 aspect-[3/4] w-36 overflow-hidden">
            <FillPhoto photo={photo} sizes="150px" priority />
          </div>
        )}
        <h1 className="b-enter b-names mt-4 text-[3.1rem] leading-[1.1] [overflow-wrap:anywhere]">
          {title}
        </h1>
        <BasicDivider className="b-enter my-3 scale-90" />
        <p className="b-enter text-sm tracking-[0.12em]">{date}</p>
        <GuestGreeting className="b-enter mt-7 line-clamp-3" />
        <button type="button" onClick={onOpen} className="b-enter inv-btn pointer-events-auto mt-7">
          Buka Undangan
        </button>
      </div>
    </motion.div>
  );
}
