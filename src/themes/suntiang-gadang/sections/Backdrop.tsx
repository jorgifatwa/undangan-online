/**
 * Latar desktop Suntiang Gadang (sama dengan referensi): cahaya merah tua
 * memudar ke hitam dengan songket samar di kedua sisi kolom undangan.
 */
export function SuntiangGadangBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#5a1418_0%,#2a0d0c_45%,#140a07_100%)]" />
      <div className="sg-songket absolute inset-0 opacity-[0.07]" />
    </div>
  );
}
