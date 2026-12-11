import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

// The preview shown when the link is shared. It is drawn at build time, so
// there is no image file to keep in sync with the brand colors.
export const alt = `${SITE_NAME}: book an appointment online`;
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
          justifyContent: "center",
          padding: "0 96px",
          background: "#40574d",
          color: "#f8f1e4",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32">
          <rect x="8" y="9" width="16" height="15" rx="2.5" fill="none" stroke="#edd9c5" strokeWidth="2" />
          <path d="M8 14h16M12 7v4M20 7v4" stroke="#edd9c5" strokeWidth="2" strokeLinecap="round" />
          <path d="m13 18.5 2 2 4-4" fill="none" stroke="#edd9c5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ marginTop: 40, fontSize: 112, fontWeight: 700 }}>
          {SITE_NAME}
        </div>
        <div style={{ marginTop: 16, fontSize: 44, color: "#edd9c5" }}>
          Book your appointment online
        </div>
      </div>
    ),
    size,
  );
}
