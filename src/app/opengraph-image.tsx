import { ImageResponse } from "next/og";

export const alt = "Uber Tradies — local and international marketplace for trades, labour, training and professional services";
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
          background: "#12211c",
          color: "#f4efe6",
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
              background: "#e4570e",
              color: "#12211c",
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
            Local trades, labour, training and professional work in every city and region, plus international and cross-border jobs worldwide.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "26px" }}>
          <div>ubertradies.site</div>
          <div>Local and international live trading</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
