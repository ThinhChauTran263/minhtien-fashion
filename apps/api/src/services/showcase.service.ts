import { prisma } from "../config/database";
import { AppError } from "../middlewares/error.middleware";

export const CAMPAIGN_MODE_KEY = "campaign_mode";
export const CAMPAIGN_OVERRIDE_KEY = "campaign_override_slug";
export const CAMPAIGN_AUDIO_PLAYLISTS_KEY = "campaign_audio_playlists";

export interface CustomAudioTrackDTO {
  id: string;
  title: string;
  url: string;
  filename?: string;
  size?: number;
  uploadedAt?: string;
}

export interface CampaignAudioConfigDTO {
  mode: "append" | "prepend" | "replace";
  tracks: CustomAudioTrackDTO[];
}

export type CampaignAudioPlaylistsMap = Record<string, CampaignAudioConfigDTO>;

export const VALID_THEME_KEYS = [
  "classic",
  "tet",
  "valentine",
  "womens-day",
  "reunification",
  "black-friday",
  "christmas",
  "spring",
  "summer",
  "autumn",
  "winter",
] as const;

export type CampaignThemeKey = (typeof VALID_THEME_KEYS)[number];

export const VALID_AMBIENT_EFFECTS = [
  "none",
  "snow-gold",
  "petals-gold",
  "stars-gold",
  "hearts-silk",
  "shimmer-noir",
] as const;

// Vietnamese Lunar New Year (Tết Nguyên Đán) official Gregorian date windows (10 days before → 7 days after Mùng 1)
const TET_WINDOWS: Array<{ start: string; end: string }> = [
  { start: "2026-02-07", end: "2026-02-24" }, // Bính Ngọ (Mùng 1 = 17/02/2026)
  { start: "2027-01-27", end: "2027-02-13" }, // Đinh Mùi (Mùng 1 = 06/02/2027)
  { start: "2028-01-16", end: "2028-02-02" }, // Mậu Thân (Mùng 1 = 26/01/2028)
  { start: "2029-02-03", end: "2029-02-20" }, // Kỷ Dậu (Mùng 1 = 13/02/2029)
  { start: "2030-01-24", end: "2030-02-10" }, // Canh Tuất (Mùng 1 = 03/02/2030)
];

export function detectAutoCalendarThemeKey(now: Date = new Date()): CampaignThemeKey {
  const y = now.getFullYear();
  const m = now.getMonth() + 1; // 1..12
  const d = now.getDate();
  const isoDay = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  // 1. Tết Nguyên Đán (highest Vietnamese cultural priority)
  if (TET_WINDOWS.some((w) => isoDay >= w.start && isoDay <= w.end)) {
    return "tet";
  }
  // 2. Giáng Sinh & Năm Mới (Dec 10 – Jan 2)
  if ((m === 12 && d >= 10) || (m === 1 && d <= 2)) {
    return "christmas";
  }
  // 3. Đại Lễ 30/4 – 1/5 (Giải phóng miền Nam & Thống nhất đất nước: Apr 24 – May 2)
  if ((m === 4 && d >= 24) || (m === 5 && d <= 2)) {
    return "reunification";
  }
  // 4. Black Friday · Private Archive Access (Nov 20 – Nov 30)
  if (m === 11 && d >= 20 && d <= 30) {
    return "black-friday";
  }
  // 4. Valentine's Day (Feb 8 – Feb 15)
  if (m === 2 && d >= 8 && d <= 15) {
    return "valentine";
  }
  // 5. International Women's Day (Mar 4 – Mar 9)
  if (m === 3 && d >= 4 && d <= 9) {
    return "womens-day";
  }

  // 6. 4-Season Luxury Rotation (Xuân · Hạ · Thu · Đông)
  if (m >= 3 && m <= 5) return "spring";
  if (m >= 6 && m <= 8) return "summer";
  if (m >= 9 && m <= 11) return "autumn";
  return "winter";
}

const DEFAULT_RACK_DEFS = [
  {
    slug: "polo-premium-navy",
    lookCode: "N°01",
    watermark: "PIQUÉ",
    cutoutSrc: "/media/rack-polo-navy.png",
    angledCutoutSrc: "/media/rack-360/polo-navy-045.webp",
    backAngledSrc: "/media/rack-360/polo-navy-135.webp",
    fabricSpec: "220 GSM · Honeycomb Cotton Piqué",
    fabricMacro: "/media/fabric-pique.png",
    turntablePrefix: "polo-navy",
  },
  {
    slug: "polo-aircool-trang",
    lookCode: "N°02",
    watermark: "AIRCOOL",
    cutoutSrc: "/media/rack-polo-white.png",
    angledCutoutSrc: "/media/rack-360/polo-white-045.webp",
    backAngledSrc: "/media/rack-360/polo-white-135.webp",
    fabricSpec: "210 GSM · Breathable AirCool Piqué",
    fabricMacro: "/media/fabric-pique.png",
    turntablePrefix: "polo-white",
  },
  {
    slug: "so-mi-oxford-xanh",
    lookCode: "N°03",
    watermark: "OXFORD",
    cutoutSrc: "/media/rack-shirt-oxford.png",
    angledCutoutSrc: "/media/rack-360/shirt-oxford-045.webp",
    backAngledSrc: "/media/rack-360/shirt-oxford-135.webp",
    fabricSpec: "175 GSM · 100% Combed Oxford",
    fabricMacro: "/media/fabric-oxford.png",
    turntablePrefix: "shirt-oxford",
  },
  {
    slug: "so-mi-linen-be",
    lookCode: "N°04",
    watermark: "LINEN",
    cutoutSrc: "/media/rack-shirt-linen.png",
    angledCutoutSrc: "/media/rack-360/shirt-linen-045.webp",
    backAngledSrc: "/media/rack-360/shirt-linen-135.webp",
    fabricSpec: "165 GSM · Enzyme-Washed Belgian Linen",
    fabricMacro: "/media/fabric-linen.png",
    turntablePrefix: "shirt-linen",
  },
  {
    slug: "ao-thun-heavyweight-den",
    lookCode: "N°05",
    watermark: "240 GSM",
    cutoutSrc: "/media/rack-tshirt-black.png",
    angledCutoutSrc: "/media/rack-360/tshirt-black-045.webp",
    backAngledSrc: "/media/rack-360/tshirt-black-135.webp",
    fabricSpec: "240 GSM · Double-Mercerized Compact Cotton",
    fabricMacro: "/media/fabric-compact.png",
    turntablePrefix: "tshirt-black",
  },
  {
    slug: "ao-thun-graphic-saigon",
    lookCode: "N°06",
    watermark: "SAIGON",
    cutoutSrc: "/media/rack-tshirt-graphic.png",
    angledCutoutSrc: "/media/rack-360/tshirt-graphic-045.webp",
    backAngledSrc: "/media/rack-360/tshirt-graphic-135.webp",
    fabricSpec: "240 GSM · Saigon Architectural Compact Cotton",
    fabricMacro: "/media/fabric-compact.png",
    turntablePrefix: "tshirt-graphic",
  },
  {
    slug: "sweatshirt-french-terry",
    lookCode: "N°07",
    watermark: "TERRY",
    cutoutSrc: "/media/rack-sweatshirt-terry.png",
    angledCutoutSrc: "/media/rack-360/sweatshirt-terry-045.webp",
    backAngledSrc: "/media/rack-360/sweatshirt-terry-135.webp",
    fabricSpec: "340 GSM · Loopback Cotton French Terry",
    fabricMacro: "/media/fabric-compact.png",
    turntablePrefix: "sweatshirt-terry",
  },
  {
    slug: "ao-khoac-bomber-olive",
    lookCode: "N°08",
    watermark: "BOMBER",
    cutoutSrc: "/media/rack-bomber-olive.png",
    angledCutoutSrc: "/media/rack-360/bomber-olive-045.webp",
    backAngledSrc: "/media/rack-360/bomber-olive-135.webp",
    fabricSpec: "310 GSM · Structured Cotton Twill",
    fabricMacro: "/media/fabric-oxford.png",
    turntablePrefix: "bomber-olive",
  },
  {
    slug: "hoodie-zip-oversize",
    lookCode: "N°09",
    watermark: "HOODIE",
    cutoutSrc: "/media/rack-hoodie-zip.png",
    angledCutoutSrc: "/media/rack-360/hoodie-zip-045.webp",
    backAngledSrc: "/media/rack-360/hoodie-zip-135.webp",
    fabricSpec: "380 GSM · Heavyweight Brushed Cotton Fleece",
    fabricMacro: "/media/fabric-compact.png",
    turntablePrefix: "hoodie-zip",
  },
];

const DEFAULT_RUNWAY_DEFS = [
  {
    lookNumber: "01",
    modelSrc: "/media/runway/look-01.webp",
    subtitleVi: "Polo Piqué & Quần Ống Rộng",
    subtitleEn: "Midnight Piqué Tailoring",
    piece1Slug: "polo-premium-navy",
    piece2Slug: "quan-wide-leg-den",
    piece1StudioBg: "linear-gradient(90deg, #e3dccc 0%, #e3dccc 24%, #d2c5b4 76%, #d2c5b4 100%)",
    piece2StudioBg: "linear-gradient(90deg, #f2f3ed 0%, #f2f3ed 24%, #e5e5e0 76%, #e5e5e0 100%)",
  },
  {
    lookNumber: "02",
    modelSrc: "/media/runway/look-02.webp",
    subtitleVi: "Sơ Mi Oxford Chải Kỹ",
    subtitleEn: "Combed Sky Oxford",
    piece1Slug: "so-mi-oxford-xanh",
    piece2Slug: "quan-wide-leg-den",
    piece1StudioBg: "linear-gradient(90deg, #d9d1c1 0%, #d9d1c1 24%, #eae4d8 76%, #eae4d8 100%)",
    piece2StudioBg: "linear-gradient(90deg, #f2f3ed 0%, #f2f3ed 24%, #e5e5e0 76%, #e5e5e0 100%)",
  },
  {
    lookNumber: "03",
    modelSrc: "/media/runway/look-03.webp",
    subtitleVi: "Sơ Mi Linen Bỉ & Túi Tote",
    subtitleEn: "Belgian Sand Linen",
    piece1Slug: "so-mi-linen-be",
    piece2Slug: "tui-tote-daily",
    piece1StudioBg: "linear-gradient(90deg, #cacbc5 0%, #cacbc5 24%, #e4e5e0 76%, #e4e5e0 100%)",
    piece2StudioBg: "linear-gradient(90deg, #e5e1d5 0%, #e5e1d5 24%, #f3efe4 76%, #f3efe4 100%)",
  },
  {
    lookNumber: "04",
    modelSrc: "/media/runway/look-04.webp",
    subtitleVi: "Bomber Olive & Compact 240 GSM",
    subtitleEn: "Structured Olive Bomber",
    piece1Slug: "ao-khoac-bomber-olive",
    piece2Slug: "ao-thun-heavyweight-den",
    piece1StudioBg: "linear-gradient(90deg, #ede8db 0%, #ede8db 24%, #ebe7db 76%, #ebe7db 100%)",
    piece2StudioBg: "linear-gradient(90deg, #eff0eb 0%, #eff0eb 24%, #e3e4de 76%, #e3e4de 100%)",
  },
  {
    lookNumber: "05",
    modelSrc: "/media/runway/look-05.webp",
    subtitleVi: "French Terry & Túi Canvas",
    subtitleEn: "Heather Charcoal Terry",
    piece1Slug: "sweatshirt-french-terry",
    piece2Slug: "tui-tote-daily",
    piece1StudioBg: "linear-gradient(90deg, #edede3 0%, #edede3 24%, #e0dcd0 76%, #e0dcd0 100%)",
    piece2StudioBg: "linear-gradient(90deg, #e5e1d5 0%, #e5e1d5 24%, #f3efe4 76%, #f3efe4 100%)",
  },
  {
    lookNumber: "06",
    modelSrc: "/media/runway/look-06.webp",
    subtitleVi: "Layering Hoodie & Polo Trắng",
    subtitleEn: "Ivory Piqué Layering",
    piece1Slug: "hoodie-zip-oversize",
    piece2Slug: "polo-aircool-trang",
    piece1StudioBg: "linear-gradient(90deg, #eaebe5 0%, #eaebe5 100%)",
    piece2StudioBg: "linear-gradient(90deg, #b4aa99 0%, #b4aa99 24%, #bab2a2 76%, #bab2a2 100%)",
  },
];

const DEFAULT_FABRIC_DEFS = [
  {
    slug: "pique",
    order: 0,
    nameVi: "Cotton Piqué Tổ Ong",
    nameEn: "Honeycomb Cotton Piqué",
    gsm: "220 GSM",
    specVi: "65% Cotton chải kỹ · 35% Micro-Poly · Dệt mắt cáo thoáng khí",
    specEn: "65% Combed Cotton · 35% Micro-Poly · Structured Breathable Mesh",
    descriptionVi:
      "Dệt mắt cáo tổ ong thoáng khí cao, giữ phom cổ áo đứng sắc nét suốt cả ngày và hạn chế nhăn khi di chuyển.",
    descriptionEn:
      "Airy honeycomb knit engineered for crisp all-day collar structure, natural breathability, and crease resistance on the move.",
    weaveLabelVi: "Dệt Tổ Ong",
    weaveLabelEn: "Honeycomb Mesh",
    image: "/media/fabric-pique.png",
    weaveDensity: 86,
    breathability: 92,
    structure: 88,
  },
  {
    slug: "oxford",
    order: 1,
    nameVi: "Cotton Oxford Chải Kỹ",
    nameEn: "Combed Cotton Oxford",
    gsm: "175 GSM",
    specVi: "100% Cotton sợi dài · Dệt rổ cổ điển · Ít nhăn dễ ủi",
    specEn: "100% Long-Staple Cotton · Classic Basketweave · Easy-Care Finish",
    descriptionVi:
      "Cấu trúc dệt rổ Oxford dày dặn vừa phải, bề mặt mịn lì sang trọng và giữ nếp cổ sơ mi chuẩn may đo.",
    descriptionEn:
      "Substantial two-ply basketweave with a smooth matte surface that holds a tailored shirt collar with effortless refinement.",
    weaveLabelVi: "Dệt Rổ 2 Lớp",
    weaveLabelEn: "2-Ply Basketweave",
    image: "/media/fabric-oxford.png",
    weaveDensity: 90,
    breathability: 80,
    structure: 94,
  },
  {
    slug: "compact",
    order: 2,
    nameVi: "Cotton Compact Dày 240 GSM",
    nameEn: "Heavyweight Compact Jersey",
    gsm: "240 GSM",
    specVi: "100% Cotton chải kỹ mật độ cao · Xử lý Mercerized kép · Chống xù lông",
    specEn: "100% Compact Combed Cotton · Double-Mercerized · Zero-Pilling",
    descriptionVi:
      "Sợi cotton chải kỹ mật độ cao cho độ rũ nặng tay, bề mặt phẳng mịn không xù lông và giữ phom boxy sau nhiều lần giặt.",
    descriptionEn:
      "High-density combed cotton yarn treated with double mercerization for a weighty architectural drape, silky finish, and zero pilling.",
    weaveLabelVi: "Xử Lý Bóng Kép",
    weaveLabelEn: "Double Mercerized",
    image: "/media/fabric-compact.png",
    weaveDensity: 96,
    breathability: 78,
    structure: 95,
  },
  {
    slug: "linen",
    order: 3,
    nameVi: "Lanh Bỉ Giặt Enzyme",
    nameEn: "Belgian Slub Linen",
    gsm: "165 GSM",
    specVi: "100% Sợi lanh châu Âu · Giặt mềm Enzyme · Vân sợi tự nhiên",
    specEn: "100% European Flax Linen · Enzyme Washed · Natural Slub Texture",
    descriptionVi:
      "Sợi lanh Bỉ xử lý giặt enzyme mềm rũ tự nhiên, vân sợi slub đặc trưng giúp giải nhiệt nhanh trong khí hậu nhiệt đới.",
    descriptionEn:
      "European flax fibers enzyme-washed for supple drape and organic slub texture that cools rapidly in warm climates.",
    weaveLabelVi: "Lanh Châu Âu",
    weaveLabelEn: "European Slub",
    image: "/media/fabric-linen.png",
    weaveDensity: 72,
    breathability: 98,
    structure: 74,
  },
];

export const DEFAULT_SEASONAL_CAMPAIGNS = [
  {
    slug: "christmas",
    themeKey: "christmas",
    nameVi: "Giáng Sinh · Atelier of Dreams",
    nameEn: "Christmas · Atelier of Dreams",
    ribbonTextVi: "MÙA LỄ HỘI NOËL · Miễn phí hộp quà thêu chữ ký & Ưu đãi đặc quyền",
    ribbonTextEn: "HOLIDAY ATELIER OF DREAMS · Complimentary Gift Box & Private Privilege",
    ribbonLink: "/products",
    curtainSubVi: "MÙA LỄ HỘI GIÁNG SINH · ATELIER OF DREAMS",
    curtainSubEn: "NOËL EDITION · ATELIER OF DREAMS",
    heroOverlineVi: "BỘ SƯU TẬP GIÁNG SINH · ATELIER OF DREAMS",
    heroOverlineEn: "HOLIDAY CAMPAIGN · ATELIER OF DREAMS",
    heroBadgeVi: "Ấn Phẩm Giáng Sinh",
    heroBadgeEn: "Holiday Edition",
    heroImageDesktop: "/media/campaigns/hero-christmas.webp",
    heroImageMobile: "/media/campaigns/hero-christmas.webp",
    voucherCode: "MTF10",
    ambientEffect: "snow-gold",
    priority: 100,
  },
  {
    slug: "tet",
    themeKey: "tet",
    nameVi: "Tết Nguyên Đán · Xuân An Khang",
    nameEn: "Lunar New Year · Heritage Capsule",
    ribbonTextVi: "DU XUÂN NHÀ MỐT · Tặng bao lì xì nghệ nhân & Freeship toàn quốc đơn từ 500K",
    ribbonTextEn: "LUNAR NEW YEAR CAPSULE · Artisan Red Envelopes & Complimentary Shipping",
    ribbonLink: "/products",
    curtainSubVi: "TẾT NGUYÊN ĐÁN · ẤN PHẨM DI SẢN SÀI GÒN",
    curtainSubEn: "LUNAR NEW YEAR · HERITAGE EDITION",
    heroOverlineVi: "BỘ SƯU TẬP DU XUÂN · TẾT NGUYÊN ĐÁN",
    heroOverlineEn: "LUNAR NEW YEAR · HERITAGE CAPSULE",
    heroBadgeVi: "Ấn Phẩm Tết",
    heroBadgeEn: "Lunar Edition",
    heroImageDesktop: "/media/campaigns/hero-tet.webp",
    heroImageMobile: "/media/campaigns/hero-tet.webp",
    voucherCode: "MTF10",
    ambientEffect: "petals-gold",
    priority: 110,
  },
  {
    slug: "valentine",
    themeKey: "valentine",
    nameVi: "Valentine 14/2 · L'Amour Atelier",
    nameEn: "Valentine's Day · L'Amour Atelier",
    ribbonTextVi: "VALENTINE EDITION · Miễn phí thêu Monogram đôi & Hộp quà nhung sang trọng",
    ribbonTextEn: "VALENTINE EDITION · Complimentary Monogramming & Velvet Gift Presentation",
    ribbonLink: "/products",
    curtainSubVi: "L'AMOUR EN ATELIER · QUÀ TẶNG VALENTINE",
    curtainSubEn: "L'AMOUR EN ATELIER · VALENTINE GIFTING",
    heroOverlineVi: "ẤN PHẨM VALENTINE · QUÀ TẶNG TINH TẾ",
    heroOverlineEn: "VALENTINE CAPSULE · BESPOKE GIFTING",
    heroBadgeVi: "Quà Tặng 14/2",
    heroBadgeEn: "Valentine Edit",
    heroImageDesktop: "/media/campaigns/hero-valentine.webp",
    heroImageMobile: "/media/campaigns/hero-valentine.webp",
    voucherCode: "MTF10",
    ambientEffect: "hearts-silk",
    priority: 95,
  },
  {
    slug: "womens-day",
    themeKey: "womens-day",
    nameVi: "Quốc Tế Phụ Nữ 8/3 · Gift Concierge",
    nameEn: "Women's Day 8/3 · Gift Concierge",
    ribbonTextVi: "ĐẶC QUYỀN 8/3 · Gói quà thủ công & Thiệp viết tay từ Minh Tiến Maison",
    ribbonTextEn: "MARCH 8TH EDITION · Bespoke Gift Wrapping & Handwritten Note",
    ribbonLink: "/gift-cards",
    curtainSubVi: "ẤN PHẨM QUÀ TẶNG · THÁNG 3 THANH LỊCH",
    curtainSubEn: "MARCH GIFTING · ATELIER CONCIERGE",
    heroOverlineVi: "CHIẾN DỊCH QUÀ TẶNG · THÁNG 3",
    heroOverlineEn: "MARCH GIFTING CAMPAIGN",
    heroBadgeVi: "Quà Tặng 8/3",
    heroBadgeEn: "March Edit",
    heroImageDesktop: "/media/campaigns/hero-womens-day.webp",
    heroImageMobile: "/media/campaigns/hero-womens-day.webp",
    voucherCode: "FREESHIP",
    ambientEffect: "none",
    priority: 90,
  },
  {
    slug: "reunification",
    themeKey: "reunification",
    nameVi: "Đại Lễ 30/4 – 1/5 · Tự Hào Sài Gòn",
    nameEn: "Reunification Day 30/4 · Saigon Heritage",
    ribbonTextVi: "ĐẠI LỄ 30/4 – 1/5 · TỰ HÀO THỐNG NHẤT — GIẢM NGAY 15% TOÀN BỘ BỘ SƯU TẬP SÀI GÒN",
    ribbonTextEn: "APRIL 30TH REUNIFICATION DAY · SAIGON HERITAGE — ENJOY 15% OFF TAILORED ESSENTIALS",
    ribbonLink: "/products",
    curtainSubVi: "ĐẠI LỄ 30/4 – 1/5 · TỰ HÀO DI SẢN SÀI GÒN",
    curtainSubEn: "APRIL 30TH · SAIGON HERITAGE EDITION",
    heroOverlineVi: "ĐẠI LỄ 30/4 – 1/5 · ẤN PHẨM DI SẢN SÀI GÒN",
    heroOverlineEn: "APRIL 30TH · SAIGON HERITAGE CAPSULE",
    heroBadgeVi: "Đại Lễ 30/4 · -15%",
    heroBadgeEn: "April 30th · -15%",
    heroImageDesktop: "/media/campaigns/hero-reunification.webp",
    heroImageMobile: "/media/campaigns/hero-reunification.webp",
    voucherCode: "VN304",
    ambientEffect: "stars-gold",
    priority: 102,
  },
  {
    slug: "black-friday",
    themeKey: "black-friday",
    nameVi: "Black Friday · Private Vault -20%",
    nameEn: "Black Friday · Private Vault -20%",
    ribbonTextVi: "BLACK FRIDAY · PRIVATE VAULT — GIẢM NGAY 20% TOÀN BỘ BỘ SƯU TẬP GIỚI HẠN",
    ribbonTextEn: "BLACK FRIDAY · PRIVATE VAULT — EXCLUSIVE 20% OFF LIMITED SIGNATURE EDITIONS",
    ribbonLink: "/flash-sale",
    curtainSubVi: "BLACK FRIDAY · TUẦN LỄ ĐẶC QUYỀN GIẢM 20%",
    curtainSubEn: "BLACK FRIDAY · PRIVATE VAULT EDITION",
    heroOverlineVi: "BLACK FRIDAY · TUẦN LỄ ĐẶC QUYỀN THÁNG 11",
    heroOverlineEn: "BLACK FRIDAY · LIMITED NOVEMBER VAULT",
    heroBadgeVi: "Black Friday · -20%",
    heroBadgeEn: "Black Friday · -20%",
    heroImageDesktop: "/media/campaigns/hero-black-friday.webp",
    heroImageMobile: "/media/campaigns/hero-black-friday.webp",
    voucherCode: "BLACKFRIDAY",
    ambientEffect: "shimmer-noir",
    priority: 105,
  },
  {
    slug: "spring",
    themeKey: "spring",
    nameVi: "Mùa Xuân · Spring Atelier",
    nameEn: "Spring · Light Tailoring",
    ribbonTextVi: "BỘ SƯU TẬP XUÂN · Chất liệu Cotton Piqué & Lanh Bỉ thoáng nhẹ",
    ribbonTextEn: "SPRING ATELIER · Breathable Cotton Piqué & Belgian Linen",
    ribbonLink: "/products",
    curtainSubVi: "XƯỞNG MAY · SÀI GÒN — BỘ SƯU TẬP XUÂN",
    curtainSubEn: "ATELIER · SAIGON — SPRING COLLECTION",
    heroOverlineVi: "MINH TIẾN · BỘ SƯU TẬP XUÂN",
    heroOverlineEn: "MAISON MINH TIEN · SPRING COLLECTION",
    heroBadgeVi: "Xuân 2026",
    heroBadgeEn: "Spring 2026",
    heroImageDesktop: "/media/campaigns/hero-spring.webp",
    heroImageMobile: "/media/campaigns/hero-spring.webp",
    voucherCode: "MTF10",
    ambientEffect: "none",
    priority: 20,
  },
  {
    slug: "summer",
    themeKey: "summer",
    nameVi: "Mùa Hạ · Riviera Linen & AirCool",
    nameEn: "Summer · Riviera Linen & AirCool",
    ribbonTextVi: "RIVIERA SUMMER · Lanh Bỉ giặt enzyme & AirCool Piqué giải nhiệt ngày nắng",
    ribbonTextEn: "RIVIERA SUMMER · Enzyme-Washed Belgian Linen & AirCool Knits",
    ribbonLink: "/ao-co-co",
    curtainSubVi: "XƯỞNG MAY · SÀI GÒN — RIVIERA HẠ",
    curtainSubEn: "ATELIER · SAIGON — RIVIERA SUMMER",
    heroOverlineVi: "MINH TIẾN · CHIẾN DỊCH HẠ RIVIERA",
    heroOverlineEn: "MAISON MINH TIEN · RIVIERA SUMMER",
    heroBadgeVi: "Hạ 2026",
    heroBadgeEn: "Summer 2026",
    heroImageDesktop: "/media/campaigns/hero-summer.webp",
    heroImageMobile: "/media/campaigns/hero-summer.webp",
    voucherCode: "FREESHIP",
    ambientEffect: "none",
    priority: 20,
  },
  {
    slug: "autumn",
    themeKey: "autumn",
    nameVi: "Mùa Thu · Architectural Tailoring",
    nameEn: "Autumn · Architectural Tailoring",
    ribbonTextVi: "THU ĐÔNG 2026 · Miễn phí vận chuyển đơn từ 500K & Thêu Monogram cá nhân hóa",
    ribbonTextEn: "AUTUMN TAILORING · Complimentary Shipping Over 500K & Atelier Monogram",
    ribbonLink: "/products",
    curtainSubVi: "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM",
    curtainSubEn: "ATELIER · SAIGON — AUTUMN TAILORING",
    heroOverlineVi: "MINH TIẾN · PHIM CHIẾN DỊCH THU 2026",
    heroOverlineEn: "MAISON MINH TIEN · AUTUMN CAMPAIGN",
    heroBadgeVi: "Thu 2026",
    heroBadgeEn: "Autumn 2026",
    heroImageDesktop: "/media/campaigns/hero-autumn.webp",
    heroImageMobile: "/media/campaigns/hero-autumn.webp",
    voucherCode: "MTF10",
    ambientEffect: "none",
    priority: 20,
  },
  {
    slug: "winter",
    themeKey: "winter",
    nameVi: "Mùa Đông · Heavyweight & Outerwear",
    nameEn: "Winter · Heavyweight & Outerwear",
    ribbonTextVi: "ẤN PHẨM MÙA ĐÔNG · Cotton Compact 240 GSM, French Terry 340 GSM & Bomber Twill",
    ribbonTextEn: "WINTER CAPSULE · 240 GSM Compact Cotton, 340 GSM Terry & Twill Outerwear",
    ribbonLink: "/ao-co-tron",
    curtainSubVi: "XƯỞNG MAY · SÀI GÒN — ẤN PHẨM ĐÔNG",
    curtainSubEn: "ATELIER · SAIGON — WINTER CAPSULE",
    heroOverlineVi: "MINH TIẾN · PHIM CHIẾN DỊCH ĐÔNG 2026",
    heroOverlineEn: "MAISON MINH TIEN · WINTER CAMPAIGN",
    heroBadgeVi: "Đông 2026",
    heroBadgeEn: "Winter 2026",
    heroImageDesktop: "/media/campaigns/hero-winter.webp",
    heroImageMobile: "/media/campaigns/hero-winter.webp",
    voucherCode: "MTF10",
    ambientEffect: "none",
    priority: 20,
  },
  {
    slug: "classic",
    themeKey: "classic",
    nameVi: "Maison Classic · Nguyên Bản",
    nameEn: "Maison Classic · Timeless Gallery",
    ribbonTextVi: "MIỄN PHÍ GIAO HÀNG ĐƠN TỪ 500.000₫ · Đổi trả linh hoạt 7 ngày & Thêu tên miễn phí",
    ribbonTextEn: "COMPLIMENTARY SHIPPING OVER 500,000 VND · 7-Day Returns & Free Monogramming",
    ribbonLink: "/products",
    curtainSubVi: "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM",
    curtainSubEn: "ATELIER · SAIGON — MENSWEAR",
    heroOverlineVi: "MINH TIẾN · PHIM CHIẾN DỊCH 2026",
    heroOverlineEn: "MAISON MINH TIEN · CAMPAIGN FILM 2026",
    heroBadgeVi: "Maison 2026",
    heroBadgeEn: "Maison 2026",
    voucherCode: "MTF10",
    ambientEffect: "none",
    priority: 10,
  },
];

function buildTurntableFrames(prefix: string): Record<string, string> {
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  const map: Record<string, string> = {};
  for (const a of angles) {
    map[String(a)] = `/media/rack-360/${prefix}-${String(a).padStart(3, "0")}.webp`;
  }
  return map;
}

let seededOnce = false;

export const showcaseService = {
  async ensureDefaultsSeeded(force = false) {
    if (seededOnce && !force) return;

    const [rackCount, runwayCount, fabricCount, campaignCount] = await Promise.all([
      prisma.showcaseRackSlot.count(),
      prisma.showcaseRunwayLook.count(),
      prisma.fabricSpecimen.count(),
      prisma.seasonalCampaign.count(),
    ]);

    if (rackCount === 0 || runwayCount === 0) {
      const products = await prisma.product.findMany({
        where: { isActive: true, deletedAt: null },
        select: { id: true, slug: true },
      });
      const bySlug = new Map(products.map((p) => [p.slug, p.id]));

      if (rackCount === 0) {
        let order = 0;
        for (const def of DEFAULT_RACK_DEFS) {
          const productId = bySlug.get(def.slug);
          if (!productId) continue;
          await prisma.showcaseRackSlot.create({
            data: {
              productId,
              order: order++,
              lookCode: def.lookCode,
              watermark: def.watermark,
              cutoutSrc: def.cutoutSrc,
              angledCutoutSrc: def.angledCutoutSrc,
              backAngledSrc: def.backAngledSrc,
              turntableFrames: buildTurntableFrames(def.turntablePrefix),
              fabricSpec: def.fabricSpec,
              fabricMacro: def.fabricMacro,
              isActive: true,
            },
          });
        }
      }

      if (runwayCount === 0) {
        let order = 0;
        for (const def of DEFAULT_RUNWAY_DEFS) {
          const piece1ProductId = bySlug.get(def.piece1Slug);
          if (!piece1ProductId) continue;
          const piece2ProductId = bySlug.get(def.piece2Slug) ?? null;
          await prisma.showcaseRunwayLook.create({
            data: {
              order: order++,
              lookNumber: def.lookNumber,
              subtitleVi: def.subtitleVi,
              subtitleEn: def.subtitleEn,
              modelSrc: def.modelSrc,
              piece1ProductId,
              piece2ProductId,
              piece1StudioBg: def.piece1StudioBg,
              piece2StudioBg: def.piece2StudioBg,
              isActive: true,
            },
          });
        }
      }
    }

    if (fabricCount === 0) {
      for (const f of DEFAULT_FABRIC_DEFS) {
        await prisma.fabricSpecimen.upsert({
          where: { slug: f.slug },
          update: {},
          create: f,
        });
      }
    }

    if (campaignCount === 0 || force) {
      for (const c of DEFAULT_SEASONAL_CAMPAIGNS) {
        await prisma.seasonalCampaign.upsert({
          where: { slug: c.slug },
          update: {},
          create: c,
        });
      }
    }

    seededOnce = true;
  },

  async getCampaignMode() {
    const [modeRow, overrideRow] = await Promise.all([
      prisma.setting.findUnique({ where: { key: CAMPAIGN_MODE_KEY } }),
      prisma.setting.findUnique({ where: { key: CAMPAIGN_OVERRIDE_KEY } }),
    ]);
    return {
      mode: modeRow?.value === "MANUAL" ? ("MANUAL" as const) : ("AUTO" as const),
      overrideSlug: overrideRow?.value || "classic",
    };
  },

  async setCampaignMode(mode: "AUTO" | "MANUAL", overrideSlug?: string) {
    await prisma.setting.upsert({
      where: { key: CAMPAIGN_MODE_KEY },
      update: { value: mode },
      create: { key: CAMPAIGN_MODE_KEY, value: mode },
    });
    if (overrideSlug !== undefined) {
      await prisma.setting.upsert({
        where: { key: CAMPAIGN_OVERRIDE_KEY },
        update: { value: overrideSlug },
        create: { key: CAMPAIGN_OVERRIDE_KEY, value: overrideSlug },
      });
    }
    return this.getCampaignMode();
  },

  async getAudioPlaylists(): Promise<CampaignAudioPlaylistsMap> {
    const row = await prisma.setting.findUnique({ where: { key: CAMPAIGN_AUDIO_PLAYLISTS_KEY } });
    if (!row?.value) return {};
    try {
      const parsed = JSON.parse(row.value);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  },

  async setThemeAudioPlaylist(
    themeKey: CampaignThemeKey,
    config: CampaignAudioConfigDTO
  ): Promise<CampaignAudioConfigDTO> {
    const all = await this.getAudioPlaylists();
    const cleaned: CampaignAudioConfigDTO = {
      mode: config.mode,
      tracks: config.tracks.slice(0, 15),
    };
    all[themeKey] = cleaned;
    await prisma.setting.upsert({
      where: { key: CAMPAIGN_AUDIO_PLAYLISTS_KEY },
      update: { value: JSON.stringify(all) },
      create: { key: CAMPAIGN_AUDIO_PLAYLISTS_KEY, value: JSON.stringify(all) },
    });
    return cleaned;
  },

  async resolveActiveCampaign(now: Date = new Date()) {
    await this.ensureDefaultsSeeded();
    const [{ mode, overrideSlug }, audioPlaylists] = await Promise.all([
      this.getCampaignMode(),
      this.getAudioPlaylists(),
    ]);

    const withAudio = <T extends { themeKey: string }>(c: T) => ({
      ...c,
      customAudio: audioPlaylists[c.themeKey] ?? { mode: "append" as const, tracks: [] },
    });

    if (mode === "MANUAL" && overrideSlug) {
      const manual = await prisma.seasonalCampaign.findUnique({
        where: { slug: overrideSlug },
      });
      if (manual) {
        return { campaign: withAudio(manual), mode, overrideSlug, resolvedBy: "manual" as const };
      }
    }

    // In AUTO mode: first check any active scheduled campaign matching [startsAt, endsAt]
    const scheduled = await prisma.seasonalCampaign.findFirst({
      where: {
        isActive: true,
        startsAt: { lte: now },
        endsAt: { gte: now },
      },
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
    });
    if (scheduled) {
      return { campaign: withAudio(scheduled), mode, overrideSlug, resolvedBy: "scheduled" as const };
    }

    // Otherwise auto-detect Vietnamese Holiday or 4-Season theme by calendar date
    const autoKey = detectAutoCalendarThemeKey(now);
    const byTheme = await prisma.seasonalCampaign.findFirst({
      where: { themeKey: autoKey, isActive: true },
      orderBy: [{ priority: "desc" }],
    });
    if (byTheme) {
      return { campaign: withAudio(byTheme), mode, overrideSlug, resolvedBy: "calendar" as const };
    }

    const fallback =
      (await prisma.seasonalCampaign.findFirst({
        where: { slug: "classic" },
      })) ?? DEFAULT_SEASONAL_CAMPAIGNS[DEFAULT_SEASONAL_CAMPAIGNS.length - 1];

    return { campaign: withAudio(fallback), mode, overrideSlug, resolvedBy: "fallback" as const };
  },

  async getPublicShowcase() {
    await this.ensureDefaultsSeeded();
    const now = new Date();
    const [campaignState, rackSlots, runwayLooks, fabrics, heroBanners] = await Promise.all([
      this.resolveActiveCampaign(now),
      prisma.showcaseRackSlot.findMany({
        where: { isActive: true, product: { isActive: true, deletedAt: null } },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        take: 9,
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              variants: {
                where: { isActive: true },
                select: {
                  id: true,
                  size: true,
                  color: true,
                  colorHex: true,
                  stock: true,
                  price: true,
                },
              },
            },
          },
        },
      }),
      prisma.showcaseRunwayLook.findMany({
        where: { isActive: true, piece1Product: { isActive: true, deletedAt: null } },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        include: {
          piece1Product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              variants: {
                where: { isActive: true },
                select: { id: true, size: true, color: true, colorHex: true, stock: true, price: true },
              },
            },
          },
          piece2Product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              variants: {
                where: { isActive: true },
                select: { id: true, size: true, color: true, colorHex: true, stock: true, price: true },
              },
            },
          },
        },
      }),
      prisma.fabricSpecimen.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      }),
      prisma.banner.findMany({
        where: {
          isActive: true,
          position: "home_hero",
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
          ],
        },
        orderBy: { order: "asc" },
      }),
    ]);

    return {
      campaign: campaignState.campaign,
      campaignMode: campaignState.mode,
      campaignResolvedBy: campaignState.resolvedBy,
      rackSlots,
      runwayLooks,
      fabrics,
      heroBanners,
    };
  },

  async assertProductExists(productId: string) {
    const prod = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, deletedAt: true },
    });
    if (!prod || prod.deletedAt) {
      throw new AppError("Sản phẩm không tồn tại hoặc đã bị xóa", 404);
    }
  },
};
