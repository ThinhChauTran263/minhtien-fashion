import { Router } from "express";
import multer from "multer";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { uploadService } from "../services/upload.service";
import { uploadController } from "../controllers/upload.controller";
import { authMiddleware, adminMiddleware, AuthRequest } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/error.middleware";
import { logger } from "../config/logger";

const router = Router();

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const AUDIO_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "audio");

type AllowedAudioExt = "mp3" | "ogg" | "m4a" | "wav";

function detectAudioExt(file: Express.Multer.File): AllowedAudioExt | null {
  const nameExt = path.extname(file.originalname || "").toLowerCase().replace(".", "");
  const mime = (file.mimetype || "").toLowerCase();
  if (nameExt === "mp3" || mime === "audio/mpeg" || mime === "audio/mp3") return "mp3";
  if (nameExt === "ogg" || nameExt === "oga" || mime === "audio/ogg" || mime === "application/ogg") return "ogg";
  if (nameExt === "m4a" || mime === "audio/mp4" || mime === "audio/x-m4a" || mime === "audio/aac") return "m4a";
  if (nameExt === "wav" || mime === "audio/wav" || mime === "audio/x-wav" || mime === "audio/wave") return "wav";
  return null;
}

function hasValidAudioMagicBytes(bytes: Buffer, ext: AllowedAudioExt): boolean {
  if (bytes.length < 16) return false;
  if (ext === "mp3") {
    if (bytes.subarray(0, 3).toString("ascii") === "ID3") return true;
    return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  }
  if (ext === "ogg") {
    return bytes.subarray(0, 4).toString("ascii") === "OggS";
  }
  if (ext === "wav") {
    return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WAVE";
  }
  if (ext === "m4a") {
    return bytes.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max for studio MP3/OGG/M4A/WAV
  fileFilter: (_req, file, cb) => {
    if (!detectAudioExt(file)) {
      return cb(new AppError("Chỉ chấp nhận file nhạc MP3, OGG, M4A hoặc WAV", 400));
    }
    cb(null, true);
  },
});

function hasValidMagicBytes(file: Express.Multer.File): boolean {
  const bytes = file.buffer;
  if (file.mimetype === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.mimetype === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === "image/webp") return bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

function assertValidImage(file: Express.Multer.File) {
  if (!allowedImageTypes.has(file.mimetype)) throw new AppError("Chá»‰ cháº¥p nháº­n áº£nh JPEG, PNG hoáº·c WebP", 400);
  if (!hasValidMagicBytes(file)) throw new AppError("Ná»™i dung file áº£nh khÃ´ng há»£p lá»‡", 400);
}

function validateUploadedImage(req: any, _res: any, next: any) {
  try {
    if (req.file) assertValidImage(req.file);
    next();
  } catch (err) {
    next(err);
  }
}
const publicUpload = multer({
  storage: multer.memoryStorage(),
  // M8-economic-DoS: public upload hạ từ 15MB → 5MB (bất kỳ account login nào
  // cũng upload được; resize WebP 1200px không bao giờ cần hơn 5MB input).
  // Admin giữ 5MB (upload const bên dưới) — ảnh sản phẩm/avatar/review đủ dùng.
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      return cb(new AppError("Chá»‰ cháº¥p nháº­n áº£nh JPEG, PNG hoáº·c WebP", 400));
    }
    cb(null, true);
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      return cb(new AppError("Chá»‰ cháº¥p nháº­n áº£nh JPEG, PNG hoáº·c WebP", 400));
    }
    cb(null, true);
  },
});

// ============ PUBLIC ENDPOINT (auth required, no admin) ============
// POST /api/upload â€” upload 1 áº£nh, tráº£ secure_url
router.post("/", authMiddleware, publicUpload.single("file"), validateUploadedImage, uploadController.uploadSingle);

// ============ ADMIN ENDPOINTS ============
router.use(authMiddleware, adminMiddleware);

// POST /api/upload/image - upload 1 áº£nh (admin)
router.post("/image", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError("Thiáº¿u file áº£nh", 400);
    assertValidImage(req.file);
    const result = await uploadService.uploadFile(req.file);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/upload/images - upload nhiá»u áº£nh (max 10, admin)
router.post("/images", upload.array("files", 10), async (req, res, next) => {
  try {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files?.length) throw new AppError("Thiáº¿u file áº£nh", 400);
    files.forEach(assertValidImage);
    const results = await Promise.all(files.map((f) => uploadService.uploadFile(f)));
    res.json({
      success: true,
      data: { urls: results.map((r) => r.url), keys: results.map((r) => r.key) },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/upload/presigned - khÃ´ng há»— trá»£ vá»›i Cloudinary
router.post("/presigned", async (_req, res, next) => {
  try {
    throw new AppError("Presigned upload khÃ´ng há»— trá»£ vá»›i Cloudinary", 503);
  } catch (err) {
    next(err);
  }
});

// POST /api/upload/audio - upload 1 file nhạc nền lễ hội (admin, lưu local persistent volume)
router.post("/audio", audioUpload.single("file"), async (req: AuthRequest, res, next) => {
  try {
    if (!req.file) throw new AppError("Thiếu file nhạc", 400);
    const ext = detectAudioExt(req.file);
    if (!ext || !hasValidAudioMagicBytes(req.file.buffer, ext)) {
      throw new AppError("Nội dung file nhạc không hợp lệ (hỗ trợ MP3, OGG, M4A, WAV)", 400);
    }
    const rawTheme = String(req.body?.themeKey || "custom").toLowerCase().replace(/[^a-z0-9-]/g, "");
    const themePrefix = (rawTheme || "custom").slice(0, 24);
    const filename = `${themePrefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

    await fs.mkdir(AUDIO_UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(AUDIO_UPLOAD_DIR, filename), req.file.buffer);

    logger.info("[Upload audio]", { adminId: req.user?.id, filename, size: req.file.size });
    res.json({
      success: true,
      data: {
        url: `/uploads/audio/${filename}`,
        filename,
        size: req.file.size,
        originalName: req.file.originalname,
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/upload/audio/:filename - xoá file nhạc đã tải lên (admin)
router.delete("/audio/:filename", async (req: AuthRequest, res, next) => {
  try {
    const filename = String(req.params.filename || "");
    if (!/^[a-z0-9-]+-\d+-[a-f0-9]{8}\.(mp3|ogg|m4a|wav)$/.test(filename)) {
      throw new AppError("Tên file nhạc không hợp lệ", 400);
    }
    const target = path.join(AUDIO_UPLOAD_DIR, filename);
    await fs.unlink(target).catch((e: any) => {
      if (e?.code !== "ENOENT") throw e;
    });
    logger.info("[Upload audio delete]", { adminId: req.user?.id, filename });
    res.json({ success: true, message: "Đã xoá file nhạc" });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/upload/:key - xoá file trên Cloudinary
router.delete("/:key(*)", async (req: AuthRequest, res, next) => {
  try {
    const key = req.params.key as string;
    if (!/^mtf\/(products|avatars|reviews)\/[A-Za-z0-9_-]+$/.test(key)) {
      throw new AppError("Key file không hợp lệ", 400);
    }
    logger.info("[Upload delete]", { adminId: req.user?.id, key });
    await uploadService.deleteFile(key);
    res.json({ success: true, message: "Đã xoá file" });
  } catch (err) {
    next(err);
  }
});

export { router as uploadRoutes };

