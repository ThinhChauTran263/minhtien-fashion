import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const BUNDLED_AUDIO_RE = /^\/media\/audio\/([a-z0-9-]+\.(?:mp3|ogg))$/;
const UPLOADED_AUDIO_RE = /^\/uploads\/audio\/([a-z0-9-]+-\d+-[a-f0-9]{8}\.(?:mp3|ogg|m4a|wav))$/;

function resolveApiOrigin(): string {
  const raw =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000";
  return raw.replace(/\/+$/, "");
}

/**
 * IDM-proof opaque audio byte streamer.
 *
 * Serves local bundled & admin-uploaded tracks over a URL with NO `.mp3`/`.ogg` extension
 * and `Content-Type: application/octet-stream`, consumed exclusively via `fetch()` +
 * Web Audio API `AudioContext.decodeAudioData()`. This completely prevents Windows download
 * managers (IDM, Cốc Cốc, FDM, etc.) from hijacking background music into a download dialog.
 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t");
  if (!token || token.length > 256 || !/^[A-Za-z0-9_-]+$/.test(token)) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  let decodedPath = "";
  try {
    decodedPath = Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return NextResponse.json({ error: "Invalid encoding" }, { status: 400 });
  }

  // 1. Bundled public/media/audio/<file>
  const bundledMatch = decodedPath.match(BUNDLED_AUDIO_RE);
  if (bundledMatch) {
    const filename = bundledMatch[1];
    const absPath = path.join(process.cwd(), "public", "media", "audio", filename);
    try {
      const data = await fs.readFile(absPath);
      return new NextResponse(new Uint8Array(data), {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": String(data.byteLength),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return new NextResponse(null, { status: 404 });
    }
  }

  // 2. Admin-uploaded /uploads/audio/<file> proxied cleanly from internal API volume
  const uploadedMatch = decodedPath.match(UPLOADED_AUDIO_RE);
  if (uploadedMatch) {
    const filename = uploadedMatch[1];
    const targetUrl = `${resolveApiOrigin()}/uploads/audio/${encodeURIComponent(filename)}`;
    try {
      const upstream = await fetch(targetUrl, { cache: "no-store" });
      if (!upstream.ok) {
        return new NextResponse(null, { status: upstream.status });
      }
      const ab = await upstream.arrayBuffer();
      return new NextResponse(ab, {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": String(ab.byteLength),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return NextResponse.json({ error: "Upstream unavailable" }, { status: 502 });
    }
  }

  return NextResponse.json({ error: "Not allowed" }, { status: 400 });
}
