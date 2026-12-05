/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain img, not next/image */
import { HOST, INK, MONO, PAPER, SERIF, SYNE, VERMILION, VOID, renderBanner } from "./shared";
import { knotDataUri } from "./knot";

export const TICKET_ALT = "An admission ticket to the portfolio of Tanmay Mirgal, full-stack and AI engineer";
export const TICKET_SIZE = { width: 1200, height: 600 };

const FACTS = [
  ["9 months", "interning at Tata Advanced Systems"],
  ["Winner", "TATA Industrial Hackathon 2026"],
  ["Published", "research in JAAFR journal, 2025"],
];

/** Twitter / X: an exhibition admission ticket, with a tear-off stub. */
export async function renderTicket() {
  const knot = knotDataUri({ size: 250, room: VERMILION, orbit: INK });
  const notch = (top: number) => (
    <div style={{ display: "flex", position: "absolute", left: 800, top, width: 52, height: 52, borderRadius: 26, background: VOID }} />
  );

  return renderBanner(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: VOID }}>
      <div style={{ display: "flex", position: "absolute", left: 50, top: 55, width: 1100, height: 490 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 776, height: 490, padding: "40px 48px 38px", background: PAPER, color: INK, borderRadius: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 19 }}>
            <div style={{ display: "flex" }}>Admit one</div>
            <div style={{ display: "flex" }}>Full-stack and AI engineer</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: SYNE, fontWeight: 800, fontSize: 74, lineHeight: 1, letterSpacing: -3 }}>TANMAY</div>
            <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 164, lineHeight: 0.9, letterSpacing: -5, marginLeft: 70 }}>
              Mirgal
            </div>
          </div>

          <div style={{ display: "flex", borderTop: `2px solid ${INK}`, paddingTop: 20 }}>
            {FACTS.map(([lead, rest]) => (
              <div key={lead} style={{ display: "flex", flexDirection: "column", width: 227, paddingRight: 18 }}>
                <div style={{ display: "flex", fontFamily: SERIF, fontSize: 38, lineHeight: 1 }}>{lead}</div>
                <div style={{ display: "flex", fontFamily: MONO, fontSize: 14, lineHeight: 1.4, marginTop: 8 }}>{rest}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", width: 324, height: 490, padding: "38px 24px", background: VERMILION, color: INK, borderRadius: 18 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 46, lineHeight: 1 }}>The exhibition</div>
          <img src={knot} width={250} height={250} alt="" />
          <div style={{ display: "flex", fontFamily: MONO, fontSize: 21 }}>{HOST}</div>
        </div>
      </div>

      {/* Perforation */}
      {notch(29)}
      {notch(519)}
      <div style={{ display: "flex", position: "absolute", left: 825, top: 94, height: 412, borderLeft: `3px dashed ${VOID}` }} />
    </div>,
    TICKET_SIZE
  );
}
