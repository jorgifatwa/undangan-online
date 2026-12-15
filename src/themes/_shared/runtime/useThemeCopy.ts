"use client";

import { copyContextOf, themeCopy, type CopyKind } from "../../copy";
import { useInvitation } from "./context";

/** Teks bawaan pembuka/penutup/amplop tema aktif (manifest.copy) untuk undangan ini. */
export function useThemeCopy(kind: CopyKind): string {
  const { inv, manifest } = useInvitation();
  return themeCopy(manifest, kind, copyContextOf(inv));
}
