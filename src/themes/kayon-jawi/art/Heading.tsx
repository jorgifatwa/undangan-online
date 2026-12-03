import { Curtain, F, txt, u } from "../canvas";
import { Divider, Gunungan } from "./Ornaments";

/**
 * Kepala section Kayon Jawi: gunungan emas kecil (bergoyang sekali), label
 * berbahasa Jawa krama berjarak lebar (emas), judul Playfair besar (naik
 * dari balik garis), lalu pembatas ulir yang tumbuh dari tengah.
 * Dipakai di dalam <Anim>.
 */
export function Heading({
  label,
  title,
  light,
  divider = true,
  d = 0,
}: {
  label: string;
  title: string;
  /** Di atas latar gelap (galeri marun): judul krem. */
  light?: boolean;
  divider?: boolean;
  d?: number;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      <Gunungan
        className="kj-sway"
        style={{
          display: "block",
          width: u(34),
          height: u(48),
          margin: "0 auto",
          filter: "drop-shadow(0 2px 3px rgb(0 0 0 / 0.25))",
          ["--d" as string]: `${d}s`,
        }}
      />
      <p
        className="kj-fade"
        style={{
          ...txt(F.sans, 10, 1, {
            ls: 3.6,
            color: light ? "var(--inv-gold-2)" : "var(--inv-gold)",
            weight: 500,
          }),
          marginTop: u(16),
          ["--d" as string]: `${d + 0.25}s`,
        }}
      >
        {label.toUpperCase()}
      </p>
      <h2
        style={{
          ...txt(F.serif, 38, 1.15, { color: light ? "#fbf3e2" : "var(--inv-accent)" }),
          marginTop: u(10),
          padding: `0 ${u(20)}`,
        }}
      >
        <Curtain d={d + 0.35}>{title}</Curtain>
      </h2>
      {divider && (
        <Divider
          className="kj-grow-x"
          style={{
            display: "block",
            width: u(200),
            height: u(16),
            margin: `${u(16)} auto 0`,
            ["--d" as string]: `${d + 0.6}s`,
          }}
        />
      )}
    </div>
  );
}
