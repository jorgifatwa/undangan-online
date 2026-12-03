"use client";

import { safeHref } from "@/lib/links";

import { useInvitation } from "../../_shared/runtime/context";
import { HeadingNote } from "../art/HeadingNote";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Maps (Kliping Merah): catatan "DIRECTION / TO VENUE", lalu satu kotak putih
 * transparan per tempat unik (nama tempat, 📍 alamat, peta Google berbingkai
 * emas), dan kotak "Catatan" berisi dress code bila ada. Mode ringan: peta
 * diganti tautan "Open in Maps" (iframe berat).
 */
const surface: React.CSSProperties = {
  width: u(378),
  margin: "0 auto",
  background: "rgb(255 255 255 / 0.52)",
  borderRadius: u(10),
};

export function KlipingMerahMaps() {
  const { inv, lite } = useInvitation();
  const dc = inv.data.dressCode;
  // tempat unik (akad & resepsi di tempat yang sama → satu peta)
  const seen = new Set<string>();
  const places = inv.data.events.filter((e) => {
    if (!e.venueName && !e.address && !e.mapsUrl) return false;
    const k = `${e.venueName ?? ""}|${e.address ?? ""}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  if (!places.length && !dc?.text) return null;

  return (
    <Section id="maps" style={{ paddingBottom: u(74) }}>
      <HeadingNote lines={["DIRECTION", "TO VENUE"]} />
      <div style={{ marginTop: u(93), display: "grid", gap: u(9) }}>
        {places.map((e) => {
          const query = [e.venueName, e.address].filter(Boolean).join(", ");
          const href =
            safeHref(e.mapsUrl, "maps") ??
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
          return (
            <div key={e.id} style={{ ...surface, padding: `${u(16)} ${u(7)} ${u(7)}` }}>
              <Anim kind="right">
                {e.venueName && (
                  <h3
                    style={{
                      ...txt(F.serif, 15, 1.4, { color: "var(--inv-ink)" }),
                      textTransform: "uppercase",
                    }}
                  >
                    {e.venueName}
                  </h3>
                )}
                {e.address && (
                  <p
                    style={{
                      ...txt(F.sans, 11.5, 25, { color: "var(--inv-ink)" }),
                      marginTop: u(10),
                      padding: `0 ${u(10)}`,
                      textWrap: "balance",
                    }}
                  >
                    <span aria-hidden>📍 </span>
                    {e.address}
                  </p>
                )}
              </Anim>
              {/* peta Google sudah memuat tautan "Open in Maps"; mode ringan: tautan saja */}
              {!lite && query ? (
                <div
                  style={{
                    marginTop: u(10),
                    padding: u(7),
                    borderRadius: u(15),
                    border: `${u(2.3)} solid var(--inv-gold, #d4c472)`,
                    boxShadow: "inset 0 0 8px rgb(0 0 0 / 0.2)",
                  }}
                >
                  <iframe
                    title={`Peta ${e.venueName ?? "lokasi acara"}`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{
                      display: "block",
                      width: "100%",
                      height: u(256),
                      border: 0,
                      borderRadius: u(9),
                    }}
                  />
                </div>
              ) : (
                <p style={{ textAlign: "center", margin: `${u(12)} 0 ${u(8)}` }}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-block",
                      padding: `${u(7)} ${u(18)}`,
                      borderRadius: 999,
                      border: `1px solid var(--inv-red)`,
                      ...txt(F.sans, 11, 1, { color: "var(--inv-red)", weight: 500 }),
                      textDecoration: "none",
                    }}
                  >
                    Open in Maps
                  </a>
                </p>
              )}
            </div>
          );
        })}
        {dc?.text && (
          <div style={{ ...surface, padding: `${u(30)} ${u(24)} ${u(36)}` }}>
            <h3 style={txt(F.serif, 18.5, 1.3, { color: "var(--inv-ink)" })}>Catatan</h3>
            <Anim kind="left">
              <p
                style={{
                  ...txt(F.serif, 10.8, 1.45, { color: "#555" }),
                  marginTop: u(20),
                  whiteSpace: "pre-line",
                }}
              >
                {dc.text}
              </p>
              {dc.colors.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: u(8),
                    marginTop: u(14),
                  }}
                >
                  {dc.colors.map((c) => (
                    <span
                      key={c}
                      style={{
                        width: u(14),
                        height: u(14),
                        borderRadius: "50%",
                        background: c,
                        boxShadow: "0 0 0 1px rgb(0 0 0 / 0.15)",
                      }}
                    />
                  ))}
                </div>
              )}
            </Anim>
          </div>
        )}
      </div>
    </Section>
  );
}
