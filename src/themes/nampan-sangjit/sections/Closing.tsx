"use client";

import { siteConfig } from "@/lib/site";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { IMG } from "../art/img";
import { Deco, Tassel } from "../art/Ornaments";
import { Nampan, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Penutup (sama dengan referensi): nampan polos berisi lukisan rumah
 * senja (lampion, pintu merah) yang memudar ke langit ungu senja; di atasnya
 * "Terima kasih", pesan penutup, "Salam hangat," nama pasangan, "beserta
 * kedua keluarga". Di bawah nampan: jumbai merah bergoyang & kredit
 * "Undangan digital dibuat di …" (nama & alamat situs dari siteConfig).
 */
const SHADOW = "0 1px 8px rgb(42 15 18 / 0.95)";

export function NampanSangjitClosing() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("closing");
  const pair = isCouple(inv);
  const [a, b] = pair ? couple(inv.data) : [null, null];
  return (
    <>
      <Nampan id="penutup" plain>
        <div
          style={{
            position: "relative",
            minHeight: 880,
            overflow: "hidden",
            background: "#8d3b5e",
          }}
        >
          <Deco
            src={IMG.rumahSenja}
            sizes="(max-width: 440px) 92vw, 410px"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              maskImage: "linear-gradient(180deg, transparent 0%, #000 14%)",
              WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgb(42 15 18 / 0.6) 0%, rgb(42 15 18 / 0.34) 48%, transparent 62%, rgb(42 15 18 / 0.3) 100%)",
            }}
          />
          <Reveal
            style={{
              position: "relative",
              padding: "48px 24px 430px",
              textAlign: "center",
              color: "#fff4e6",
            }}
          >
            <TrayHeading title="Terima kasih" />
            <div>
              <p
                className="ns-font-body"
                style={{
                  maxWidth: 340,
                  margin: "20px auto 0",
                  whiteSpace: "pre-line",
                  fontSize: 15.5,
                  lineHeight: 1.625,
                  color: "#fff4e6",
                  textShadow: SHADOW,
                }}
              >
                {inv.data.greeting?.closingText ?? fallback}
              </p>
              <p
                className="ns-font-body"
                style={{
                  marginTop: 20,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#f3d9a0",
                  textShadow: SHADOW,
                }}
              >
                {pair ? "Salam hangat," : "Salam hangat, panitia"}
              </p>
            </div>
            <p
              className="ns-font-name"
              style={{
                marginTop: 4,
                overflowWrap: "anywhere",
                fontSize: "2.7rem",
                fontWeight: 600,
                fontStyle: "italic",
                lineHeight: 1.05,
                color: "#fff",
                textShadow: "0 2px 12px rgb(42 15 18 / 0.95)",
              }}
            >
              {a && b ? (
                <>
                  {shortName(a)} <span style={{ color: "#f3d9a0" }}>&amp;</span> {shortName(b)}
                </>
              ) : (
                !isCouple(inv) && (inv.data.celebrant.nickname ?? inv.data.celebrant.name)
              )}
            </p>
            <p
              className="ns-font-body"
              style={{
                marginTop: 8,
                fontSize: 13.5,
                color: "#fff4e6",
                textShadow: SHADOW,
              }}
            >
              {pair ? "beserta kedua keluarga" : "sampai jumpa di hari pertemuan"}
            </p>
          </Reveal>
        </div>
      </Nampan>
      <footer
        style={{ position: "relative", zIndex: 1, padding: "48px 24px 112px", textAlign: "center" }}
      >
        <Tassel
          className="ns-hang"
          fill="#a5152a"
          style={{ display: "block", margin: "0 auto", height: 70, width: 20 }}
        />
        <p className="ns-font-body" style={{ marginTop: 20, fontSize: 13, color: "#f1dccb" }}>
          Undangan digital dibuat di
        </p>
        <a
          href={siteConfig.appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ns-font-name"
          style={{
            display: "inline-block",
            marginTop: 4,
            fontSize: "1.5rem",
            fontStyle: "italic",
            color: "#fff4e6",
            textDecoration: "none",
          }}
        >
          {siteConfig.name}
        </a>
        <p className="ns-font-body" style={{ marginTop: 4, fontSize: 12.5, color: "#e2c9b6" }}>
          Tema Nampan Sangjit
        </p>
      </footer>
    </>
  );
}
