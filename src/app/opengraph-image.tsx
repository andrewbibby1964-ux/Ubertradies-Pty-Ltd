import { ImageResponse } from "next/og";

export const alt = "Uber Tradies — lawful work marketplace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1b5e45",
          color: "#f7f3ea",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
          }}
        >
          <div
            style={{
              width: "96px",
              height: "96px",
              borderRadius: "24px",
              background: "#f7f3ea",
              color: "#1b5e45",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "42px",
              fontWeight: 700,
            }}
          >
            UT
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "28px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              UBERTRADIES PTY LTD
            </div>
            <div style={{ fontSize: "22px", opacity: 0.86 }}>ABN 72 702 459 256</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "76px", lineHeight: 1.05, fontWeight: 700 }}>Uber Tradies</div>
          <div style={{ fontSize: "34px", lineHeight: 1.3, maxWidth: "920px" }}>
            Lawful skills, trades, professions, and businesses. Live job requests, quotes, and bookings worldwide.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "26px" }}>
          <div>ubertradies.site</div>
          <div>Australia & New Zealand</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
