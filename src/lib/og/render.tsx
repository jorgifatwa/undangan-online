import "server-only";

import fs from "node:fs/promises";
import path from "node:path";

import type { ShareInfo } from "@/lib/invitations/share";
import type { OgPhotos } from "@/lib/og/photo";
import { siteConfig } from "@/lib/site";

/**
 * Gambar pratinjau link 1200×630 (WhatsApp, Telegram, Facebook, Instagram)
 * dirender satori (next/og), memakai gradien & font tema.
 *
 * AREA AMAN: sebagian HP (WhatsApp Android / mode hemat data) hanya menampilkan
 * potongan PERSEGI di tengah (x 285–915). Semua isi penting — foto, nama,
 * tanggal — diletakkan di kolom tengah ≤ 600 px; sisi kiri-kanan hanya hiasan
 * (foto buram), jadi pratinjau tetap utuh di tampilan besar maupun kecil.
 *  - ada foto cover → latar foto buram + foto oval & teks di tengah
 *  - tanpa foto     → versi teks di tengah
 * Target JPEG < 150 KB. Data tidak terbaca → genericOg (tanpa foto & nama).
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

type FontFile =
  | "pinyon-script.ttf"
  | "great-vibes.ttf"
  | "cormorant-600.ttf"
  | "lora-500.ttf"
  | "fredoka-600.ttf"
  | "nunito-700.ttf"
  | "jakarta-600.ttf"
  | "gaegu-700.ttf";

interface OgStyle {
  names: { file: FontFile; family: string; size: number };
  text: { file: FontFile; family: string };
}
const STYLES: Record<string, OgStyle> = {
  "tirai-beludru": {
    names: { file: "pinyon-script.ttf", family: "Pinyon Script", size: 118 },
    text: { file: "cormorant-600.ttf", family: "Cormorant" },
  },
  "renda-rimba": {
    names: { file: "great-vibes.ttf", family: "Great Vibes", size: 124 },
    text: { file: "lora-500.ttf", family: "Lora" },
  },
  "pita-krayon": {
    names: { file: "gaegu-700.ttf", family: "Gaegu", size: 116 },
    text: { file: "gaegu-700.ttf", family: "Gaegu" },
  },
};
const DEFAULT_STYLE: OgStyle = {
  names: { file: "cormorant-600.ttf", family: "Cormorant", size: 104 },
  text: { file: "jakarta-600.ttf", family: "Jakarta" },
};
const BRAND_BG = "linear-gradient(135deg, #3b2a5c 0%, #7a3e6b 55%, #d9895b 100%)";

const fontCache = new Map<FontFile, Promise<Buffer>>();
function font(file: FontFile) {
  let p = fontCache.get(file);
  if (!p) {
    p = fs.readFile(path.join(process.cwd(), "src/lib/og/fonts", file));
    fontCache.set(file, p);
  }
  return p;
}

async function fonts(style: OgStyle) {
  const files = [style.names, style.text, { file: "jakarta-600.ttf" as const, family: "Jakarta" }];
  const seen = new Set<string>();
  const out = [];
  for (const f of files) {
    if (seen.has(f.family)) continue;
    seen.add(f.family);
    out.push({
      name: f.family,
      data: await font(f.file),
      weight: 400 as const,
      style: "normal" as const,
    });
  }
  return out;
}

/** Ukuran nama menyesuaikan panjangnya (dan lebar ruang teks) agar tetap satu–dua baris. */
function nameSize(base: number, names: string, narrow = false) {
  const n = names.length * (narrow ? 1.45 : 1);
  return n <= 16
    ? base
    : n <= 24
      ? Math.round(base * 0.8)
      : n <= 34
        ? Math.round(base * 0.64)
        : Math.round(base * 0.5);
}

export async function invitationOg(
  info: ShareInfo,
  theme: { id: string; background: string; foreground: string },
  /** Foto cover (latar buram + potret oval) — null = versi teks. */
  photo: OgPhotos | null = null,
) {
  const s = STYLES[theme.id] ?? DEFAULT_STYLE;
  const fg = theme.foreground;
  if (photo) return { node: photoLayout(info, s, photo), fonts: await fonts(s) };
  const node = (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundImage: theme.background,
        backgroundColor: "#222",
        color: fg,
        padding: 32,
        justifyContent: "center",
      }}
    >
      {/* kartu di area aman tengah (≤ 600 px) — tetap utuh saat dipotong persegi */}
      <div
        style={{
          width: 600,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          border: `2px solid ${fg}55`,
          borderRadius: 28,
          padding: "40px 36px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: s.text.family,
            fontSize: 30,
            letterSpacing: 8,
            textTransform: "uppercase",
            opacity: 0.85,
          }}
        >
          {info.heading}
        </div>
        <div
          style={{
            fontFamily: s.names.family,
            fontSize: nameSize(Math.round(s.names.size * 0.85), info.names, true),
            lineHeight: 1.15,
            marginTop: 18,
            marginBottom: 18,
            maxWidth: 528,
            display: "flex",
            justifyContent: "center",
          }}
        >
          {info.names}
        </div>
        <div style={{ width: 220, height: 2, backgroundColor: `${fg}88`, marginBottom: 26 }} />
        <div style={{ fontFamily: s.text.family, fontSize: 40 }}>{info.dateLabel}</div>
        {info.city && (
          <div style={{ fontFamily: s.text.family, fontSize: 30, opacity: 0.8, marginTop: 8 }}>
            {info.city}
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 44,
          right: 64,
          fontFamily: "Jakarta",
          fontSize: 20,
          opacity: 0.6,
        }}
      >
        {siteConfig.name}
      </div>
    </div>
  );
  return { node, fonts: await fonts(s) };
}

function photoLayout(info: ShareInfo, s: OgStyle, photo: OgPhotos) {
  const cream = "#fdf6ec";
  const shadow = "0 2px 12px rgba(0,0,0,0.55)";
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1d1715",
        color: cream,
      }}
    >
      {/* latar: foto yang sama, diburamkan & digelapkan (hanya hiasan sisi kiri-kanan) */}
      {/* eslint-disable-next-line @next/next/no-img-element -- satori, bukan DOM */}
      <img
        src={photo.bg}
        width={1200}
        height={630}
        alt=""
        style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630 }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1200,
          height: 630,
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.45) 70%)",
        }}
      />
      {/* isi di area aman tengah */}
      <div
        style={{
          width: 600,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            padding: 5,
            borderRadius: 999,
            border: `2px solid ${cream}cc`,
            boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- satori, bukan DOM */}
          <img
            src={photo.portrait}
            width={168}
            height={210}
            alt=""
            style={{ width: 168, height: 210, borderRadius: 999, objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            fontFamily: s.text.family,
            fontSize: 20,
            letterSpacing: 6,
            textTransform: "uppercase",
            opacity: 0.9,
            marginTop: 18,
            textShadow: shadow,
          }}
        >
          {info.heading}
        </div>
        <div
          style={{
            fontFamily: s.names.family,
            fontSize: nameSize(Math.round(s.names.size * 0.72), info.names, true),
            lineHeight: 1.12,
            marginTop: 6,
            marginBottom: 8,
            maxWidth: 580,
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
            textShadow: shadow,
          }}
        >
          {info.names}
        </div>
        <div style={{ fontFamily: s.text.family, fontSize: 30, textShadow: shadow }}>
          {info.dateLabel}
        </div>
        {info.city && (
          <div
            style={{
              fontFamily: s.text.family,
              fontSize: 22,
              opacity: 0.85,
              marginTop: 4,
              textShadow: shadow,
            }}
          >
            {info.city}
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 28,
          right: 40,
          fontFamily: "Jakarta",
          fontSize: 18,
          opacity: 0.7,
        }}
      >
        {siteConfig.name}
      </div>
    </div>
  );
}

export async function genericOg() {
  const node = (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: BRAND_BG,
        color: "#fff",
        fontFamily: "Jakarta",
      }}
    >
      <div style={{ fontSize: 34, letterSpacing: 8, textTransform: "uppercase", opacity: 0.85 }}>
        Undangan Digital
      </div>
      <div style={{ fontFamily: "Cormorant", fontSize: 110, marginTop: 12 }}>{siteConfig.name}</div>
    </div>
  );
  return { node, fonts: await fonts(DEFAULT_STYLE) };
}
