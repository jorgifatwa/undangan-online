/**
 * Latar desktop Suntiang Gadang (sama dengan referensi): cahaya merah tua
 * memudar ke hitam dengan songket samar di kedua sisi kolom undangan.
 * Warna cahaya mengikuti varian (--inv-sg-glow, --inv-sg-glow-2, --inv-backdrop).
 */
export function SuntiangGadangBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 20%, var(--inv-sg-glow, #5a1418) 0%, var(--inv-sg-glow-2, #2a0d0c) 45%, var(--inv-backdrop, #140a07) 100%)",
        }}
      />
      <div className="sg-songket absolute inset-0 opacity-[0.07]" />
    </div>
  );
}
