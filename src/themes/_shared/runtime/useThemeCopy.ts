"use client";

import { copyContextOf, themeCopy } from "../../copy";
import { useInvitation } from "./context";

/** Teks bawaan pembuka/penutup tema aktif (manifest.copy) untuk undangan ini. */
export function useThemeCopy(kind: "opening" | "closing"): string {
  const { inv, manifest } = useInvitation();
  return themeCopy(manifest, kind, copyContextOf(inv));
}
