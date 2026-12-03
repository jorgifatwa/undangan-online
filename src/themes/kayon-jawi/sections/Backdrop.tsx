import { IMG } from "../art/img";
import { Deco } from "../art/Ornaments";

/**
 * Latar desktop Kayon Jawi (sama dengan referensi): gradasi radial marun,
 * batik sogan samar, dan dua gunungan prada di kiri-kanan kolom undangan.
 * Hanya tampil di layar lebar (lihat theme.css `.kj-backdrop-deco`).
 */
export function KayonJawiBackdrop() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "radial-gradient(ellipse at center, var(--inv-accent-2) 0%, var(--inv-backdrop) 100%)",
      }}
    >
      <div className="kj-backdrop-deco" style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${IMG.batikSogan.src})`,
            backgroundSize: "260px auto",
            opacity: 0.08,
          }}
        />
        <Deco
          src={IMG.gununganPrada}
          sizes="200px"
          style={{
            position: "absolute",
            left: "5%",
            top: "50%",
            height: 288,
            width: "auto",
            transform: "translateY(-50%)",
            opacity: 0.14,
          }}
        />
        <Deco
          src={IMG.gununganPrada}
          sizes="200px"
          style={{
            position: "absolute",
            right: "5%",
            top: "50%",
            height: 288,
            width: "auto",
            transform: "translateY(-50%)",
            opacity: 0.14,
          }}
        />
      </div>
    </div>
  );
}
