"use client";

import { motion } from "framer-motion";

import { useInvitation } from "../../_shared/runtime/context";
import { GuestGreeting, useInvitationTitle } from "../../_shared/sections/Cover";
import type { CoverProps } from "../../types";
import { BigNames, DarkPhoto, heroPhoto, numericDate } from "./parts";

/**
 * Sampul Kertas Kopi: foto penuh hitam-putih, jenis acara di atas, nama huruf
 * sambung besar + tanggal angka di bawah, nama tamu & tombol buka. Pembuka
 * (section salam) mengulang adegan yang sama, jadi membuka sampul terasa
 * menyambung. Animasi masuk hanya transform CSS (nama tampil sejak HTML pertama).
 */
export function KertasKopiCover({ onOpen }: CoverProps) {
  const { inv } = useInvitation();
  const { kicker, title } = useInvitationTitle();

  return (
    <motion.div
      className="kk-cover kk-hero relative flex h-full flex-col overflow-hidden text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
    >
      <DarkPhoto photo={heroPhoto(inv)} priority />
      <p className="kk-enter kk-hero-kicker relative mt-[max(3.5rem,9dvh)] px-8">{kicker}</p>
      <div className="relative mt-auto px-7 pb-[max(2.5rem,6dvh)]">
        <BigNames inv={inv} title={title} className="kk-enter" />
        <p className="kk-enter kk-hero-date mt-3">{numericDate(inv)}</p>
        <GuestGreeting className="kk-enter kk-guest mt-6 line-clamp-3" />
        <button
          type="button"
          onClick={onOpen}
          className="kk-enter kk-btn-light pointer-events-auto mt-6"
        >
          Buka Undangan
        </button>
      </div>
    </motion.div>
  );
}
