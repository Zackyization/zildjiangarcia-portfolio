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
        background:
          "radial-gradient(circle at 80% 20%, rgba(255, 30, 56, 0.28), #050507 60%)",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px",
        color: "#f5f5f7",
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
        <span>ZILDJIAN GARCIA</span>
        <span style={{ color: "#71757f" }}>|</span>
        <span style={{ color: "#b8bbc2" }}>
          Product Engineer &amp; UI/UX Designer
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <h1 style={{ fontSize: 66, fontWeight: 700, margin: 0, lineHeight: 1.05 }}>
          {project?.title || "Case Study"}
        </h1>
        <p style={{ color: "#b8bbc2", fontSize: 28, margin: 0, maxWidth: "900px" }}>
          {project?.summary || "Product engineering and UI/UX design case study."}
        </p>
      </div>

      <div style={{ fontSize: 22, color: "#71757f" }}>zildjiangarcia.dev</div>
    </div>,
    { ...size },
  );
}
