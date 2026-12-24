"use client";

import { isCouple } from "@/schemas/sections";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { WaPill } from "./Couple";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { House, paperCard } from "../art/Ornaments";
import { StickyPanel } from "../art/StickyPanel";
import { EnterGroup, F, Section, txt, u } from "../canvas";

/**
 * Wedding Gift (seperti referensi): panel bersudut membulat dengan latar foto
 * berwarna yang menempel saat digulir; kartu marun "Wedding — Gift" & "Send
 * Here" (sketsa rumah, penerima, alamat); kalimat pengantar; rekening sebagai
 * kartu kertas krem (bank, nomor besar, pemilik, tombol salin marun).
 */
const ink = "#3c2a22";

export function ScriptCard({ left, right }: { left: string; right?: string }) {
  return (
    <div
      style={{
        background: "var(--inv-maroon)",
        borderRadius: u(10),
        padding: `${u(34)} 0`,
        boxShadow: "0 4px 12px rgb(0 0 0 / 0.35)",
      }}
    >
      <p className="sm-write" style={txt(F.script, 34, 1.2, { color: "#f1e6e1" })}>
        {left}
        {right && (
          <>
            {" "}
            <span
              style={{
                display: "inline-block",
                width: u(34),
                borderTop: "1px dotted #f1e6e1",
                verticalAlign: "middle",
              }}
            />{" "}
            {right}
          </>
        )}
      </p>
    </div>
  );
}

/** Kartu rekening kertas krem: nama bank, nomor besar, pemilik, tombol salin. */
function AccountCard({
  bank,
  number,
  holder,
  onCopy,
}: {
  bank: string;
  number: string;
  holder: string;
  onCopy: () => void;
}) {
  return (
    <div
      style={{
        width: u(300),
        margin: "0 auto",
        ...paperCard(),
        outline: "1px solid rgb(120 90 80 / 0.35)",
        outlineOffset: u(-7),
        padding: `${u(20)} ${u(22)} ${u(20)}`,
        textAlign: "center",
      }}
    >
      <p
        style={{
          ...txt(F.serif, 17, 1.1, { color: "var(--inv-maroon)", ls: 2 }),
          textTransform: "uppercase",
        }}
      >
        {bank}
      </p>
      <p
        style={{
          ...txt(F.serif, 25, 1.2, { color: ink, ls: 1.5 }),
          marginTop: u(10),
          fontVariantNumeric: "tabular-nums",
          overflowWrap: "anywhere",
        }}
      >
        {number}
      </p>
      <p style={{ ...txt(F.sans, 9.5, 1.4, { color: "#5a4a40", ls: 0.4 }), marginTop: u(6) }}>
        a.n. {holder}
      </p>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Salin nomor rekening ${bank}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: u(6),
          marginTop: u(14),
          padding: `${u(7)} ${u(18)}`,
          borderRadius: 999,
          background: "var(--inv-maroon)",
          ...txt(F.sans, 9.5, 1, { color: "#f4f0e6", ls: 0.6 }),
          pointerEvents: "auto",
          cursor: "pointer",
        }}
      >
        <svg viewBox="0 0 24 24" style={{ width: u(11), height: u(11) }} aria-hidden>
          <rect
            x={8}
            y={8}
            width={12}
            height={12}
            rx={2}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          />
          <path
            d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          />
        </svg>
        Copy
      </button>
    </div>
  );
}

export function SuratMarunGift() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("gift");
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g) return null;
  const bg = isCouple(inv)
    ? (inv.data.photos.strip[3] ?? inv.data.photos.cover)
    : (inv.data.gallery[2] ?? inv.data.gallery[0]);
  const decor = occasionDecor(inv);
  const fee = decor.group && g.mode === "fee";
  // Wedding — Gift / Engagement — Gift / Iuran — HTM / Tanda Kasih
  const [left, right] = decor.group
    ? fee
      ? ["Iuran", "HTM"]
      : ["Tanda Kasih", undefined]
    : [decor.lamaran ? "Engagement" : "Wedding", "Gift"];

  return (
    <Section id="amplop" bg="var(--inv-maroon)" groups style={{ padding: `${u(18)} 0 0` }}>
      <StickyPanel photo={bg} tint="rgb(20 12 10 / 0.18)">
        <div style={{ padding: `${u(50)} ${u(10)} ${u(60)}` }}>
          <EnterGroup>
            <div data-a>
              <ScriptCard left={left} right={right} />
            </div>
          </EnterGroup>
          {g.physical && (
            <EnterGroup>
              <div
                data-a
                style={{
                  marginTop: u(8),
                  background: "var(--inv-maroon)",
                  borderRadius: u(10),
                  padding: `${u(26)} ${u(20)} ${u(30)}`,
                  textAlign: "center",
                  boxShadow: "0 4px 12px rgb(0 0 0 / 0.35)",
                  ["--d" as string]: "0.1s",
                }}
              >
                <p className="sm-write" style={txt(F.script, 34, 1.2, { color: "#f1e6e1" })}>
                  Send Here
                </p>
                <div
                  style={{
                    width: u(90),
                    height: u(68),
                    margin: `${u(16)} auto 0`,
                    color: "#f1e6e1",
                  }}
                >
                  <House style={{ width: "100%", height: "100%" }} />
                </div>
                {g.physical.recipient && (
                  <p
                    style={{
                      ...txt(F.sans, 8.5, 1.6, { color: "#f1e6e1", ls: 2.4 }),
                      marginTop: u(18),
                    }}
                  >
                    {g.physical.recipient.toUpperCase()}
                  </p>
                )}
                {g.physical.phone && (
                  <p style={txt(F.sans, 8.5, 1.6, { color: "#f1e6e1", ls: 2.4 })}>
                    {g.physical.phone}
                  </p>
                )}
                <p
                  style={{
                    ...txt(F.sans, 8.5, 1.7, { color: "#f1e6e1", ls: 2.4 }),
                    marginTop: u(14),
                  }}
                >
                  {g.physical.address.toUpperCase()}
                </p>
                <button
                  type="button"
                  onClick={() => copy(g.physical!.address, "Alamat disalin")}
                  style={{
                    marginTop: u(16),
                    padding: `${u(6)} ${u(16)}`,
                    border: "1px solid rgb(241 230 225 / 0.7)",
                    borderRadius: 999,
                    ...txt(F.sans, 9, 1, { color: "#f1e6e1", ls: 0.6 }),
                    pointerEvents: "auto",
                    cursor: "pointer",
                  }}
                >
                  Copy address
                </button>
              </div>
            </EnterGroup>
          )}

          <EnterGroup>
            <p
              data-a
              style={{
                ...txt(F.sans, 12, 1.9, { color: "#f6efe6" }),
                margin: `${u(36)} ${u(18)} 0`,
                textShadow: "0 1px 6px rgb(0 0 0 / 0.55)",
              }}
            >
              {g.intro ?? fallback}
            </p>
          </EnterGroup>
          {g.accounts.map((a, i) => (
            <EnterGroup key={`${a.bank}-${a.number}`} threshold={0.4}>
              <div
                data-a="drop"
                style={{
                  marginTop: u(i ? 16 : 34),
                  ["--d" as string]: "0.1s",
                  ["--drop-r" as string]: i % 2 ? "3deg" : "-3deg",
                }}
              >
                <AccountCard
                  bank={a.bank}
                  number={a.number}
                  holder={a.holder}
                  onCopy={() => copy(a.number.replace(/\s/g, ""), "Nomor rekening disalin")}
                />
              </div>
            </EnterGroup>
          ))}
          {decor.group && g.confirmContacts.length > 0 && (
            <EnterGroup>
              <div data-a style={{ marginTop: u(34), textAlign: "center" }}>
                <p
                  style={{
                    ...txt(F.sans, 11, 1.6, { color: "#f6efe6", ls: 0.6 }),
                    textShadow: "0 1px 6px rgb(0 0 0 / 0.55)",
                  }}
                >
                  {fee ? "Konfirmasi pembayaran iuran:" : "Konfirmasi pengiriman hadiah:"}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: u(8),
                    marginTop: u(10),
                  }}
                >
                  {g.confirmContacts.map((c) => (
                    <WaPill
                      key={c.phone}
                      c={c}
                      style={{
                        color: "#f6efe6",
                        border: "1px solid rgb(246 239 230 / 0.7)",
                        background: "rgb(20 12 10 / 0.35)",
                        fontSize: u(10),
                        padding: `${u(6)} ${u(14)}`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </EnterGroup>
          )}
        </div>
      </StickyPanel>
    </Section>
  );
}
