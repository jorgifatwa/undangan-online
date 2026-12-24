import { IMG } from "../art/img";
import { Deco } from "../art/Ornaments";
import { GiftBox } from "../art/Svg.generated";

/**
 * Latar Nampan Sangjit (sama dengan referensi): meja kayu pernis memenuhi
 * layar (juga di ponsel, terlihat di sela nampan) dengan cahaya lembut;
 * warna meja & cahaya mengikuti varian (--inv-ns-table-tint, --inv-ns-glow); di desktop ditambah peoni, teko, jeruk-lilin, & kotak hadiah di
 * kedua sisi kolom.
 */
const SHADOW = "drop-shadow(0 16px 16px rgb(0 0 0 / 0.6))";

export function NampanSangjitBackdrop() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        // lapisan pewarna hanya membaur dengan gambar meja, bukan isi undangan
        isolation: "isolate",
      }}
    >
      <Deco
        src={IMG.meja}
        sizes="100vw"
        priority
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div className="ns-table-tint" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 50% at 50% 40%, var(--inv-ns-glow, rgb(165 21 42 / 0.34)), transparent 75%)",
        }}
      />
      <div className="ns-desk">
        <Deco
          src={IMG.peoni}
          sizes="330px"
          style={{
            position: "absolute",
            left: -40,
            bottom: -40,
            width: 330,
            opacity: 0.95,
            filter: SHADOW,
          }}
        />
        <Deco
          src={IMG.teko}
          sizes="250px"
          style={{ position: "absolute", right: "5%", top: "9%", width: 250, filter: SHADOW }}
        />
        <Deco
          src={IMG.jerukLilin}
          sizes="300px"
          style={{ position: "absolute", bottom: "6%", right: "2%", width: 300, filter: SHADOW }}
        />
        <GiftBox
          style={{
            position: "absolute",
            left: "7%",
            top: "12%",
            width: 210,
            transform: "rotate(-12deg)",
            filter: "drop-shadow(0 14px 14px rgb(0 0 0 / 0.6))",
          }}
        />
      </div>
    </div>
  );
}
