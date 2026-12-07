import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function resolveApiOrigin(): string {
  const raw =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000";
  return raw.replace(/\/+$/, "");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("/") || seg.includes("\\")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }
  }

  const targetUrl = `${resolveApiOrigin()}/uploads/${segments.map(encodeURIComponent).join("/")}`;
  try {
    const upstream = await fetch(targetUrl, { cache: "no-store" });
    if (!upstream.ok) {
      return new NextResponse(null, { status: upstream.status });
    }
    const buffer = await upstream.arrayBuffer();
    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Upstream upload unavailable" }, { status: 502 });
  }
}
