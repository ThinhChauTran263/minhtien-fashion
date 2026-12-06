export interface FabricMacro {
  id: string;
  name: string;
  gsm: string;
  spec: string;
  image: string;
  description: string;
}

export interface LookbookMediaItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  aspect: string;
  href: string;
}

export interface RackAtmospherePalette {
  rgb: string;
  backdrop: string;
  tint: string;
}

export type TurntableAngle = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

export const TURNTABLE_ANGLES: readonly TurntableAngle[] = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export interface RackShowcaseItem {
  slug: string;
  lookCode: string;
  watermark: string;
  cutoutSrc: string;
  angledCutoutSrc: string;
  backAngledSrc: string;
  turntableFrames: Record<TurntableAngle, string>;
  fabricSpec: string;
  fabricMacro: string;
  lightAtmosphere: RackAtmospherePalette;
  darkAtmosphere: RackAtmospherePalette;
}

export const MEDIA_HERO = {
  desktop: "/media/hero-desktop.png",
  mobile: "/media/hero-mobile.png",
} as const;

export const MEDIA_HERO_LIGHT = {
  desktop: "/media/hero-light-desktop.png",
  mobile: "/media/hero-light-mobile.png",
} as const;

export const MEDIA_DAYLIGHT = {
  collared: "/media/atelier-daylight-1.png",
  crewneck: "/media/atelier-daylight-2.png",
  savoirFaire: "/media/atelier-daylight-3.png",
} as const;

export const PRODUCT_MEDIA_MAP: Record<string, string> = {
  // Seeded catalog products
  "polo-premium-navy": "/media/polo-navy.png",
  "polo-aircool-trang": "/media/polo-white.png",
  "so-mi-oxford-xanh": "/media/shirt-oxford.png",
  "so-mi-linen-be": "/media/shirt-linen.png",
  "ao-thun-heavyweight-den": "/media/tshirt-heavy-black.png",
  "ao-thun-graphic-saigon": "/media/tshirt-graphic.png",
  "sweatshirt-french-terry": "/media/sweatshirt-terry.png",
  "hoodie-zip-oversize": "/media/hoodie-zip.png",
  "ao-khoac-bomber-olive": "/media/bomber-olive.png",
  "quan-wide-leg-den": "/media/pants-wide.png",
  "mu-bucket-canvas": "/media/bucket-canvas.png",
  "tui-tote-daily": "/media/tote-daily.png",

  // Common legacy & fallback slugs
  "polo-classic-cotton": "/media/polo-navy.png",
  "polo-dry-fit-sport": "/media/polo-white.png",
  "tshirt-basic-cotton": "/media/tshirt-heavy-black.png",
  "so-mi-oxford-trang": "/media/shirt-oxford.png",
  "tshirt-oversize-streetwear": "/media/tshirt-graphic.png",
  "sweatshirt-basic-unisex": "/media/sweatshirt-terry.png",

  // Category-level slugs
  "ao-polo": "/media/polo-navy.png",
  "ao-so-mi": "/media/shirt-oxford.png",
  "ao-co-co": "/media/polo-navy.png",
  "ao-co-tron": "/media/tshirt-heavy-black.png",
  "ao-thun": "/media/tshirt-heavy-black.png",
  "sweatshirt-hoodie": "/media/sweatshirt-terry.png",
  "ao-khoac": "/media/bomber-olive.png",
  quan: "/media/pants-wide.png",
  "phu-kien": "/media/tote-daily.png",
};

export const FABRIC_MACROS: FabricMacro[] = [
  {
    id: "pique",
    name: "Honeycomb Cotton Pique",
    gsm: "220 GSM",
    spec: "65% Combed Cotton · 35% Micro-Poly · Structured Breathable Mesh",
    image: "/media/fabric-pique.png",
    description:
      "Dệt mắt cáo tổ ong thoáng khí cao, giữ phom cổ áo đứng sắc nét suốt cả ngày và hạn chế nhăn khi di chuyển.",
  },
  {
    id: "oxford",
    name: "Combed Cotton Oxford",
    gsm: "175 GSM",
    spec: "100% Long-Staple Cotton · Classic Basketweave · Easy-Care Finish",
    image: "/media/fabric-oxford.png",
    description:
      "Cấu trúc dệt rổ Oxford dày dặn vừa phải, bề mặt mịn lì sang trọng và giữ nếp cổ sơ mi chuẩn may đo.",
  },
  {
    id: "compact",
    name: "Heavyweight Compact Jersey",
    gsm: "240 GSM",
    spec: "100% Compact Combed Cotton · Double-Mercerized · Zero-Pilling",
    image: "/media/fabric-compact.png",
    description:
      "Sợi cotton chải kỹ mật độ cao cho độ rũ nặng tay, bề mặt phẳng mịn không xù lông và giữ phom boxy sau nhiều lần giặt.",
  },
  {
    id: "linen",
    name: "Belgian Slub Linen",
    gsm: "165 GSM",
    spec: "100% European Flax Linen · Enzyme Washed · Natural Slub Texture",
    image: "/media/fabric-linen.png",
    description:
      "Sợi lanh Bỉ xử lý giặt enzyme mềm rũ tự nhiên, vân sợi slub đặc trưng giúp giải nhiệt nhanh trong khí hậu nhiệt đới.",
  },
];

export const LOOKBOOK_MEDIA: LookbookMediaItem[] = [
  {
    id: "lookbook-1",
    title: "Noir Atelier Layering",
    subtitle: "Minimalist concrete & obsidian studio silhouettes",
    tag: "Collection 01",
    image: "/media/lookbook-1.png",
    aspect: "16/10",
    href: "/products",
  },
  {
    id: "lookbook-2",
    title: "Architectural Tailoring",
    subtitle: "Precision collar construction, horn buttons & reinforced seams",
    tag: "Craftsmanship",
    image: "/media/lookbook-2.png",
    aspect: "16/10",
    href: "/ao-co-co",
  },
  {
    id: "lookbook-3",
    title: "Golden Hour Silhouette",
    subtitle: "Evening tailoring sculpted under warm studio rim light",
    tag: "Editorial",
    image: "/media/lookbook-3.png",
    aspect: "16/10",
    href: "/combo",
  },
];

const DEFAULT_FALLBACK_IMAGE = "/media/polo-navy.png";

function fallbackByCategoryHint(hint?: string | null): string {
  const normalized = (hint ?? "").trim().toLowerCase();
  if (!normalized) return DEFAULT_FALLBACK_IMAGE;

  if (PRODUCT_MEDIA_MAP[normalized]) {
    return PRODUCT_MEDIA_MAP[normalized];
  }

  if (normalized.includes("hoodie")) return "/media/hoodie-zip.png";
  if (normalized.includes("sweatshirt") || normalized.includes("terry")) return "/media/sweatshirt-terry.png";
  if (normalized.includes("bomber") || normalized.includes("khoac") || normalized.includes("jacket")) {
    return "/media/bomber-olive.png";
  }
  if (normalized.includes("linen")) return "/media/shirt-linen.png";
  if (normalized.includes("oxford") || normalized.includes("so-mi") || normalized.includes("somi") || normalized.includes("shirt")) {
    return "/media/shirt-oxford.png";
  }
  if (normalized.includes("polo")) {
    if (normalized.includes("trang") || normalized.includes("white") || normalized.includes("aircool")) {
      return "/media/polo-white.png";
    }
    return "/media/polo-navy.png";
  }
  if (normalized.includes("graphic") || normalized.includes("oversize") || normalized.includes("saigon")) {
    return "/media/tshirt-graphic.png";
  }
  if (normalized.includes("tshirt") || normalized.includes("t-shirt") || normalized.includes("ao-thun") || normalized.includes("thun")) {
    return "/media/tshirt-heavy-black.png";
  }
  if (normalized.includes("quan") || normalized.includes("pant") || normalized.includes("wide") || normalized.includes("trouser")) {
    return "/media/pants-wide.png";
  }
  if (normalized.includes("bucket") || normalized.includes("mu") || normalized.includes("hat")) {
    return "/media/bucket-canvas.png";
  }
  if (normalized.includes("tote") || normalized.includes("tui") || normalized.includes("bag")) {
    return "/media/tote-daily.png";
  }

  return DEFAULT_FALLBACK_IMAGE;
}

function isBrokenOrPlaceholderSrc(src: string): boolean {
  const lower = src.toLowerCase();
  if (lower.includes(".svg") || lower.startsWith("data:image/svg")) return true;
  if (lower.startsWith("/images/")) return true;
  if (lower.includes("images.unsplash.com")) return true;
  if (lower.includes("example.com") || lower.includes("placeholder")) return true;
  if (lower === "null" || lower === "undefined") return true;

  const isLocalPath = src.startsWith("/") && !src.startsWith("//");
  const isHttpUrl = lower.startsWith("https://") || lower.startsWith("http://");
  const isRasterDataUrl = lower.startsWith("data:image/") && !lower.startsWith("data:image/svg");

  return !(isLocalPath || isHttpUrl || isRasterDataUrl);
}

/**
 * Resolves a product image path to a valid raster asset, replacing any missing,
 * `.svg`, legacy `/images/*`, or broken URL with the matching `/media/*.png`.
 */
export function resolveProductImage(src?: string | null, slug?: string | null): string {
  const trimmed = src?.trim() ?? "";

  if (!trimmed || isBrokenOrPlaceholderSrc(trimmed)) {
    return fallbackByCategoryHint(slug || trimmed);
  }

  return trimmed;
}

export const RACK_CUTOUT_MAP: Record<string, string> = {
  "polo-premium-navy": "/media/rack-polo-navy.png",
  "polo-aircool-trang": "/media/rack-polo-white.png",
  "so-mi-oxford-xanh": "/media/rack-shirt-oxford.png",
  "so-mi-linen-be": "/media/rack-shirt-linen.png",
  "ao-thun-heavyweight-den": "/media/rack-tshirt-black.png",
  "ao-thun-graphic-saigon": "/media/rack-tshirt-graphic.png",
  "sweatshirt-french-terry": "/media/rack-sweatshirt-terry.png",
  "ao-khoac-bomber-olive": "/media/rack-bomber-olive.png",
  "hoodie-zip-oversize": "/media/rack-hoodie-zip.png",
};

export const RACK_ANGLED_CUTOUT_MAP: Record<string, string> = {
  "polo-premium-navy": "/media/rack-angled-polo-navy.png",
  "polo-aircool-trang": "/media/rack-angled-polo-white.png",
  "so-mi-oxford-xanh": "/media/rack-angled-shirt-oxford.png",
  "so-mi-linen-be": "/media/rack-angled-shirt-linen.png",
  "ao-thun-heavyweight-den": "/media/rack-angled-tshirt-black.png",
  "ao-thun-graphic-saigon": "/media/rack-angled-tshirt-graphic.png",
  "sweatshirt-french-terry": "/media/rack-angled-sweatshirt-terry.png",
  "ao-khoac-bomber-olive": "/media/rack-angled-bomber-olive.png",
  "hoodie-zip-oversize": "/media/rack-angled-hoodie-zip.png",
};

function buildTurntableFrames(key: string): Record<TurntableAngle, string> {
  return {
    0: `/media/rack-360/${key}-000.webp`,
    45: `/media/rack-360/${key}-045.webp`,
    90: `/media/rack-360/${key}-090.webp`,
    135: `/media/rack-360/${key}-135.webp`,
    180: `/media/rack-360/${key}-180.webp`,
    225: `/media/rack-360/${key}-225.webp`,
    270: `/media/rack-360/${key}-270.webp`,
    315: `/media/rack-360/${key}-315.webp`,
  };
}

export const RACK_SHOWCASE_ITEMS: RackShowcaseItem[] = [
  {
    slug: "polo-premium-navy",
    lookCode: "N°01",
    watermark: "PIQUE",
    cutoutSrc: "/media/rack-polo-navy.png",
    angledCutoutSrc: "/media/rack-angled-polo-navy.png",
    backAngledSrc: "/media/rack-360/polo-navy-135.webp",
    turntableFrames: buildTurntableFrames("polo-navy"),
    fabricSpec: "220 GSM · Honeycomb Piqué",
    fabricMacro: FABRIC_MACROS[0].image,
    lightAtmosphere: {
      rgb: "31, 49, 82",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(31, 49, 82, 0.09) 0%, rgba(247, 245, 240, 0.55) 58%, transparent 100%)",
      tint: "rgba(31, 49, 82, 0.14)",
    },
    darkAtmosphere: {
      rgb: "46, 72, 122",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(46, 72, 122, 0.22) 0%, rgba(17, 17, 19, 0.65) 58%, transparent 100%)",
      tint: "rgba(197, 179, 146, 0.20)",
    },
  },
  {
    slug: "polo-aircool-trang",
    lookCode: "N°02",
    watermark: "AIRCOOL",
    cutoutSrc: "/media/rack-polo-white.png",
    angledCutoutSrc: "/media/rack-angled-polo-white.png",
    backAngledSrc: "/media/rack-360/polo-white-135.webp",
    turntableFrames: buildTurntableFrames("polo-white"),
    fabricSpec: "210 GSM · AirCool Piqué",
    fabricMacro: FABRIC_MACROS[0].image,
    lightAtmosphere: {
      rgb: "140, 120, 83",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(140, 120, 83, 0.10) 0%, rgba(239, 236, 229, 0.65) 58%, transparent 100%)",
      tint: "rgba(140, 120, 83, 0.18)",
    },
    darkAtmosphere: {
      rgb: "228, 224, 214",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(228, 224, 214, 0.12) 0%, rgba(22, 22, 25, 0.7) 58%, transparent 100%)",
      tint: "rgba(228, 224, 214, 0.22)",
    },
  },
  {
    slug: "so-mi-oxford-xanh",
    lookCode: "N°03",
    watermark: "OXFORD",
    cutoutSrc: "/media/rack-shirt-oxford.png",
    angledCutoutSrc: "/media/rack-angled-shirt-oxford.png",
    backAngledSrc: "/media/rack-360/shirt-oxford-135.webp",
    turntableFrames: buildTurntableFrames("shirt-oxford"),
    fabricSpec: "175 GSM · Combed Oxford",
    fabricMacro: FABRIC_MACROS[1].image,
    lightAtmosphere: {
      rgb: "96, 126, 166",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(96, 126, 166, 0.12) 0%, rgba(244, 245, 248, 0.6) 58%, transparent 100%)",
      tint: "rgba(96, 126, 166, 0.18)",
    },
    darkAtmosphere: {
      rgb: "110, 144, 189",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(110, 144, 189, 0.18) 0%, rgba(16, 20, 28, 0.7) 58%, transparent 100%)",
      tint: "rgba(140, 170, 210, 0.22)",
    },
  },
  {
    slug: "so-mi-linen-be",
    lookCode: "N°04",
    watermark: "LINEN",
    cutoutSrc: "/media/rack-shirt-linen.png",
    angledCutoutSrc: "/media/rack-angled-shirt-linen.png",
    backAngledSrc: "/media/rack-360/shirt-linen-135.webp",
    turntableFrames: buildTurntableFrames("shirt-linen"),
    fabricSpec: "165 GSM · Belgian Slub Linen",
    fabricMacro: FABRIC_MACROS[3].image,
    lightAtmosphere: {
      rgb: "168, 144, 112",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(168, 144, 112, 0.13) 0%, rgba(247, 243, 235, 0.65) 58%, transparent 100%)",
      tint: "rgba(168, 144, 112, 0.20)",
    },
    darkAtmosphere: {
      rgb: "197, 179, 146",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(197, 179, 146, 0.18) 0%, rgba(22, 19, 16, 0.72) 58%, transparent 100%)",
      tint: "rgba(197, 179, 146, 0.24)",
    },
  },
  {
    slug: "ao-thun-heavyweight-den",
    lookCode: "N°05",
    watermark: "HEAVY 240",
    cutoutSrc: "/media/rack-tshirt-black.png",
    angledCutoutSrc: "/media/rack-angled-tshirt-black.png",
    backAngledSrc: "/media/rack-360/tshirt-black-135.webp",
    turntableFrames: buildTurntableFrames("tshirt-black"),
    fabricSpec: "240 GSM · Compact Jersey",
    fabricMacro: FABRIC_MACROS[2].image,
    lightAtmosphere: {
      rgb: "38, 38, 42",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(38, 38, 42, 0.08) 0%, rgba(242, 240, 236, 0.6) 58%, transparent 100%)",
      tint: "rgba(38, 38, 42, 0.14)",
    },
    darkAtmosphere: {
      rgb: "160, 156, 148",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(160, 156, 148, 0.14) 0%, rgba(14, 14, 16, 0.75) 58%, transparent 100%)",
      tint: "rgba(247, 245, 240, 0.18)",
    },
  },
  {
    slug: "ao-thun-graphic-saigon",
    lookCode: "N°06",
    watermark: "SAIGON",
    cutoutSrc: "/media/rack-tshirt-graphic.png",
    angledCutoutSrc: "/media/rack-angled-tshirt-graphic.png",
    backAngledSrc: "/media/rack-360/tshirt-graphic-135.webp",
    turntableFrames: buildTurntableFrames("tshirt-graphic"),
    fabricSpec: "240 GSM · Atelier Print Jersey",
    fabricMacro: FABRIC_MACROS[2].image,
    lightAtmosphere: {
      rgb: "162, 148, 124",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(162, 148, 124, 0.12) 0%, rgba(247, 244, 237, 0.66) 58%, transparent 100%)",
      tint: "rgba(162, 148, 124, 0.18)",
    },
    darkAtmosphere: {
      rgb: "220, 212, 196",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(220, 212, 196, 0.14) 0%, rgba(20, 19, 17, 0.72) 58%, transparent 100%)",
      tint: "rgba(220, 212, 196, 0.22)",
    },
  },
  {
    slug: "sweatshirt-french-terry",
    lookCode: "N°07",
    watermark: "TERRY 340",
    cutoutSrc: "/media/rack-sweatshirt-terry.png",
    angledCutoutSrc: "/media/rack-angled-sweatshirt-terry.png",
    backAngledSrc: "/media/rack-360/sweatshirt-terry-135.webp",
    turntableFrames: buildTurntableFrames("sweatshirt-terry"),
    fabricSpec: "340 GSM · Loopback French Terry",
    fabricMacro: FABRIC_MACROS[2].image,
    lightAtmosphere: {
      rgb: "92, 96, 104",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(92, 96, 104, 0.11) 0%, rgba(242, 242, 240, 0.64) 58%, transparent 100%)",
      tint: "rgba(92, 96, 104, 0.17)",
    },
    darkAtmosphere: {
      rgb: "148, 152, 162",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(148, 152, 162, 0.17) 0%, rgba(16, 17, 20, 0.74) 58%, transparent 100%)",
      tint: "rgba(182, 186, 196, 0.22)",
    },
  },
  {
    slug: "ao-khoac-bomber-olive",
    lookCode: "N°08",
    watermark: "BOMBER",
    cutoutSrc: "/media/rack-bomber-olive.png",
    angledCutoutSrc: "/media/rack-angled-bomber-olive.png",
    backAngledSrc: "/media/rack-360/bomber-olive-135.webp",
    turntableFrames: buildTurntableFrames("bomber-olive"),
    fabricSpec: "310 GSM · Structured Twill",
    fabricMacro: FABRIC_MACROS[2].image,
    lightAtmosphere: {
      rgb: "78, 86, 62",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(78, 86, 62, 0.12) 0%, rgba(244, 243, 238, 0.62) 58%, transparent 100%)",
      tint: "rgba(78, 86, 62, 0.18)",
    },
    darkAtmosphere: {
      rgb: "108, 120, 86",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(108, 120, 86, 0.20) 0%, rgba(16, 18, 15, 0.72) 58%, transparent 100%)",
      tint: "rgba(156, 168, 132, 0.22)",
    },
  },
  {
    slug: "hoodie-zip-oversize",
    lookCode: "N°09",
    watermark: "ARCHIVE",
    cutoutSrc: "/media/rack-hoodie-zip.png",
    angledCutoutSrc: "/media/rack-angled-hoodie-zip.png",
    backAngledSrc: "/media/rack-360/hoodie-zip-135.webp",
    turntableFrames: buildTurntableFrames("hoodie-zip"),
    fabricSpec: "380 GSM · Brushed Heavy Fleece",
    fabricMacro: FABRIC_MACROS[2].image,
    lightAtmosphere: {
      rgb: "46, 48, 54",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(46, 48, 54, 0.10) 0%, rgba(240, 239, 236, 0.64) 58%, transparent 100%)",
      tint: "rgba(46, 48, 54, 0.16)",
    },
    darkAtmosphere: {
      rgb: "132, 136, 144",
      backdrop: "radial-gradient(65% 60% at 50% 42%, rgba(132, 136, 144, 0.16) 0%, rgba(13, 14, 16, 0.76) 58%, transparent 100%)",
      tint: "rgba(210, 206, 198, 0.20)",
    },
  },
];

export function resolveRackCutout(slug?: string | null): string | null {
  const key = slug?.trim().toLowerCase();
  if (!key) return null;
  return RACK_CUTOUT_MAP[key] ?? null;
}
