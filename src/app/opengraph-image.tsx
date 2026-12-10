import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SERVICES = [
  "Fast Track Bandara",
  "Meet & Greet",
  "e-VOA Indonesia",
  "Private Transport",
];

/** The default Open Graph / Twitter share card. */
export default function OpengraphImage() {
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "linear-gradient(135deg, #0b1b2b 0%, #123a5c 55%, #1d6fb8 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              height: 22,
              width: 22,
              borderRadius: 9999,
              background: "#f5b301",
            }}
          />
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
            {SITE_NAME}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 74,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-2px",
              maxWidth: 980,
            }}
          >
            Fast Track Bandara Bali & Visa on Arrival
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 26,
              fontSize: 30,
              fontWeight: 500,
              color: "rgba(255,255,255,0.82)",
            }}
          >
            {SITE_TAGLINE}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", gap: 14 }}>
            {SERVICES.map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "12px 22px",
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  fontSize: 24,
                  fontWeight: 600,
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 600,
              color: "rgba(255,255,255,0.72)",
            }}
          >
            {host}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
