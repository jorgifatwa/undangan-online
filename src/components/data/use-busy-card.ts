"use client";

import { useEffect, type RefObject } from "react";

/**
 * Tandai kartu tabel terdekat sebagai sedang memuat (atribut data-busy) selama
 * pencarian/filter/pindah halaman berjalan — CSS di globals.css meredupkan
 * tabelnya. Toolbar & pagination tinggal di kartu yang sama dengan tabel.
 */
export function useBusyCard(ref: RefObject<HTMLElement | null>, busy: boolean) {
  useEffect(() => {
    const card = ref.current?.closest<HTMLElement>('[data-slot="card"]');
    if (!card) return;
    if (busy) card.setAttribute("data-busy", "");
    else card.removeAttribute("data-busy");
    return () => card.removeAttribute("data-busy");
  }, [ref, busy]);
}
