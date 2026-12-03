"use client";

import Image from "next/image";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { Monogram, Paperclip, paperCard } from "../art/Ornaments";
import { EnterGroup, F, Section, txt, u } from "../canvas";

/**
 * Penutup (marun), seperti referensi: foto hitam-putih bersudut membulat
 * (foto penutup); catatan krem dengan penjepit kertas — "DEAR OUR FAMILY &
 * FRIENDS", "Thank You" skrip, kotak bergaris berisi kalimat penutup; lalu
 * "WITH LOVE," dan monogram inisial bergaya bordir (otomatis dari nama).
 */
const FALLBACK =
  "for celebrating our wedding day with us. It was truly the most wonderful day of our lives and it wouldn't have been the same without you!\n\nWe are incredibly grateful for your generosity, love and presence on such a special occasion.";

export function SuratMarunClosing() {
  const { inv } = useInvitation();
  const d = inv.eventType === "WEDDING" ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const text = inv.data.greeting?.closingText ?? FALLBACK;
  const photo = d ? (d.photos.closing ?? d.photos.cover) : undefined;
  return (
    <Section id="penutup" groups style={{ padding: `${u(44)} 0 ${u(90)}` }}>
      {photo && (
        <EnterGroup>
          <div
            data-a
            style={{
              position: "relative",
              width: u(410),
              height: u(231),
              margin: `0 auto ${u(64)}`,
              borderRadius: u(14),
              overflow: "hidden",
              background: "#111",
            }}
          >
            <Image
              src={photo.url}
              alt={photo.alt ?? ""}
              fill
              sizes="(max-width: 440px) 96vw, 420px"
              style={{
                objectFit: "cover",
                objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 40}%`,
                filter: "grayscale(1) contrast(1.05)",
              }}
            />
          </div>
        </EnterGroup>
      )}
      {/* catatan Thank You diletakkan, penjepit menjepit, lalu ditulis */}
      <EnterGroup threshold={0.2}>
        <div
          data-a="drop"
          style={{
            position: "relative",
            width: u(298),
            margin: "0 auto",
            ...paperCard(),
            padding: `${u(42)} ${u(18)} ${u(29)}`,
            ["--d" as string]: "0.1s",
          }}
        >
          <Paperclip
            style={{ position: "absolute", left: u(12), top: u(-14), width: u(22), height: u(64) }}
          />
          <p style={txt(F.sans, 7, 1.3, { color: "#5a2a2a", ls: 0.6 })}>
            DEAR OUR FAMILY &amp; FRIENDS
          </p>
          <p
            className="sm-write"
            style={{
              ...txt(F.script, 36, 1.2, { color: "#5a2a2a" }),
              marginTop: u(26),
              ["--d" as string]: "0.8s",
            }}
          >
            Thank You
          </p>
          <div
            style={{
              marginTop: u(28),
              minHeight: u(292),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid rgb(90 42 42 / 0.55)",
              padding: `${u(30)} ${u(26)}`,
            }}
          >
            <p
              style={{
                ...txt(F.sans, 10.5, 1.6, { italic: true, color: "#5a2a2a" }),
                whiteSpace: "pre-line",
              }}
            >
              {text}
            </p>
          </div>
        </div>
      </EnterGroup>
      <EnterGroup threshold={0.4}>
        <p
          data-a
          style={{
            ...txt(F.sans, 6.5, 1.3, { color: "var(--inv-cream)", ls: 0.6 }),
            marginTop: u(36),
            ["--d" as string]: "0.2s",
          }}
        >
          WITH LOVE,
        </p>
        {a && b && (
          // monogram "dibordir" bertahap dari kiri
          <div
            data-a="fade"
            className="sm-embroider"
            style={{
              width: u(210),
              height: u(162),
              margin: `${u(10)} auto 0`,
              ["--d" as string]: "0.35s",
            }}
          >
            <Monogram
              a={shortName(a)[0]}
              b={shortName(b)[0]}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        )}
      </EnterGroup>
    </Section>
  );
}
