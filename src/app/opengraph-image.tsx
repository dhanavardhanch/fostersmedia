import { ImageResponse } from "next/og";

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
          backgroundColor: "#0D0D0C",
          color: "#F4F3EF",
          padding: "72px 80px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #1D1D1B",
            paddingBottom: "28px",
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em" }}>fosters media</span>
          <span
            style={{
              fontSize: 16,
              letterSpacing: "0.2em",
              color: "#A99D91",
              textTransform: "uppercase",
              fontFamily: "sans-serif",
            }}
          >
            INDIA CREATOR CAMPAIGN HOUSE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.035em" }}>
            We put your product in the hands of people their audience already trusts.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1D1D1B",
            paddingTop: "24px",
            fontFamily: "sans-serif",
            fontSize: 18,
            color: "#A99D91",
          }}
        >
          <span>Verified Visits · Proof Audits · Clean INR Settlement</span>
          <span style={{ color: "#66655F" }}>MUMBAI · BENGALURU</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
