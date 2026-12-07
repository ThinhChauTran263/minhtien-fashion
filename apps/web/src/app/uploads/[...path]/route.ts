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
  req: NextRequest,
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
    const forwardHeaders: Record<string, string> = {};
    const rangeHeader = req.headers.get("range");
    if (rangeHeader) {
      forwardHeaders["Range"] = rangeHeader;
    }

    const upstream = await fetch(targetUrl, {
      cache: "no-store",
      headers: forwardHeaders,
    });
    if (!upstream.ok && upstream.status !== 206) {
      return new NextResponse(null, { status: upstream.status });
    }
    const buffer = await upstream.arrayBuffer();
    const resHeaders = new Headers({
      "Content-Type": upstream.headers.get("content-type") || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    });
    for (const h of ["content-length", "content-range", "accept-ranges"]) {
      const val = upstream.headers.get(h);
      if (val) resHeaders.set(h, val);
    }

    return new NextResponse(buffer, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch {
    return NextResponse.json({ error: "Upstream upload unavailable" }, { status: 502 });
  }
}
