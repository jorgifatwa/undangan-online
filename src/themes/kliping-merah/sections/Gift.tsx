"use client";

import { useCopy } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { HeadingNote } from "../art/HeadingNote";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Wedding Gift (Kliping Merah): catatan "WEDDING GIFT", garis merah, kotak
 * pesan bertepi merah membulat (mesin ketik), lalu tiap rekening: nama bank,
 * pil putih bertekstur sikat (ikon kartu, nomor, tombol salin), "A.N : …",
 * dipisah garis tipis. Kado fisik → kotak bertepi merah berisi alamat.
 */
const FALLBACK =
  "your presence at our wedding is the greatest gift of all. However, if you wish to honor us with a gift, a monetary gift would be greatly appreciated.";
const ink = "#0c0c0c";

/** Pil putih "sikat": lapisan radial-gradient putih/abu muda. */
const brushedPill: React.CSSProperties = {
  background: [
    "radial-gradient(120% 60% at 70% 30%, #fff 0%, rgb(255 255 255 / 0) 60%)",
    "radial-gradient(80% 90% at 40% 80%, #f2f2f2 0%, rgb(242 242 242 / 0) 70%)",
    "radial-gradient(60% 120% at 85% 60%, #ececec 0%, rgb(236 236 236 / 0) 70%)",
    "#fff",
  ].join(", "),
  boxShadow: "0 2px 6px rgb(0 0 0 / 0.12)",
};

function CardIcon() {
  return (
    <svg aria-hidden viewBox="0 0 26 20" style={{ width: u(26), height: u(20), flexShrink: 0 }}>
      <rect x={1} y={1} width={20} height={13} rx={2} fill="#f2b94a" transform="rotate(-8 11 7)" />
      <rect x={4} y={5} width={21} height={14} rx={2} fill="#4f9be8" />
      <rect x={4} y={8} width={21} height={2.6} fill="#2f6fb5" />
      <rect x={7} y={13} width={7} height={2} rx={1} fill="#e8f2fd" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg aria-hidden viewBox="0 0 20 22" style={{ width: u(18), height: u(20) }}>
      <path d="M2 2h9l3 3v11H2z" fill="#fde9a8" stroke="#e8b800" strokeWidth={1.2} />
      <path d="M6 6h9l3 3v11H6z" fill="#fff6d1" stroke="#e8b800" strokeWidth={1.2} />
    </svg>
  );
}

export function KlipingMerahGift() {
  const { inv } = useInvitation();
  const copy = useCopy();
  const g = inv.data.gift;
  if (!g) return null;
  const msgBox: React.CSSProperties = {
    width: u(266),
    margin: "0 auto",
    border: "1px solid var(--inv-red)",
    padding: `${u(24)} ${u(28)}`,
  };

  return (
    <Section id="amplop" style={{ paddingBottom: u(80) }}>
      <HeadingNote lines={["WEDDING GIFT"]} />
      <span
        aria-hidden
        style={{
          display: "block",
          width: u(307),
          height: 1,
          margin: `${u(70)} auto 0`,
          background: "var(--inv-red)",
        }}
      />
      <p
        style={{
          ...msgBox,
          marginTop: u(44),
          borderRadius: u(40),
          ...txt(F.type, 12.5, 18, { color: "var(--inv-ink)" }),
          whiteSpace: "pre-line",
        }}
      >
        {g.intro ?? FALLBACK}
      </p>

      {g.accounts.length > 0 && (
        <Anim kind="grow" style={{ marginTop: u(100) }}>
          {g.accounts.map((a, i) => (
            <div key={`${a.bank}-${a.number}`}>
              {i > 0 && (
                <span
                  aria-hidden
                  style={{
                    display: "block",
                    width: u(234),
                    height: 1,
                    margin: `${u(14)} auto ${u(24)}`,
                    background: "#bbb",
                  }}
                />
              )}
              <p style={txt(F.alata, 14, 1.2, { color: ink })}>{a.bank}</p>
              <div
                style={{
                  ...brushedPill,
                  width: u(234),
                  height: u(42),
                  margin: `${u(12)} auto 0`,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  gap: u(18),
                  padding: `0 ${u(10)}`,
                }}
              >
                <CardIcon />
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    ...txt(F.alata, 13, 1.2, { color: "#333", ls: 1, align: "left" }),
                    overflowWrap: "anywhere",
                  }}
                >
                  {a.number}
                </span>
                <button
                  type="button"
                  onClick={() => copy(a.number.replace(/\s/g, ""), "Berhasil disalin")}
                  aria-label={`Salin nomor rekening ${a.bank}`}
                  style={{ display: "grid", pointerEvents: "auto", cursor: "pointer" }}
                >
                  <CopyIcon />
                </button>
              </div>
              <p
                style={{
                  ...txt(F.sans, 11, 1.3, { color: ink }),
                  marginTop: u(8),
                  textTransform: "uppercase",
                }}
              >
                A.N : {a.holder}
              </p>
            </div>
          ))}
        </Anim>
      )}

      {g.physical && (
        <Anim kind="grow" style={{ marginTop: u(48) }}>
          <div style={{ ...msgBox, borderRadius: u(24), textAlign: "center" }}>
            <p style={txt(F.alata, 14, 1.2, { color: ink })}>Kirim Kado</p>
            {g.physical.recipient && (
              <p style={{ ...txt(F.type, 11.5, 17), marginTop: u(10) }}>{g.physical.recipient}</p>
            )}
            {g.physical.phone && <p style={txt(F.type, 11.5, 17)}>{g.physical.phone}</p>}
            <p style={{ ...txt(F.type, 11.5, 17), marginTop: u(6), whiteSpace: "pre-line" }}>
              {g.physical.address}
            </p>
            <button
              type="button"
              onClick={() => copy(g.physical!.address, "Berhasil disalin")}
              style={{
                marginTop: u(14),
                padding: `${u(6)} ${u(16)}`,
                border: "1px solid var(--inv-red)",
                borderRadius: 999,
                ...txt(F.sans, 10, 1, { color: "var(--inv-red)" }),
                pointerEvents: "auto",
                cursor: "pointer",
              }}
            >
              Salin alamat
            </button>
          </div>
        </Anim>
      )}
    </Section>
  );
}
