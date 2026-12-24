"use client";

import { isGroupEvent } from "@/lib/event-types";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { IMG } from "../art/img";
import { Deco, IconCopy, IconGift } from "../art/Ornaments";
import { ContactButton } from "./Couple";
import { Anim, Batik, F, Fade, Heading, IVORY2, Section, txt, u } from "../canvas";

/**
 * Wedding Gift (Kayon Jawi, sama dengan referensi): kepala "Tanda
 * Katresnan", pengantar, lalu tiap rekening = kartu marun bergradasi bermotif
 * batik sogan, ukiran sudut emas, gunungan prada samar di pojok; nama bank
 * emas pucat, nomor serif besar berjarak, atas nama, tombol "Salin". Kado
 * fisik = kartu putih bergaris emas dengan ikon kado & "Salin Alamat".
 * Kartu rekening terangkat dari bawah (rotateX) saat terlihat.
 */

function CopyBtn({ label, onClick, dark }: { label: string; onClick: () => void; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: u(6),
        minHeight: u(40),
        padding: `0 ${u(16)}`,
        borderRadius: 9999,
        border: dark ? "1px solid rgb(236 215 154 / 0.6)" : "1px solid rgb(184 145 47 / 0.5)",
        background: dark ? "rgb(255 255 255 / 0.1)" : "rgb(255 255 255 / 0.6)",
        ...txt(F.sans, 12, 1, {
          color: dark ? "var(--inv-paper)" : "var(--inv-accent)",
          weight: 500,
        }),
        cursor: "pointer",
      }}
    >
      <IconCopy style={{ width: u(14), height: u(14) }} />
      {label}
    </button>
  );
}

export function KayonJawiGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g || (!g.accounts.length && !g.physical)) return null;
  const ph = g.physical;
  // reuni/komunitas mode "Iuran / HTM"
  const fee = g.mode === "fee" && isGroupEvent(inv.eventType);
  const title = fee ? "Iuran / HTM" : inv.eventType === "WEDDING" ? "Wedding Gift" : "Tanda Kasih";
  return (
    <Section
      id="amplop"
      bg="var(--inv-paper-2)"
      style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}
    >
      <Fade edge="top" h={40} color={IVORY2} />
      <Anim style={{ position: "relative" }}>
        <Heading label={fee ? "Urunan" : "Tanda Katresnan"} title={title} divider={false} />
        <p
          className="kj-up"
          style={{
            ...txt(F.sans, 13, 1.625, { color: "var(--inv-ink-2)" }),
            maxWidth: u(320),
            margin: `${u(16)} auto 0`,
            whiteSpace: "pre-line",
            ["--d" as string]: "0.4s",
          }}
        >
          {g.intro ?? fallback}
        </p>
      </Anim>
      <div style={{ position: "relative", marginTop: u(40), display: "grid", gap: u(20) }}>
        {g.accounts.map((a, i) => (
          <Anim key={`${a.bank}-${a.number}`} innerStyle={{ perspective: u(900) }}>
            <div className="kj-lift" style={{ ["--d" as string]: `${(i % 2) * 0.08}s` }}>
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: u(24),
                  padding: u(24),
                  background:
                    "linear-gradient(135deg, var(--inv-accent), color-mix(in srgb, var(--inv-accent) 70%, var(--inv-accent-2)), var(--inv-accent-3))",
                  color: "var(--inv-paper)",
                  boxShadow: "0 24px 40px -22px rgb(61 26 29 / 0.95)",
                }}
              >
                <Batik size={160} opacity={0.14} />
                <Deco
                  src={IMG.ukiranCorner}
                  sizes="64px"
                  style={{
                    position: "absolute",
                    left: u(4),
                    top: u(4),
                    width: u(64),
                    opacity: 0.8,
                  }}
                />
                <Deco
                  src={IMG.ukiranCorner}
                  sizes="64px"
                  style={{
                    position: "absolute",
                    right: u(4),
                    bottom: u(4),
                    width: u(64),
                    transform: "rotate(180deg)",
                    opacity: 0.8,
                  }}
                />
                <Deco
                  src={IMG.gununganPrada}
                  sizes="96px"
                  style={{
                    position: "absolute",
                    right: u(-8),
                    bottom: u(-16),
                    height: u(128),
                    width: "auto",
                    opacity: 0.25,
                  }}
                />
                <div style={{ position: "relative", paddingLeft: u(40), textAlign: "left" }}>
                  <p
                    style={{
                      ...txt(F.sans, 10, 1.4, { color: "var(--inv-gold-3)", align: "left" }),
                      letterSpacing: "0.4em",
                      textTransform: "uppercase",
                    }}
                  >
                    {a.bank}
                  </p>
                  <p
                    style={{
                      ...txt(F.serif, 27.2, 1.25, {
                        color: "var(--inv-paper)",
                        weight: 600,
                        align: "left",
                      }),
                      letterSpacing: "0.12em",
                      marginTop: u(12),
                      overflowWrap: "anywhere",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {a.number}
                  </p>
                  <p
                    style={{
                      ...txt(F.sans, 14, 1.4, { color: "var(--inv-paper)", align: "left" }),
                      opacity: 0.85,
                      marginTop: u(4),
                    }}
                  >
                    a.n. {a.holder}
                  </p>
                  <div style={{ marginTop: u(16) }}>
                    <CopyBtn
                      dark
                      label="Salin"
                      onClick={() => copy(a.number.replace(/\s/g, ""), "Nomor rekening disalin")}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Anim>
        ))}
        {ph && (
          <Anim>
            <div
              className="kj-up"
              style={{
                position: "relative",
                borderRadius: u(24),
                border: "1px solid rgb(184 145 47 / 0.45)",
                background: "rgb(255 255 255 / 0.75)",
                padding: u(24),
                textAlign: "center",
              }}
            >
              <IconGift
                style={{ width: u(24), height: u(24), margin: "0 auto", color: "var(--inv-gold)" }}
              />
              <p
                style={{
                  ...txt(F.serif, 20, 1.4, { color: "var(--inv-accent)", weight: 600 }),
                  marginTop: u(8),
                }}
              >
                Kirim Kado
              </p>
              <p
                style={{
                  ...txt(F.sans, 13, 1.625, { color: "var(--inv-ink-2)" }),
                  marginTop: u(8),
                  whiteSpace: "pre-line",
                  overflowWrap: "anywhere",
                }}
              >
                {ph.recipient && (
                  <>
                    <span style={{ fontWeight: 500, color: "var(--inv-ink)" }}>{ph.recipient}</span>
                    <br />
                  </>
                )}
                {ph.address}
                {ph.phone && (
                  <>
                    <br />
                    {ph.phone}
                  </>
                )}
              </p>
              <div style={{ marginTop: u(16) }}>
                <CopyBtn label="Salin Alamat" onClick={() => copy(ph.address, "Alamat disalin")} />
              </div>
            </div>
          </Anim>
        )}
        {fee && g.confirmContacts.length > 0 && (
          <Anim>
            <div className="kj-up" style={{ textAlign: "center" }}>
              <p style={{ ...txt(F.sans, 12.5, 1.6, { color: "var(--inv-ink-2)" }) }}>
                Konfirmasi pembayaran iuran:
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: u(8),
                  marginTop: u(12),
                }}
              >
                {g.confirmContacts.map((c) => (
                  <ContactButton key={c.phone} name={c.name} phone={c.phone} />
                ))}
              </div>
            </div>
          </Anim>
        )}
      </div>
    </Section>
  );
}
