import { childKicker, coupleKicker, coupleWords, isGroupEvent } from "@/lib/event-types";
import { isCouple, type AnyInvitationData } from "@/schemas/sections";

/**
 * Kosakata dekoratif Kliping Merah per jenis acara. Pernikahan memakai teks
 * referensi persis; lamaran mengganti WEDDING → ENGAGEMENT; reuni & komunitas
 * (data celebrant = nama kelompok) memakai REUNION / GATHERING.
 */
export function occasionDecor(inv: AnyInvitationData) {
  if (isCouple(inv)) {
    const w = coupleWords(inv.eventType);
    return {
      group: false as const,
      lamaran: inv.eventType === "LAMARAN",
      /** "WEDDING" / "ENGAGEMENT" */
      noun: w.en.toUpperCase(),
      /** "THE WEDDING OF" / "THE ENGAGEMENT OF" */
      kicker: coupleKicker(inv.eventType).toUpperCase(),
      /** "MARRIED" / "ENGAGED" */
      state: w.state.toUpperCase(),
      couple: w.couple,
    };
  }
  const c = inv.data.celebrant;
  const group = isGroupEvent(inv.eventType);
  return {
    group: true as const,
    lamaran: false,
    noun: inv.eventType === "REUNI" ? "REUNION" : "GATHERING",
    /** mis. "REUNI SEKOLAH" / "HALAL BIHALAL" */
    kicker: childKicker(inv.eventType, c.age, inv.data.occasion).toUpperCase(),
    state: "",
    couple: "",
    /** Nama kelompok tampil (panggilan bila ada). */
    title: c.nickname ?? c.name,
    organizers: group ? inv.data.organizers : [],
  };
}

/** Pecah judul kelompok menjadi ≤ 2 baris seimbang (per kata). */
export function splitTitle(title: string): [string, string?] {
  const words = title.trim().split(/\s+/);
  if (words.length < 2 || title.length <= 12) return [title];
  let best = 1;
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (d < diff) {
      diff = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}
