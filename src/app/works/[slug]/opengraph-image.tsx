import { ImageResponse } from "next/og";
import { getWorkEntryBySlug } from "@/lib/mdx-works";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getWorkEntryBySlug(slug);
  const project = entry?.frontmatter;

  return new ImageResponse(
    <div
      style={{
        background: "#0a0a0a",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px",
        color: "#ffffff",
        borderTop: "6px solid #ff1e38",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          fontSize: 24,
          color: "#ff1e38",
          fontWeight: 700,
        }}
      >
        <span>Zildjian Garcia</span>
        <span style={{ color: "#8a8f98" }}>·</span>
        <span style={{ color: "#dadbdf" }}>
          Product Engineer &amp; UI/UX Designer
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <h1 style={{ fontSize: 66, fontWeight: 700, margin: 0, lineHeight: 1.02 }}>
          {project?.title || "Case study"}
        </h1>
        <p style={{ color: "#dadbdf", fontSize: 28, margin: 0, maxWidth: "900px" }}>
          {project?.summary || "Product engineering and UI/UX design case study."}
        </p>
      </div>

      <div style={{ fontSize: 22, color: "#8a8f98" }}>zildjiangarcia.dev</div>
    </div>,
    { ...size },
  );
}
