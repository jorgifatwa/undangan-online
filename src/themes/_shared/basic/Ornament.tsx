import { cn } from "@/lib/utils";

/**
 * Ornamen kerangka Basic. Bentuknya dari file SVG tema (dipasang sebagai CSS
 * mask lewat variabel --b-corner-*), warnanya dari token varian --inv-orn-*.
 * Satu ornamen = 4 lapisan (daun, kelopak, garis, titik) agar tetap berwarna
 * dua nada tanpa JavaScript maupun gambar per varian.
 * Mode gambar (basicTheme({ ornament: "image" })): satu lapisan .b-img berisi
 * gambar per sudut (--b-img-{tl,tr,bl,br}), mis. aset cat air per varian.
 */
export function BasicCorner({
  pos,
  className,
}: {
  pos: "tl" | "tr" | "bl" | "br";
  className?: string;
}) {
  return (
    <div className={cn("b-corner", `b-${pos}`, className)} aria-hidden>
      <span className="b-layer b-leaf" />
      <span className="b-layer b-petal" />
      <span className="b-layer b-line" />
      <span className="b-layer b-dot" />
      <span className="b-layer b-img" />
    </div>
  );
}

/** Pembatas bunga (sama dengan yang otomatis muncul di antara section). */
export function BasicDivider({ className }: { className?: string }) {
  return (
    <div className={cn("b-divider", className)} aria-hidden>
      <span className="b-layer b-divider-leaf" />
      <span className="b-layer b-divider-flower" />
      <span className="b-layer b-img" />
    </div>
  );
}
