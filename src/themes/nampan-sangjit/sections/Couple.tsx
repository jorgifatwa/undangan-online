"use client";

import Image from "next/image";

import { instagramUrl } from "@/lib/links";
import type { Person } from "@/schemas/wedding";

import { couple, displayFullName, parentNames, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Deco, IconInstagram, Shuangxi } from "../art/Ornaments";
import { PhotoRing } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, T, TrayHeading } from "../canvas";

/**
 * Nampan Mempelai (sama dengan referensi): dua peoni di kepala nampan; tiap
 * mempelai = foto bundar dalam cincin ornamen emas, label, nama panggilan
 * huruf miring, nama lengkap, urutan anak & orang tua, tombol Instagram.
 * Di antara keduanya garis emas dengan 囍.
 */
function Mempelai({ p, isBride, from }: { p: Person; isBride: boolean; from: "l" | "r" }) {
  const names = parentNames(p.father, p.mother);
  const ig = instagramUrl(p.instagram);
  const kid = isBride ? "Putri" : "Putra";
  return (
    <Reveal style={{ textAlign: "center" }}>
      {p.photo && (
        <div
          className={from === "l" ? "ns-from-l" : "ns-from-r"}
          style={{
            position: "relative",
            margin: "0 auto",
            aspectRatio: "1",
            width: 268,
            maxWidth: "100%",
            borderRadius: 9999,
            boxShadow: "0 20px 30px -12px rgb(60 15 15 / 0.65)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "16.6%",
              overflow: "hidden",
              borderRadius: 9999,
              background: "#f6e6d6",
            }}
          >
            <Image
              src={p.photo.url}
              alt={p.photo.alt ?? `Foto ${displayFullName(p)}`}
              fill
              sizes="180px"
              style={{
                objectFit: "cover",
                objectPosition: `${p.photo.focusX ?? 50}% ${p.photo.focusY ?? 22}%`,
                filter: "saturate(0.92) sepia(0.08)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 9999,
                boxShadow: "inset 0 6px 14px rgb(60 20 10 / 0.4)",
              }}
            />
          </div>
          <PhotoRing style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        </div>
      )}
      <div className="ns-up" style={{ ["--d" as string]: "0.1s" }}>
        <p style={{ ...T.eyebrow, marginTop: 20, color: "var(--ns-jade-deep)" }}>
          {isBride ? "Mempelai wanita" : "Mempelai pria"}
        </p>
        <p
          className="ns-font-name"
          style={{
            marginTop: 4,
            overflowWrap: "anywhere",
            fontSize: "2.9rem",
            fontWeight: 600,
            fontStyle: "italic",
            lineHeight: 1.02,
            color: "var(--acc)",
          }}
        >
          {shortName(p)}
        </p>
        <p
          className="ns-font-head"
          style={{ marginTop: 8, fontSize: "1.28rem", lineHeight: 1.375, color: "var(--ink)" }}
        >
          {displayFullName(p)}
        </p>
        {(p.childOrder || names.length > 0) && (
          <p
            className="ns-font-body"
            style={{ marginTop: 12, fontSize: 14.5, lineHeight: 1.625, color: "var(--ink2)" }}
          >
            {p.childOrder && (
              <>
                {p.childOrder}
                <br />
              </>
            )}
            {names.length > 0 && (
              <>
                {kid} dari
                <br />
                {names.map((n, i) => (
                  <span key={n}>
                    {i > 0 && (
                      <>
                        <br />
                        dan{" "}
                      </>
                    )}
                    <span style={{ fontWeight: 700, color: "var(--ink)" }}>{n}</span>
                  </span>
                ))}
              </>
            )}
          </p>
        )}
        {ig && (
          <a
            href={ig}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-btn-ghost ns-font-body"
            style={{ marginTop: 16 }}
          >
            <IconInstagram style={{ width: 16, height: 16 }} /> @{p.instagram}
          </a>
        )}
      </div>
    </Reveal>
  );
}

export function NampanSangjitCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const [a, b] = couple(inv.data);
  return (
    <Nampan
      id="profil"
      header={
        <>
          <Deco src={IMG.peoni} sizes="178px" style={{ ...ORN, left: -20, top: 12, width: 178 }} />
          <Deco
            src={IMG.peoni}
            sizes="178px"
            style={{ ...ORN, right: -20, top: 12, width: 178, transform: "scaleX(-1)" }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title="Kedua mempelai" tone="gading" />
      </Reveal>
      <div style={{ marginTop: 36 }}>
        <Mempelai p={a} isBride={a === inv.data.bride} from="l" />
        <div
          aria-hidden
          style={{
            margin: "36px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <span style={{ height: 1, width: 80, background: "var(--ns-gold)" }} />
          <Shuangxi color="#a5152a" style={{ width: 48 }} />
          <span style={{ height: 1, width: 80, background: "var(--ns-gold)" }} />
        </div>
        <Mempelai p={b} isBride={b === inv.data.bride} from="r" />
      </div>
    </Nampan>
  );
}
