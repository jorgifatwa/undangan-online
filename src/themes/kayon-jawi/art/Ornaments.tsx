import { useId } from "react";

/**
 * Ornamen Kayon Jawi — SEMUA digambar ulang (SVG orisinal), tidak ada file
 * gambar dari desain referensi. Warna lewat token --inv-* (varian) kecuali
 * warna alam (tebu, janur, melati, pemandangan) yang tetap.
 */
type P = { className?: string; style?: React.CSSProperties };

const GOLD = "var(--inv-gold)";
const GOLD2 = "var(--inv-gold-2)";

/* ───────────── gunungan (kayon) ───────────── */

const GUNUNGAN_OUT =
  "M50 3C55 16 66 30 77 46C88 62 95 80 92 98C90 110 82 118 72 121H28C18 118 10 110 8 98C5 80 12 62 23 46C34 30 45 16 50 3Z";
/** Cabang pohon hayat (kiri; kanan = cermin). */
const BRANCHES = [34, 46, 58, 70, 82, 94].map(
  (y, i) =>
    `M50 ${y}C${44 - i} ${y - 5} ${36 - i * 1.5} ${y - 1} ${36 - i * 1.5} ${y + 5}c0 4 4 6 7 3`,
);

/**
 * Gunungan: daun berujung runcing dengan pohon hayat dan gapura di kaki.
 * `variant="gold"` = ikon emas berukir (kepala section), `"shadow"` =
 * siluet bayangan wayang di kelir (lubang tatahan tampak terang).
 */
export function Gunungan({ variant = "gold", ...p }: P & { variant?: "gold" | "shadow" }) {
  const id = useId().replace(/:/g, "");
  const shadow = variant === "shadow";
  const line = shadow ? "rgb(250 240 220 / 0.22)" : "#f6e3a6";
  return (
    <svg viewBox="0 0 100 140" aria-hidden {...p}>
      {!shadow && (
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#d9b25c" />
            <stop offset="0.55" stopColor="#a5732f" />
            <stop offset="1" stopColor="#6b3f1c" />
          </linearGradient>
        </defs>
      )}
      <path d={GUNUNGAN_OUT} fill={shadow ? "currentColor" : `url(#g${id})`} />
      <path
        d={GUNUNGAN_OUT}
        fill="none"
        stroke={line}
        strokeWidth="1.6"
        transform="translate(7 10.5) scale(0.86)"
      />
      <g fill="none" stroke={line} strokeWidth="1.3" strokeLinecap="round">
        <path d="M50 118V24" />
        {BRANCHES.map((d, i) => (
          <g key={i}>
            <path d={d} />
            <path d={d} transform="matrix(-1 0 0 1 100 0)" />
          </g>
        ))}
      </g>
      {!shadow && (
        <g fill="var(--inv-accent)">
          <circle cx="50" cy="24" r="3" />
          <circle cx="32" cy="62" r="2" />
          <circle cx="68" cy="62" r="2" />
          <circle cx="28" cy="86" r="2" />
          <circle cx="72" cy="86" r="2" />
        </g>
      )}
      {/* gapura di kaki gunungan */}
      <path d="M30 121h40v6H30zM24 127h52v9H24z" fill={shadow ? "currentColor" : "#5b3518"} />
      <path d="M44 121v-13a6 6 0 0 1 12 0v13z" fill={shadow ? line : "#3a200e"} />
    </svg>
  );
}

/* ───────────── wayang (siluet) ───────────── */

/**
 * Siluet wayang kulit sederhana (menghadap kanan; cermin lewat
 * `flip`): mahkota, hidung panjang, lengan panjang bergagang, kain melebar.
 */
export function Wayang({ flip, ...p }: P & { flip?: boolean }) {
  return (
    <svg viewBox="0 0 80 180" aria-hidden {...p}>
      <g transform={flip ? "matrix(-1 0 0 1 80 0)" : undefined} fill="currentColor">
        <path d="M30 10C33 2 43 2 46 10L44 14 49 23 57 30 49 33 47 38 42 42 54 50 58 62 54 78 48 82 50 96 60 124 65 156 52 158 47 146 37 146 32 158 18 158 23 132 27 112 26 84 22 62 16 80 11 104 7 102 10 76 18 52 32 42 28 34C21 30 23 18 30 10Z" />
        {/* gagang (cempurit) dari tangan */}
        <path
          d="M10 104L4 176M58 80L72 176"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M54 78L68 92 66 96 52 84Z" />
      </g>
    </svg>
  );
}

/* ───────────── pembatas & sudut ───────────── */

/** Garis — ulir — belah ketupat — ulir — garis. */
export function Divider(p: P) {
  return (
    <svg viewBox="0 0 200 16" aria-hidden {...p}>
      <g fill="none" stroke={GOLD} strokeWidth="1" strokeLinecap="round">
        <path d="M0 8H72M128 8H200" strokeOpacity="0.7" />
        <path d="M72 8c5-6 13-7 20-2M128 8c-5-6-13-7-20-2" strokeWidth="1.6" />
        <path d="M100 3l5 5-5 5-5-5z" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** Sudut ukiran emas (siku dengan ulir), untuk pojok bingkai foto/kartu. */
export function CornerCarve(p: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden {...p}>
      <path d="M4 46V10c0-3 3-6 6-6h36" fill="none" stroke={GOLD} strokeWidth="4" />
      <path d="M4 46V10c0-3 3-6 6-6h36" fill="none" stroke={GOLD2} strokeWidth="1.4" />
      <g fill="none" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 30c0-8 4-14 10-14 4 0 6 3 4 6-2 2-5 1-5-1" />
        <path d="M30 12c5 0 9 2 10 6" />
        <path d="M12 38c2 2 2 5 0 7" />
      </g>
      <circle cx="10" cy="10" r="3" fill={GOLD2} />
    </svg>
  );
}

/**
 * Mahkota ukiran emas di puncak kartu acara: lidah api di tengah diapit
 * ulir daun simetris.
 */
export function Crown(p: P) {
  const id = useId().replace(/:/g, "");
  const half =
    "M80 52C66 52 52 50 42 44 32 38 26 30 30 22 33 16 41 16 43 22 45 27 40 30 37 27M80 52C70 46 60 40 56 30 53 22 58 14 65 16 70 18 70 24 66 25M42 44C30 46 18 44 10 50M30 22C24 18 22 12 26 8";
  return (
    <svg viewBox="0 0 160 60" aria-hidden {...p}>
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1d27e" />
          <stop offset="1" stopColor="#9a6b28" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#c${id})`} strokeWidth="3.2" strokeLinecap="round">
        <path d={half} />
        <path d={half} transform="matrix(-1 0 0 1 160 0)" />
      </g>
      <path
        d="M80 2c7 12 14 20 14 31 0 9-6 15-14 15s-14-6-14-15C66 22 73 14 80 2Z"
        fill={`url(#c${id})`}
      />
      <path d="M80 18c3 6 6 10 6 15s-3 8-6 8-6-3-6-8 3-9 6-15Z" fill="var(--inv-accent)" />
      <path d="M44 56h72" stroke={`url(#c${id})`} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────── gebyok (cover & penutup) ───────────── */

/** Sayap "sawat" untuk puncak gebyok: bulu-bulu mengipas (kiri; kanan = cermin). */
const WING = [0, 1, 2, 3, 4, 5].map((i) => {
  // bulu daun: dari pangkal (196,60) mengipas ke kiri-atas, lebar ±7 px
  const a = ((200 + i * 14) * Math.PI) / 180;
  const L = 62 - i * 6;
  const tx = 196 + Math.cos(a) * L;
  const ty = 60 + Math.sin(a) * L;
  const mx = (196 + tx) / 2;
  const my = (60 + ty) / 2;
  const nx = -Math.sin(a) * 9;
  const ny = Math.cos(a) * 9;
  const f = (n: number) => n.toFixed(1);
  return `M196 60Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)}Q${f(mx - nx)} ${f(my - ny)} 196 60Z`;
});

/** Ulir ukiran di balok atas (satu modul 46 px; diulang). */
const BEAM_SCROLL =
  "M0 24c6-12 18-14 23-6 4 6-2 12-7 8-3-3 0-7 3-5M46 24c-6 12-18 14-23 6-4-6 2-12 7-8 3 3 0 7-3 5";

/**
 * Bingkai gebyok kayu berukir: dua tiang berkepala kuncup, balok atas penuh
 * ulir emas, mahkota sawat di tengah, dan tirai renda krem di bawah balok.
 * viewBox 430 × 560; kelir (layar) diletakkan di belakangnya (HTML).
 */
export function Gebyok(p: P) {
  const id = useId().replace(/:/g, "");
  const wood = `url(#w${id})`;
  const gold = `url(#gd${id})`;
  const pillar = (x: number) => (
    <g key={x}>
      <rect x={x} y="44" width="38" height="520" fill={wood} />
      <rect x={x + 9} y="160" width="20" height="404" fill="#00000040" />
      <rect x={x + 1} y="44" width="36" height="8" fill={gold} />
      <rect x={x + 3} y="150" width="32" height="7" fill={gold} />
      {Array.from({ length: 11 }, (_, k) => {
        const cy = 182 + k * 36;
        return (
          <g key={k} fill={gold}>
            <circle cx={x + 19} cy={cy} r="4.2" />
            <ellipse cx={x + 19} cy={cy - 8} rx="2.4" ry="4" />
            <ellipse cx={x + 19} cy={cy + 8} rx="2.4" ry="4" />
            <ellipse cx={x + 11} cy={cy} rx="4" ry="2.4" />
            <ellipse cx={x + 27} cy={cy} rx="4" ry="2.4" />
          </g>
        );
      })}
      {/* kepala tiang: kuncup */}
      <path
        d={`M${x + 19} 2c6 9 15 15 15 26 0 9-7 14-15 14s-15-5-15-14c0-11 9-17 15-26Z`}
        fill={wood}
      />
      <path
        d={`M${x + 19} 8c4 7 9 11 9 19 0 5-4 9-9 9s-9-4-9-9c0-8 5-12 9-19Z`}
        fill="none"
        stroke={gold}
        strokeWidth="2"
      />
      <rect x={x + 4} y="40" width="30" height="6" rx="2" fill={gold} />
    </g>
  );
  return (
    <svg viewBox="0 0 430 560" aria-hidden preserveAspectRatio="xMidYMin meet" {...p}>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--inv-wood)" />
          <stop offset="0.5" stopColor="var(--inv-wood-2)" />
          <stop offset="1" stopColor="var(--inv-wood)" />
        </linearGradient>
        <linearGradient id={`gd${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d68a" />
          <stop offset="0.6" stopColor="#c39543" />
          <stop offset="1" stopColor="#8a5e22" />
        </linearGradient>
        <pattern id={`s${id}`} width="46" height="48" patternUnits="userSpaceOnUse" x="0" y="76">
          <path
            d={BEAM_SCROLL}
            fill="none"
            stroke="#d9b25c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      {/* balok atas */}
      <rect x="40" y="58" width="350" height="92" fill={wood} />
      <rect x="40" y="76" width="350" height="48" fill={`url(#s${id})`} />
      <rect x="40" y="130" width="350" height="2" fill={gold} opacity="0.7" />
      <rect x="40" y="58" width="350" height="6" fill={gold} />
      <rect x="40" y="140" width="350" height="5" fill={gold} />
      {/* tirai renda krem */}
      <path
        d={`M50 145H380V158${Array.from({ length: 15 }, (_, k) => {
          const x0 = 380 - k * 22;
          return `Q${x0 - 11} 176 ${x0 - 22} 158`;
        }).join("")}Z`}
        fill="#f4ead6"
      />
      <path d="M50 150H380" stroke="#d8c7a4" strokeWidth="1" />
      {/* mahkota sawat di tengah balok */}
      <g fill={gold}>
        {WING.map((d, i) => (
          <g key={i}>
            <path d={d} transform="translate(-4 0)" opacity={i % 2 ? 0.85 : 1} />
            <path d={d} transform="matrix(-1 0 0 1 434 0)" opacity={i % 2 ? 0.85 : 1} />
          </g>
        ))}
        <path d="M215 4c9 16 18 26 18 40 0 12-8 20-18 20s-18-8-18-20c0-14 9-24 18-40Z" />
        <path d="M200 66h30l-6 24h-18z" />
      </g>
      <path d="M215 22c4 8 8 13 8 20s-4 11-8 11-8-4-8-11 4-12 8-20Z" fill="var(--inv-accent)" />
      {pillar(12)}
      {pillar(380)}
    </svg>
  );
}

/**
 * Dua batang tebu melintang (gapura tebu, lambang "antebing kalbu"): ruas
 * kuning-hijau berlapis lilin, buku-buku cokelat yang sedikit menggembung,
 * serat memanjang, dan pelepah kering yang menempel.
 */
export function Tebu(p: P) {
  const id = useId().replace(/:/g, "");
  const stalk = (y: number, off: number, seg: number) => {
    const nodes = Array.from({ length: 9 }, (_, k) => off + k * seg - seg);
    return (
      <g key={y}>
        {nodes.map((x, k) => (
          <rect
            key={k}
            x={x + 3}
            y={y + 3}
            width={seg - 6}
            height="52"
            rx="6"
            fill={`url(#${k % 3 === 1 ? "t2" : "t"}${id})`}
          />
        ))}
        {/* serat memanjang */}
        <g stroke="#5f5a22" strokeOpacity="0.28" strokeWidth="0.9">
          <path d={`M-10 ${y + 12}H440M-10 ${y + 22}H440M-10 ${y + 36}H440M-10 ${y + 46}H440`} />
        </g>
        <path d={`M-10 ${y + 15}H440`} stroke="#fffbe0" strokeOpacity="0.55" strokeWidth="3" />
        {nodes.map((x, k) => (
          <g key={k}>
            {/* buku-buku: cincin menggembung + pita lilin putih */}
            <rect x={x - 4} y={y} width="8" height="58" rx="4" fill="#7a6326" />
            <rect x={x - 2} y={y + 1} width="2" height="56" fill="#c9b866" opacity="0.6" />
            <rect x={x + 4} y={y + 3} width="7" height="52" fill="#f2efd6" opacity="0.45" />
            <ellipse cx={x + 9} cy={y + 28 + (k % 2 ? -8 : 8)} rx="3" ry="4.5" fill="#8b7a31" />
          </g>
        ))}
        {/* pelepah kering */}
        {nodes
          .filter((_, k) => k % 3 === 1)
          .map((x) => (
            <path
              key={x}
              d={`M${x + 2} ${y + 2}c14 6 30 8 46 4-14 10-32 12-46 6Z`}
              fill="#b59a5a"
              opacity="0.75"
            />
          ))}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 430 130" aria-hidden preserveAspectRatio="none" {...p}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ece7a8" />
          <stop offset="0.35" stopColor="#c8c46a" />
          <stop offset="0.75" stopColor="#97953f" />
          <stop offset="1" stopColor="#6c6b2b" />
        </linearGradient>
        <linearGradient id={`t2${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6dc9a" />
          <stop offset="0.35" stopColor="#c7b763" />
          <stop offset="0.75" stopColor="#9a8a3e" />
          <stop offset="1" stopColor="#6e6229" />
        </linearGradient>
      </defs>
      {stalk(2, 40, 66)}
      {stalk(68, 74, 70)}
    </svg>
  );
}

/** Blencong (lampu minyak wayang berbentuk burung) dengan nyala & pendar. */
export function Blencong(p: P) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 80 64" aria-hidden {...p}>
      <defs>
        <radialGradient id={`f${id}`}>
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ffcf6b" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="58" cy="28" r="22" fill={`url(#f${id})`} className="kj-glow" />
      <path d="M38 0V22" stroke="#7a5a2a" strokeWidth="1.4" />
      <path
        d="M16 36c6 10 30 12 40 2l6-6-10 1c-4 0-8-3-12-6-6-4-16-4-22 0l-6-4 2 8c-2 2-1 4 2 5Z"
        fill="#9b6b2b"
      />
      <path d="M20 34c8 5 22 6 32 1" stroke="#f0cf7f" strokeWidth="1.4" fill="none" />
      <path d="M14 26l-6-6 2 8z" fill="#9b6b2b" />
      <path d="M58 30c-3-4-1-9 2-12 0 4 4 6 2 11-1 2-3 2-4 1Z" fill="#ffd36e" />
    </svg>
  );
}

/* ───────────── melati & janur ───────────── */

/** Kuncup melati (lonjong putih + ujung hijau). */
function Bud({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="3.2" ry="5" fill="#fbf8ef" stroke="#d9d2bd" strokeWidth="0.6" />
      <path d="M-1.6 -4.2Q0 -7 1.6 -4.2" fill="#7f9d4f" />
    </g>
  );
}

/**
 * Untaian melati menjuntai (roncean) selebar 430: lengkung tebal dua baris
 * kuncup melati berselang daun, bunga melati mekar di tiap pertemuan dengan
 * juntaian kuncup + bandul emas.
 */
export function MelatiGarland(p: P) {
  const swags = 4;
  const w = 430 / swags;
  const depth = 30;
  const buds: React.ReactNode[] = [];
  const leaves: React.ReactNode[] = [];
  for (let s = 0; s < swags; s++) {
    const x0 = s * w;
    const N = 20;
    for (let k = 1; k < N; k++) {
      const t = k / N;
      const x = x0 + t * w;
      const y = 12 + Math.sin(t * Math.PI) * depth;
      const slope = Math.cos(t * Math.PI) * depth * (Math.PI / w);
      const ang = (Math.atan(slope) * 180) / Math.PI;
      const nx = -Math.sin((ang * Math.PI) / 180);
      const ny = Math.cos((ang * Math.PI) / 180);
      if (k % 4 === 2)
        leaves.push(
          <path
            key={`${s}-${k}`}
            d="M0 0q7-5 13 1-7 5-13-1Z"
            fill="#6d8f3f"
            transform={`translate(${x} ${y}) rotate(${ang + (k % 8 === 2 ? -40 : 220)})`}
          />,
        );
      buds.push(<Bud key={`${s}-${k}a`} x={x + nx * 3} y={y + ny * 3} r={ang + 90} s={1.25} />);
      buds.push(<Bud key={`${s}-${k}b`} x={x - nx * 3} y={y - ny * 3} r={ang + 90} s={1.1} />);
    }
  }
  const flower = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy={-r * 0.55}
          rx={r * 0.34}
          ry={r * 0.6}
          fill="#fffdf6"
          stroke="#ddd5bd"
          strokeWidth="0.5"
          transform={`rotate(${a})`}
        />
      ))}
      <circle r={r * 0.26} fill={GOLD2} />
    </g>
  );
  return (
    <svg viewBox="0 0 430 80" aria-hidden preserveAspectRatio="none" {...p}>
      {leaves}
      {Array.from({ length: swags + 1 }, (_, s) => {
        const x = s * w;
        return (
          <g key={s}>
            <path d={`M${x} 14v40`} stroke={GOLD} strokeWidth="1.2" />
            <Bud x={x} y={30} s={1.1} />
            <Bud x={x} y={40} s={1.1} />
            <path d={`M${x} 48l5 8-5 12-5-12z`} fill={GOLD2} />
            <path d={`M${x - 14} 12q7-12 14-2M${x + 14} 12q-7-12-14-2`} fill="#5e7d39" />
          </g>
        );
      })}
      {buds}
      {Array.from({ length: swags + 1 }, (_, s) => (
        <g key={s}>{flower(s * w, 12, 13)}</g>
      ))}
    </svg>
  );
}

/**
 * Kembar mayang (rangkaian janur dalam bokor kuningan) untuk hiasan tepi.
 * viewBox 60 × 260.
 */
export function KembarMayang(p: P) {
  const tiers = Array.from({ length: 9 }, (_, i) => 200 - i * 20);
  return (
    <svg viewBox="0 0 60 260" aria-hidden {...p}>
      <path d="M30 210V30" stroke="#6f8a3a" strokeWidth="3" />
      {/* ujung daun runcing */}
      <g fill="#8fae4d">
        <path d="M30 4l4 30h-8z" />
        <path d="M30 14l14 22-10-2z" />
        <path d="M30 14L16 36l10-2z" />
      </g>
      {tiers.map((y, i) => {
        const w = 22 - Math.abs(i - 4) * 2.2;
        return (
          <g key={y}>
            <path d={`M30 ${y}l${-w} -6 ${w - 6} 14z`} fill={i % 2 ? "#a9c264" : "#d7dc8c"} />
            <path d={`M30 ${y}l${w} -6 ${-w + 6} 14z`} fill={i % 2 ? "#d7dc8c" : "#a9c264"} />
            <circle cx={30 - w + 2} cy={y - 5} r="2.6" fill={i % 3 ? "#c8443a" : "#f0c24b"} />
            <circle cx={30 + w - 2} cy={y - 5} r="2.6" fill={i % 3 ? "#f0c24b" : "#c8443a"} />
          </g>
        );
      })}
      {/* bokor kuningan */}
      <path d="M14 212h32l-4 18H18z" fill="#b68a3c" />
      <path d="M22 230h16l4 22H18z" fill="#9a7230" />
      <path d="M12 252h36v6H12z" fill="#b68a3c" />
      <path d="M16 216h28" stroke="#f0d48a" strokeWidth="1.4" />
    </svg>
  );
}

/* ───────────── pemandangan ───────────── */

function temple(x: number, w: number, h: number, base: number) {
  // candi bertingkat runcing: kaki, badan, 4 tingkat atap, puncak
  const half = w / 2;
  const cx = x + half;
  const pts = [
    `M${x} ${base}`,
    `V${base - h * 0.16}`,
    `H${x + w * 0.1}V${base - h * 0.5}`,
    `H${cx - half * 0.66}V${base - h * 0.6}`,
    `H${cx - half * 0.5}V${base - h * 0.7}`,
    `H${cx - half * 0.36}V${base - h * 0.8}`,
    `H${cx - half * 0.22}V${base - h * 0.88}`,
    `L${cx} ${base - h}`,
    `L${cx + half * 0.22} ${base - h * 0.88}`,
    `V${base - h * 0.8}H${cx + half * 0.36}`,
    `V${base - h * 0.7}H${cx + half * 0.5}`,
    `V${base - h * 0.6}H${cx + half * 0.66}`,
    `V${base - h * 0.5}H${x + w * 0.9}`,
    `V${base - h * 0.16}H${x + w}V${base}Z`,
  ];
  return pts.join("");
}

/** Siluet kompleks candi + pepohonan untuk kaki section (warna = currentColor). */
export function Candi(p: P) {
  const t = [
    [40, 34, 80],
    [70, 44, 110],
    [108, 30, 70],
    [300, 30, 66],
    [326, 40, 96],
    [362, 28, 60],
  ];
  return (
    <svg viewBox="0 0 430 120" aria-hidden preserveAspectRatio="xMidYMax slice" {...p}>
      <g fill="currentColor">
        {t.map(([x, w, h]) => (
          <path key={x} d={temple(x, w, h, 120)} />
        ))}
        {[0, 18, 140, 160, 182, 214, 250, 276, 400, 418].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy={112 - (i % 3) * 6}
            rx={14 + (i % 2) * 6}
            ry={16 + (i % 3) * 4}
          />
        ))}
        <rect x="0" y="110" width="430" height="10" />
      </g>
    </svg>
  );
}

/**
 * Pemandangan pagi: gunung berasap, kompleks candi, pohon beringin di kiri
 * kanan, sawah berundak dan bunga putih di depan. viewBox 430 × 280.
 */
export function Lanskap(p: P) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 430 280" aria-hidden preserveAspectRatio="xMidYMax slice" {...p}>
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a97ad" />
          <stop offset="1" stopColor="#b9c2cc" />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9b35f" />
          <stop offset="1" stopColor="#6f8a3a" />
        </linearGradient>
      </defs>
      {/* gunung jauh + asap */}
      <path d="M0 150L80 110 150 132 240 62 262 58 330 118 430 96V200H0Z" fill={`url(#m${id})`} />
      <path d="M248 58c-4-10 4-18 12-16 2-8 14-8 16 0 8-2 12 8 6 12" fill="#e6eaee" opacity="0.8" />
      <path d="M0 168L120 140 220 156 320 134 430 150V210H0Z" fill="#9aa889" />
      {/* candi */}
      <g fill="#6e6a5c">
        <path d={temple(150, 40, 96, 190)} />
        <path d={temple(186, 54, 128, 192)} />
        <path d={temple(236, 36, 84, 190)} />
      </g>
      {/* beringin kiri & kanan */}
      <g fill="#46602c">
        <ellipse cx="20" cy="120" rx="70" ry="60" />
        <ellipse cx="60" cy="150" rx="56" ry="40" />
        <ellipse cx="410" cy="116" rx="70" ry="62" />
        <ellipse cx="372" cy="150" rx="56" ry="40" />
      </g>
      <g fill="#5f7c38" opacity="0.9">
        <ellipse cx="40" cy="100" rx="40" ry="30" />
        <ellipse cx="392" cy="96" rx="40" ry="30" />
      </g>
      <path
        d="M38 150v80M44 160l10 70M392 150v80M386 160l-10 70"
        stroke="#3a3020"
        strokeWidth="5"
      />
      {/* sawah berundak */}
      <path d="M0 200Q215 186 430 200V280H0Z" fill={`url(#r${id})`} />
      <g fill="none" stroke="#dfe39d" strokeWidth="1.2" opacity="0.7">
        <path d="M0 214Q215 202 430 214" />
        <path d="M0 230Q215 220 430 230" />
        <path d="M0 248Q215 240 430 248" />
      </g>
      {/* bunga putih di depan */}
      <g fill="#fbf8ef">
        {Array.from({ length: 26 }, (_, k) => (
          <circle key={k} cx={(k * 37) % 430} cy={258 + ((k * 13) % 18)} r={2 + (k % 3)} />
        ))}
      </g>
    </svg>
  );
}

/* ───────────── ikon kecil ───────────── */

export function IconPin(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...p}>
      <path
        d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
export function IconClock(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...p}>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 7.5V12l3 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function IconInstagram(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...p}>
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}
export function IconMail(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...p}>
      <path
        d="M4 9.5 12 4l8 5.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z M4 9.5l8 5.5 8-5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
