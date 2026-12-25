import { ImageResponse } from "next/og";
import { courses } from "@/content";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const wires = ["#3b7de0", "#e0b21a", "#7a8aa5", "#c2417a", "#2e9b57", "#4a5a75", "#e8731a"];

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#14233b", color: "#ffffff", padding: 72 }}>
        <div style={{ display: "flex", gap: 10 }}>
          {wires.map((c) => (
            <div key={c} style={{ width: 140, height: 16, background: c, borderRadius: 8 }} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -2 }}>{SITE.name}</div>
          <div style={{ fontSize: 46, color: "#9fb8d8", marginTop: 8 }}>{SITE.tagline}</div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 30, color: "#cfdcec" }}>
          <span>7 languages</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>{`${courses.reduce((n, c) => n + c.lessons.length, 0)} lessons`}</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>Pocket Labs in PocketCode</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>free</span>
        </div>
      </div>
    ),
    size,
  );
}
