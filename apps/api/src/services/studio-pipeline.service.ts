import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import axios from "axios";
import sharp from "sharp";
import { AppError } from "../middlewares/error.middleware";
import { logger } from "../config/logger";

export interface StudioModelPose {
  id: string;
  nameVi: string;
  nameEn: string;
  previewUrl: string;
  category: "tops" | "bottoms" | "one-pieces";
}

export const STUDIO_BASE_MODELS: StudioModelPose[] = [
  {
    id: "maison-walk-01",
    nameVi: "Mẫu Sàn Diễn 01 · Dáng bước chính diện (Polo / Áo sơ mi)",
    nameEn: "Runway Model 01 · Front Stride (Polo / Shirt)",
    previewUrl: "/media/runway/look-01.webp",
    category: "tops",
  },
  {
    id: "maison-walk-02",
    nameVi: "Mẫu Sàn Diễn 02 · Dáng công sở thanh lịch (Sơ mi Oxford)",
    nameEn: "Runway Model 02 · Tailored Stride (Oxford Shirt)",
    previewUrl: "/media/runway/look-02.webp",
    category: "tops",
  },
  {
    id: "maison-walk-03",
    nameVi: "Mẫu Sàn Diễn 03 · Dáng tự nhiên mùa hè (Sơ mi Linen)",
    nameEn: "Runway Model 03 · Relaxed Summer Stride (Linen)",
    previewUrl: "/media/runway/look-03.webp",
    category: "tops",
  },
  {
    id: "maison-walk-04",
    nameVi: "Mẫu Sàn Diễn 04 · Phối lớp Áo Khoác (Bomber / Jacket)",
    nameEn: "Runway Model 04 · Outerwear Layering (Bomber)",
    previewUrl: "/media/runway/look-04.webp",
    category: "tops",
  },
  {
    id: "maison-walk-05",
    nameVi: "Mẫu Sàn Diễn 05 · Phom rộng đương đại (Sweatshirt / Nỉ)",
    nameEn: "Runway Model 05 · Contemporary Relaxed (Sweatshirt)",
    previewUrl: "/media/runway/look-05.webp",
    category: "tops",
  },
  {
    id: "maison-walk-06",
    nameVi: "Mẫu Sàn Diễn 06 · Layering Hoodie & Polo",
    nameEn: "Runway Model 06 · Hoodie & Polo Layering",
    previewUrl: "/media/runway/look-06.webp",
    category: "tops",
  },
];

const STUDIO_DIR = path.join(process.cwd(), "public", "uploads", "studio");

async function ensureStudioDir() {
  await fs.mkdir(STUDIO_DIR, { recursive: true });
}

/**
 * Loads an image buffer safely from local `/uploads/...`, web container `/media/...`,
 * or an approved public HTTPS URL (Cloudinary / S3 / CDN).
 */
async function loadImageBuffer(imageUrl: string): Promise<Buffer> {
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    throw new AppError("Thiếu đường dẫn hình ảnh nguồn", 400);
  }

  // 1. Local API upload path `/uploads/...`
  if (trimmed.startsWith("/uploads/")) {
    const cleanRel = path.normalize(trimmed.replace(/^\/+/, ""));
    if (cleanRel.includes("..")) {
      throw new AppError("Đường dẫn ảnh không hợp lệ", 400);
    }
    const fullPath = path.join(process.cwd(), "public", cleanRel);
    try {
      return await fs.readFile(fullPath);
    } catch {
      throw new AppError("Không tìm thấy tệp ảnh đã tải lên", 404);
    }
  }

  // 2. Storefront static `/media/...` asset (check monorepo path or internal web URL)
  if (trimmed.startsWith("/media/")) {
    const cleanRel = path.normalize(trimmed.replace(/^\/+/, ""));
    if (cleanRel.includes("..")) {
      throw new AppError("Đường dẫn ảnh không hợp lệ", 400);
    }
    const localCandidates = [
      path.resolve(process.cwd(), "../web/public", cleanRel),
      path.resolve(process.cwd(), "apps/web/public", cleanRel),
    ];
    for (const candidate of localCandidates) {
      try {
        return await fs.readFile(candidate);
      } catch {
        // try next
      }
    }
    const webOrigin = process.env.INTERNAL_WEB_URL || "http://web:3000";
    try {
      const resp = await axios.get<ArrayBuffer>(`${webOrigin}${trimmed}`, {
        responseType: "arraybuffer",
        timeout: 10000,
      });
      return Buffer.from(resp.data);
    } catch {
      throw new AppError("Không tải được ảnh nguồn từ media server", 404);
    }
  }

  // 3. Public HTTPS URL (SSRF-safe: reject loopback/private hosts)
  if (trimmed.startsWith("https://")) {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      host === "::1"
    ) {
      throw new AppError("Không cho phép tải ảnh từ địa chỉ nội bộ", 400);
    }
    const resp = await axios.get<ArrayBuffer>(trimmed, {
      responseType: "arraybuffer",
      timeout: 15000,
      maxContentLength: 10 * 1024 * 1024,
    });
    return Buffer.from(resp.data);
  }

  throw new AppError("Định dạng URL ảnh nguồn chưa hỗ trợ (cần /uploads/..., /media/... hoặc https://...)", 400);
}

/**
 * Corner-sampled BFS flood-fill chroma/luminance studio background removal using Sharp.
 * Preserves interior light fabrics cleanly because removal only propagates from outer edges.
 */
async function removeStudioBackdropToWebp(
  inputBuffer: Buffer,
  targetWidth = 800,
  targetHeight = 1040,
  tolerance = 36
): Promise<Buffer> {
  const { data, info } = await sharp(inputBuffer)
    .ensureAlpha()
    .resize(targetWidth, targetHeight, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const buf = Buffer.from(data);

  // Sample average color across 4 corners
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let transparentCorners = 0;
  for (const offset of corners) {
    if (buf[offset + 3] < 20) transparentCorners++;
    bgR += buf[offset];
    bgG += buf[offset + 1];
    bgB += buf[offset + 2];
  }

  // If image is ALREADY transparent PNG/WebP, just normalize canvas cleanly
  if (transparentCorners >= 3) {
    return sharp(inputBuffer)
      .ensureAlpha()
      .trim({ threshold: 10 })
      .resize(Math.round(targetWidth * 0.88), Math.round(targetHeight * 0.9), {
        fit: "inside",
      })
      .extend({
        top: Math.round(targetHeight * 0.05),
        bottom: Math.round(targetHeight * 0.05),
        left: Math.round(targetWidth * 0.06),
        right: Math.round(targetWidth * 0.06),
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .resize(targetWidth, targetHeight, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 90, alphaQuality: 92 })
      .toBuffer();
  }

  bgR = Math.round(bgR / 4);
  bgG = Math.round(bgG / 4);
  bgB = Math.round(bgB / 4);

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number, tol: number) => {
    const o = idx * 4;
    const dr = buf[o] - bgR;
    const dg = buf[o + 1] - bgG;
    const db = buf[o + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db) <= tol;
  };

  // Seed flood-fill from entire perimeter
  for (let x = 0; x < w; x++) {
    const top = x;
    const bot = (h - 1) * w + x;
    if (isBg(top, tolerance)) {
      visited[top] = 1;
      queue[tail++] = top;
    }
    if (isBg(bot, tolerance)) {
      visited[bot] = 1;
      queue[tail++] = bot;
    }
  }
  for (let y = 1; y < h - 1; y++) {
    const left = y * w;
    const right = y * w + (w - 1);
    if (isBg(left, tolerance)) {
      visited[left] = 1;
      queue[tail++] = left;
    }
    if (isBg(right, tolerance)) {
      visited[right] = 1;
      queue[tail++] = right;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    buf[cur * 4 + 3] = 0;
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1,
    ];
    for (const n of neighbors) {
      if (n >= 0 && !visited[n] && isBg(n, tolerance)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Soft 1px edge anti-alias feathering where foreground meets transparent background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - w] ||
        visited[idx + w]
      ) {
        if (isBg(idx, tolerance * 1.45)) {
          buf[idx * 4 + 3] = Math.round(buf[idx * 4 + 3] * 0.45);
        }
      }
    }
  }

  const keyed = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer();

  return sharp(keyed)
    .trim({ threshold: 12 })
    .resize(Math.round(targetWidth * 0.86), Math.round(targetHeight * 0.88), {
      fit: "inside",
    })
    .resize(targetWidth, targetHeight, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality: 90, alphaQuality: 92 })
    .toBuffer();
}

export const studioPipelineService = {
  getStudioStatus() {
    const hasFal = Boolean(process.env.FAL_KEY?.trim());
    const hasReplicate = Boolean(process.env.REPLICATE_API_TOKEN?.trim());
    const activeAiProvider = hasFal
      ? "fal-fashn-v1.5"
      : hasReplicate
        ? "replicate-idm-vton"
        : null;

    return {
      cutoutEngine: "sharp-studio-keying-v1",
      aiTryOnEnabled: Boolean(activeAiProvider),
      activeAiProvider,
      baseModels: STUDIO_BASE_MODELS,
      setupGuide: activeAiProvider
        ? `AI Virtual Try-On đã sẵn sàng (${activeAiProvider}).`
        : "Tách nền Studio Sharp đang hoạt động sẵn. Thêm FAL_KEY (fal.ai FASHN v1.5) hoặc REPLICATE_API_TOKEN (IDM-VTON) vào .env.production để bật AI khoác áo siêu thực tự động lên người mẫu.",
    };
  },

  async generateStudioCutout(imageUrl: string) {
    await ensureStudioDir();
    const rawBuf = await loadImageBuffer(imageUrl);
    const webpBuf = await removeStudioBackdropToWebp(rawBuf, 800, 1040, 38);
    const filename = `cutout-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
    await fs.writeFile(path.join(STUDIO_DIR, filename), webpBuf);

    return {
      url: `/uploads/studio/${filename}`,
      width: 800,
      height: 1040,
      engine: "sharp-studio-keying-v1",
    };
  },

  async generateVirtualTryOn(params: {
    garmentImageUrl: string;
    modelPoseId: string;
    category?: "tops" | "bottoms" | "one-pieces";
  }) {
    await ensureStudioDir();
    const pose =
      STUDIO_BASE_MODELS.find((m) => m.id === params.modelPoseId) ?? STUDIO_BASE_MODELS[0];
    const falKey = process.env.FAL_KEY?.trim();
    const replicateToken = process.env.REPLICATE_API_TOKEN?.trim();

    // 1. REAL PRODUCTION AI VIRTUAL TRY-ON via fal.ai FASHN v1.5
    if (falKey) {
      try {
        const publicSite = process.env.PUBLIC_SITE_URL || "http://localhost:3000";
        const modelAbsUrl = pose.previewUrl.startsWith("http")
          ? pose.previewUrl
          : `${publicSite}${pose.previewUrl}`;
        const garmentAbsUrl = params.garmentImageUrl.startsWith("http")
          ? params.garmentImageUrl
          : `${publicSite}${params.garmentImageUrl}`;

        const resp = await axios.post(
          "https://fal.run/fal-ai/fashn/tryon/v1.5",
          {
            model_image: modelAbsUrl,
            garment_image: garmentAbsUrl,
            category: params.category || pose.category,
            mode: "quality",
            garment_photo_type: "flat-lay",
            output_format: "png",
          },
          {
            headers: {
              Authorization: `Key ${falKey}`,
              "Content-Type": "application/json",
            },
            timeout: 120000,
          }
        );

        const outUrl: string | undefined =
          resp.data?.images?.[0]?.url || resp.data?.image?.url;
        if (!outUrl) {
          throw new Error("fal.ai không trả về URL ảnh kết quả");
        }

        const imgResp = await axios.get<ArrayBuffer>(outUrl, {
          responseType: "arraybuffer",
          timeout: 30000,
        });
        const transparentBuf = await removeStudioBackdropToWebp(
          Buffer.from(imgResp.data),
          840,
          1260,
          34
        );
        const filename = `vton-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
        await fs.writeFile(path.join(STUDIO_DIR, filename), transparentBuf);

        return {
          url: `/uploads/studio/${filename}`,
          provider: "fal-fashn-v1.5",
          requiresAiKey: false,
          poseId: pose.id,
          message: "AI FASHN v1.5 đã khoác sản phẩm lên người mẫu và tách nền trong suốt thành công.",
        };
      } catch (err: any) {
        logger.error("[Studio Try-On] fal.ai failed:", err?.message || err);
        throw new AppError(
          `AI Virtual Try-On (fal.ai) lỗi: ${err?.response?.data?.detail || err?.message || "Vui lòng kiểm tra FAL_KEY"}`,
          502
        );
      }
    }

    // 2. REAL PRODUCTION AI VIRTUAL TRY-ON via Replicate IDM-VTON
    if (replicateToken) {
      try {
        const publicSite = process.env.PUBLIC_SITE_URL || "http://localhost:3000";
        const modelAbsUrl = pose.previewUrl.startsWith("http")
          ? pose.previewUrl
          : `${publicSite}${pose.previewUrl}`;
        const garmentAbsUrl = params.garmentImageUrl.startsWith("http")
          ? params.garmentImageUrl
          : `${publicSite}${params.garmentImageUrl}`;

        const pred = await axios.post(
          "https://api.replicate.com/v1/predictions",
          {
            version: "c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
            input: {
              human_img: modelAbsUrl,
              garm_img: garmentAbsUrl,
              garment_des: "luxury minimalist tailored menswear garment",
              category: params.category === "bottoms" ? "lower_body" : "upper_body",
            },
          },
          {
            headers: {
              Authorization: `Bearer ${replicateToken}`,
              "Content-Type": "application/json",
              Prefer: "wait=60",
            },
            timeout: 70000,
          }
        );

        const outUrl: string | undefined = Array.isArray(pred.data?.output)
          ? pred.data.output[0]
          : pred.data?.output;
        if (!outUrl) {
          throw new Error("Replicate IDM-VTON chưa hoàn tất trong 60s");
        }

        const imgResp = await axios.get<ArrayBuffer>(outUrl, {
          responseType: "arraybuffer",
          timeout: 30000,
        });
        const transparentBuf = await removeStudioBackdropToWebp(
          Buffer.from(imgResp.data),
          840,
          1260,
          34
        );
        const filename = `vton-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
        await fs.writeFile(path.join(STUDIO_DIR, filename), transparentBuf);

        return {
          url: `/uploads/studio/${filename}`,
          provider: "replicate-idm-vton",
          requiresAiKey: false,
          poseId: pose.id,
          message: "AI Replicate IDM-VTON đã khoác sản phẩm lên người mẫu thành công.",
        };
      } catch (err: any) {
        logger.error("[Studio Try-On] Replicate failed:", err?.message || err);
        throw new AppError(
          `AI Virtual Try-On (Replicate) lỗi: ${err?.message || "Kiểm tra REPLICATE_API_TOKEN"}`,
          502
        );
      }
    }

    // 3. LOCAL STUDIO FALLBACK (Zero external paid API key configured yet):
    // Produces a crisp transparent cutout of the garment OR preserves the chosen model pose cleanly
    // while transparently informing Admin how to plug in FAL_KEY / REPLICATE_API_TOKEN for live AI VTON.
    const garmentBuf = await loadImageBuffer(params.garmentImageUrl);
    const cutoutBuf = await removeStudioBackdropToWebp(garmentBuf, 840, 1260, 38);
    const filename = `studio-preview-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
    await fs.writeFile(path.join(STUDIO_DIR, filename), cutoutBuf);

    return {
      url: pose.previewUrl,
      garmentCutoutUrl: `/uploads/studio/${filename}`,
      provider: "local-studio-fallback",
      requiresAiKey: true,
      poseId: pose.id,
      message:
        "Đã tách nền áo tự động bằng Sharp Studio và gắn dáng mẫu chuẩn. Để AI tự động khoác áo siêu thực lên người mẫu, chỉ cần thêm FAL_KEY (fal.ai FASHN v1.5) hoặc REPLICATE_API_TOKEN vào .env.production.",
    };
  },
};
