export interface LocalizedText {
  vi: string;
  en: string;
}

interface ProductTranslation {
  name: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  material: LocalizedText;
}

const PRODUCT_TRANSLATIONS: Record<string, ProductTranslation> = {
  "polo-premium-navy": {
    name: { vi: "Polo Premium Navy", en: "Navy Piqué Polo" },
    shortDesc: {
      vi: "Áo polo dệt mắt cáo tổ ong 220 GSM thoáng khí, đứng cổ áo suốt ngày dài.",
      en: "Breathable 220 GSM honeycomb cotton piqué polo engineered to hold a crisp collar all day.",
    },
    description: {
      vi: "Thiết kế Polo Premium Navy thuộc bộ sưu tập Minh Tiến 2026. Vải dệt mắt cáo tổ ong 220 GSM thoáng mát, đường may đơn kim sắc nét, giữ phom ổn định sau nhiều lần giặt.",
      en: "Crafted for the Minh Tien 2026 collection in structured 220 GSM honeycomb piqué cotton. Single-needle tailoring, clean placket lines, and lasting collar shape wash after wash.",
    },
    material: {
      vi: "Cotton Piqué tổ ong 65/35 · 220 GSM",
      en: "65/35 Honeycomb Cotton Piqué · 220 GSM",
    },
  },
  "polo-aircool-trang": {
    name: { vi: "Polo AirCool Trắng", en: "Ivory AirCool Polo" },
    shortDesc: {
      vi: "Chất vải AirCool Piqué mềm nhẹ, giải nhiệt nhanh cho ngày năng động.",
      en: "Feather-light AirCool piqué knit tailored for crisp summer poise and quick moisture release.",
    },
    description: {
      vi: "Polo AirCool Trắng mang lại cảm giác nhẹ thoáng và thanh lịch. Phom regular chuẩn tỷ lệ nam giới Việt, dễ phối cùng quần tây ống rộng hay chinos công sở.",
      en: "The Ivory AirCool Polo combines breathable 210 GSM piqué knit with a refined regular fit—effortless from weekday tailoring to weekend leisure.",
    },
    material: {
      vi: "Cotton AirCool Piqué · 210 GSM",
      en: "AirCool Cotton Piqué · 210 GSM",
    },
  },
  "so-mi-oxford-xanh": {
    name: { vi: "Sơ Mi Oxford Xanh", en: "Sky Oxford Shirt" },
    shortDesc: {
      vi: "Sơ mi dệt rổ Oxford 100% cotton chải kỹ, ít nhăn và đứng phom cổ điển.",
      en: "100% combed long-staple cotton basketweave Oxford with an architectural button-down collar.",
    },
    description: {
      vi: "Sơ Mi Oxford Xanh được cắt may từ cotton sợi dài chải kỹ 175 GSM. Bề mặt vải dệt rổ mịn lì, chống nhăn nhẹ và giữ đứng chân cổ chuẩn mực công sở.",
      en: "Tailored from 175 GSM long-staple combed cotton Oxford. Fine basketweave texture with an easy-care matte finish and softly rolled collar stand.",
    },
    material: {
      vi: "100% Cotton Oxford chải kỹ · 175 GSM",
      en: "100% Combed Cotton Oxford · 175 GSM",
    },
  },
  "so-mi-linen-be": {
    name: { vi: "Sơ Mi Linen Be", en: "Sand Linen Shirt" },
    shortDesc: {
      vi: "Vải lanh Bỉ xử lý giặt enzyme mềm rũ tự nhiên, mát dịu khí hậu nhiệt đới.",
      en: "Enzyme-washed European flax linen with natural slub texture built for tropical daylight.",
    },
    description: {
      vi: "Sơ Mi Linen Be sử dụng 100% sợi lanh châu Âu 165 GSM xử lý enzyme giúp sợi vải mềm mại ngay từ lần mặc đầu tiên, thoáng khí vượt trội và giàu chiều sâu tự nhiên.",
      en: "Cut from 100% European flax linen at 165 GSM, enzyme-washed for supple drape from the very first wear while preserving organic slub character.",
    },
    material: {
      vi: "100% Lanh Bỉ giặt enzyme · 165 GSM",
      en: "100% Enzyme-Washed Belgian Linen · 165 GSM",
    },
  },
  "ao-thun-heavyweight-den": {
    name: { vi: "Áo Thun Heavyweight Đen", en: "Heavyweight Black Tee" },
    shortDesc: {
      vi: "Áo thun cotton compact 240 GSM dày dặn, phom boxy đứng dáng không xù lông.",
      en: "Dense 240 GSM double-mercerized compact cotton jersey cut in a clean boxy silhouette.",
    },
    description: {
      vi: "Áo Thun Heavyweight Đen dệt từ 100% cotton compact chải kỹ 240 GSM xử lý double-mercerized cho bề mặt phẳng mịn, dày tay, cổ bo dày giữ nếp bền bỉ.",
      en: "Knitted from 240 GSM double-mercerized compact cotton with a substantial handfeel, zero-pilling matte surface, and thick stay-flat ribbed collar.",
    },
    material: {
      vi: "100% Cotton Compact dày · 240 GSM",
      en: "100% Heavyweight Compact Cotton · 240 GSM",
    },
  },
  "ao-thun-graphic-saigon": {
    name: { vi: "Áo Thun Graphic Saigon", en: "Saigon Graphic Tee" },
    shortDesc: {
      vi: "Họa tiết bản vẽ kiến trúc Sài Gòn tối giản trên nền cotton dày 240 GSM.",
      en: "Minimalist monochrome Saigon architectural blueprint print on warm ivory 240 GSM cotton.",
    },
    description: {
      vi: "Áo Thun Graphic Saigon kết hợp đường nét đồ họa kiến trúc tinh giản trên nền vải cotton compact 240 GSM màu trắng kem ấm, cân bằng giữa nghệ thuật đô thị và sự tinh tế.",
      en: "Featuring a fine-line architectural facade study printed on warm ivory 240 GSM compact cotton jersey—understated urban graphic craftsmanship.",
    },
    material: {
      vi: "100% Cotton Compact in kỹ thuật số · 240 GSM",
      en: "100% Compact Cotton Jersey · 240 GSM",
    },
  },
  "sweatshirt-french-terry": {
    name: { vi: "Sweatshirt French Terry", en: "French Terry Sweatshirt" },
    shortDesc: {
      vi: "Áo nỉ chân cua 340 GSM tay raglan gọn vai, giữ ấm nhẹ và cực kỳ đứng phom.",
      en: "340 GSM loopback French terry raglan crewneck with sculpted rib cuffs and breathable warmth.",
    },
    description: {
      vi: "Sweatshirt French Terry sử dụng chất nỉ chân cua cotton 340 GSM thoáng khí không bí nóng, đường may vai raglan linh hoạt cùng bo cổ và gấu dệt dày chắc chắn.",
      en: "Crafted from 340 GSM loopback cotton French terry with clean raglan shoulder seams and dense ribbed trims that hold architectural structure.",
    },
    material: {
      vi: "Nỉ chân cua Cotton French Terry · 340 GSM",
      en: "Loopback Cotton French Terry · 340 GSM",
    },
  },
  "hoodie-zip-oversize": {
    name: { vi: "Hoodie Zip Oversize", en: "Oversized Zip Hoodie" },
    shortDesc: {
      vi: "Áo khoác nỉ có mũ 380 GSM khóa kéo kim loại xám chì, phom rộng hiện đại.",
      en: "Heavyweight 380 GSM brushed fleece zip hoodie finished with gunmetal hardware and double-layer hood.",
    },
    description: {
      vi: "Hoodie Zip Oversize được may từ nỉ bông dày 380 GSM mềm ấm, khóa kéo kim loại xám chì trơn mượt, mũ hai lớp đứng phom và túi xẻ cạnh gọn gàng.",
      en: "Cut in a relaxed architectural drape from 380 GSM heavyweight fleece with full-length gunmetal zipper, structured double-layer hood, and clean welt pockets.",
    },
    material: {
      vi: "Nỉ bông Cotton dày cao cấp · 380 GSM",
      en: "Heavyweight Brushed Cotton Fleece · 380 GSM",
    },
  },
  "ao-khoac-bomber-olive": {
    name: { vi: "Áo Khoác Bomber Olive", en: "Olive Bomber Jacket" },
    shortDesc: {
      vi: "Áo khoác bomber vải kaki chéo 310 GSM sắc xanh ô-liu, khóa kéo tối giản.",
      en: "Structured 310 GSM olive cotton twill bomber jacket with matte tonal ribbing and clean zip front.",
    },
    description: {
      vi: "Áo Khoác Bomber Olive mang cấu trúc vai sắc nét từ vải twill dệt chéo 310 GSM cản gió nhẹ, lót trong thoáng mịn, lý tưởng cho phối lớp từ công sở đến buổi tối.",
      en: "Tailored from wind-resistant 310 GSM structured cotton twill in muted olive, finished with tonal ribbed trims and smooth interior lining for effortless layering.",
    },
    material: {
      vi: "Vải Twill dệt chéo đứng phom · 310 GSM",
      en: "Structured Cotton Twill · 310 GSM",
    },
  },
  "quan-wide-leg-den": {
    name: { vi: "Quần Wide-leg Đen", en: "Black Wide-Leg Trousers" },
    shortDesc: {
      vi: "Quần tây ống rộng xếp ly đôi rũ thẳng tự nhiên, tôn dáng và thoải mái cả ngày.",
      en: "Double-pleated tailored wide-leg trousers in fluid matte black suiting wool-blend.",
    },
    description: {
      vi: "Quần Wide-leg Đen được cắt may tỉ mỉ với hai ly xếp sâu phía trước tạo độ rũ thẳng kiến trúc, cạp gọn tinh tế, dễ kết hợp cùng polo, sơ mi hay áo khoác bomber.",
      en: "Architectural double-pleated wide-leg trousers cut for a clean vertical drape, tailored waistband, and effortless pairing with polos, Oxfords, and outerwear.",
    },
    material: {
      vi: "Vải tây cao cấp ít nhăn · 280 GSM",
      en: "Crease-Resistant Tailored Suiting · 280 GSM",
    },
  },
  "mu-bucket-canvas": {
    name: { vi: "Mũ Bucket Canvas", en: "Canvas Bucket Hat" },
    shortDesc: {
      vi: "Mũ bucket vải bố cotton dày dặn giữ vành chuẩn, đường may tinh gọn.",
      en: "Structured heavyweight cotton canvas bucket hat with clean tonal topstitching.",
    },
    description: {
      vi: "Mũ Bucket Canvas chế tác từ vải bố cotton dệt chắc chắn, vành mũ giữ phom tự nhiên và lớp lót cotton thấm hút tốt cho những ngày di chuyển ngoài trời.",
      en: "Crafted from tightly woven cotton canvas with reinforced brim stitching and breathable cotton sweatband for everyday sun protection.",
    },
    material: {
      vi: "100% Vải bố Cotton Canvas · 360 GSM",
      en: "100% Heavyweight Cotton Canvas · 360 GSM",
    },
  },
  "tui-tote-daily": {
    name: { vi: "Túi Tote Daily", en: "Daily Atelier Tote" },
    shortDesc: {
      vi: "Túi tote vải canvas 16oz dày đứng phom, đựng vừa laptop 15 inch và vật dụng hằng ngày.",
      en: "Architectural 16oz heavyweight canvas tote proportioned for a 15-inch laptop and daily essentials.",
    },
    description: {
      vi: "Túi Tote Daily bằng vải canvas 16oz đen tuyền đứng dáng tự nhiên, quai cầm gia cố hai lớp chịu lực tốt, ngăn trong gọn gàng cho công việc và di chuyển hằng ngày.",
      en: "Constructed in self-standing 16oz matte black cotton canvas with reinforced webbing handles and organized interior pocketing for daily commuting.",
    },
    material: {
      vi: "100% Cotton Canvas dày 16oz",
      en: "100% Heavyweight 16oz Cotton Canvas",
    },
  },
};

const CATEGORY_TRANSLATIONS: Array<{ keys: string[]; vi: string; en: string }> = [
  { keys: ["phu-kien", "phụ kiện", "accessories", "accessory"], vi: "Phụ Kiện", en: "Accessories" },
  { keys: ["quan", "quần", "trousers", "pants"], vi: "Quần", en: "Trousers" },
  { keys: ["ao-khoac", "áo khoác", "outerwear", "jacket", "jackets"], vi: "Áo Khoác", en: "Outerwear" },
  { keys: ["ao-polo", "áo polo", "polo", "polo shirts"], vi: "Áo Polo", en: "Polo Shirts" },
  { keys: ["ao-so-mi", "áo sơ mi", "sơ mi", "shirt", "shirts", "dress shirts"], vi: "Áo Sơ Mi", en: "Dress Shirts" },
  { keys: ["ao-thun", "áo thun", "t-shirt", "t-shirts", "tees"], vi: "Áo Thun", en: "T-Shirts" },
  { keys: ["sweatshirt-hoodie", "sweatshirt & hoodie", "sweatshirt", "áo nỉ & hoodie", "sweatshirts & hoodies"], vi: "Áo Nỉ & Hoodie", en: "Sweatshirts & Hoodies" },
  { keys: ["ao-co-co", "áo có cổ", "collared"], vi: "Áo Có Cổ", en: "Collared" },
  { keys: ["ao-co-tron", "áo cổ tròn", "round-neck", "roundneck"], vi: "Áo Cổ Tròn", en: "Round-Neck" },
  { keys: ["nam", "thời trang nam", "menswear"], vi: "Thời Trang Nam", en: "Menswear" },
  { keys: ["nu", "thời trang nữ", "womenswear"], vi: "Thời Trang Nữ", en: "Womenswear" },
  { keys: ["phoi-do", "phối đồ", "styling"], vi: "Phối Đồ", en: "Styling" },
  { keys: ["huong-dan-size", "hướng dẫn size", "size guide"], vi: "Hướng Dẫn Size", en: "Size Guide" },
];

const COLOR_TRANSLATIONS: Array<{ keys: string[]; vi: string; en: string }> = [
  { keys: ["đen tuyền", "obsidian"], vi: "Đen Tuyền", en: "Obsidian" },
  { keys: ["đen", "black"], vi: "Đen", en: "Black" },
  { keys: ["trắng kem", "warm ivory", "cream"], vi: "Trắng Kem", en: "Warm Ivory" },
  { keys: ["trắng ngà", "ivory"], vi: "Trắng Ngà", en: "Ivory" },
  { keys: ["trắng", "white"], vi: "Trắng", en: "White" },
  { keys: ["xanh navy", "navy", "navy blue"], vi: "Xanh Navy", en: "Navy Blue" },
  { keys: ["xanh nhạt", "sky blue"], vi: "Xanh Nhạt", en: "Sky Blue" },
  { keys: ["xám melange", "heather grey", "heather gray"], vi: "Xám Melange", en: "Heather Grey" },
  { keys: ["xám than", "charcoal"], vi: "Xám Than", en: "Charcoal" },
  { keys: ["xám", "grey", "gray"], vi: "Xám", en: "Grey" },
  { keys: ["be cát", "sand beige", "sand"], vi: "Be Cát", en: "Sand Beige" },
  { keys: ["olive", "xanh rêu", "rêu"], vi: "Xanh Ô-liu", en: "Olive" },
  { keys: ["đồng cổ", "antique bronze", "bronze"], vi: "Đồng Cổ", en: "Antique Bronze" },
];

const BLOG_TRANSLATIONS: Record<
  string,
  { title: LocalizedText; excerpt: LocalizedText; tag: LocalizedText }
> = {
  "cach-chon-size-ao-polo": {
    title: {
      vi: "Cách chọn size áo polo chuẩn phom",
      en: "How to Choose the Exact Polo Fit",
    },
    excerpt: {
      vi: "Đo vai, ngực và chiều dài áo chỉ trong 3 phút để chọn phom đứng dáng.",
      en: "Measure shoulder, chest, and length in three minutes for a sharp architectural drape.",
    },
    tag: { vi: "Hướng dẫn size", en: "Size Guide" },
  },
  "5-outfit-di-lam-mua-he": {
    title: {
      vi: "5 bản phối công sở mùa hè tối giản",
      en: "Five Minimalist Summer Office Silhouettes",
    },
    excerpt: {
      vi: "Kết hợp polo, sơ mi linen và quần ống rộng cho tuần làm việc nhẹ thoáng.",
      en: "Pairing piqué polos, Belgian linen shirts, and wide-leg trousers for warm workdays.",
    },
    tag: { vi: "Phối đồ", en: "Styling" },
  },
  "bao-quan-ao-thun-heavyweight": {
    title: {
      vi: "Bí quyết bảo quản áo thun cotton 240 GSM",
      en: "Caring for 240 GSM Heavyweight Cotton",
    },
    excerpt: {
      vi: "Giặt lạnh và phơi đúng kỹ thuật để giữ độ dày và sắc đen bền bỉ.",
      en: "Cold-wash and flat-dry rituals to preserve dense jersey weight and collar structure.",
    },
    tag: { vi: "Chăm sóc vải", en: "Fabric Care" },
  },
};

const FABRIC_TRANSLATIONS: Record<
  string,
  { name: LocalizedText; spec: LocalizedText; description: LocalizedText; weaveLabel: LocalizedText }
> = {
  pique: {
    name: { vi: "Cotton Piqué Tổ Ong", en: "Honeycomb Cotton Piqué" },
    spec: {
      vi: "65% Cotton chải kỹ · 35% Micro-Poly · Dệt mắt cáo thoáng khí",
      en: "65% Combed Cotton · 35% Micro-Poly · Structured Breathable Mesh",
    },
    description: {
      vi: "Dệt mắt cáo tổ ong thoáng khí cao, giữ phom cổ áo đứng sắc nét suốt cả ngày và hạn chế nhăn khi di chuyển.",
      en: "Airy honeycomb knit engineered for crisp all-day collar structure, natural breathability, and crease resistance on the move.",
    },
    weaveLabel: { vi: "Dệt Tổ Ong", en: "Honeycomb Mesh" },
  },
  oxford: {
    name: { vi: "Cotton Oxford Chải Kỹ", en: "Combed Cotton Oxford" },
    spec: {
      vi: "100% Cotton sợi dài · Dệt rổ cổ điển · Ít nhăn dễ ủi",
      en: "100% Long-Staple Cotton · Classic Basketweave · Easy-Care Finish",
    },
    description: {
      vi: "Cấu trúc dệt rổ Oxford dày dặn vừa phải, bề mặt mịn lì sang trọng và giữ nếp cổ sơ mi chuẩn may đo.",
      en: "Substantial two-ply basketweave with a smooth matte surface that holds a tailored shirt collar with effortless refinement.",
    },
    weaveLabel: { vi: "Dệt Rổ 2 Lớp", en: "2-Ply Basketweave" },
  },
  compact: {
    name: { vi: "Cotton Compact Dày 240 GSM", en: "Heavyweight Compact Jersey" },
    spec: {
      vi: "100% Cotton chải kỹ mật độ cao · Xử lý Mercerized kép · Chống xù lông",
      en: "100% Compact Combed Cotton · Double-Mercerized · Zero-Pilling",
    },
    description: {
      vi: "Sợi cotton chải kỹ mật độ cao cho độ rũ nặng tay, bề mặt phẳng mịn không xù lông và giữ phom boxy sau nhiều lần giặt.",
      en: "High-density combed cotton yarn treated with double mercerization for a weighty architectural drape, silky finish, and zero pilling.",
    },
    weaveLabel: { vi: "Xử Lý Bóng Kép", en: "Double Mercerized" },
  },
  linen: {
    name: { vi: "Lanh Bỉ Giặt Enzyme", en: "Belgian Slub Linen" },
    spec: {
      vi: "100% Sợi lanh châu Âu · Giặt mềm Enzyme · Vân sợi tự nhiên",
      en: "100% European Flax Linen · Enzyme Washed · Natural Slub Texture",
    },
    description: {
      vi: "Sợi lanh Bỉ xử lý giặt enzyme mềm rũ tự nhiên, vân sợi slub đặc trưng giúp giải nhiệt nhanh trong khí hậu nhiệt đới.",
      en: "European flax fibers enzyme-washed for supple drape and organic slub texture that cools rapidly in warm climates.",
    },
    weaveLabel: { vi: "Lanh Châu Âu", en: "European Slub" },
  },
};

export function localizeProductName(
  slug: string | undefined | null,
  fallback: string,
  locale: string
): string {
  const key = slug?.trim().toLowerCase();
  const hit = key ? PRODUCT_TRANSLATIONS[key] : undefined;
  if (hit) return locale === "en" ? hit.name.en : hit.name.vi;
  return fallback;
}

export function localizeProductShortDesc(
  slug: string | undefined | null,
  fallback: string | null | undefined,
  locale: string
): string {
  const key = slug?.trim().toLowerCase();
  const hit = key ? PRODUCT_TRANSLATIONS[key] : undefined;
  if (hit) return locale === "en" ? hit.shortDesc.en : hit.shortDesc.vi;
  return fallback ?? "";
}

export function localizeProductDescription(
  slug: string | undefined | null,
  fallback: string | null | undefined,
  locale: string
): string {
  const key = slug?.trim().toLowerCase();
  const hit = key ? PRODUCT_TRANSLATIONS[key] : undefined;
  if (hit) return locale === "en" ? hit.description.en : hit.description.vi;
  return fallback ?? "";
}

export function localizeProductMaterial(
  slug: string | undefined | null,
  fallback: string | null | undefined,
  locale: string
): string {
  const key = slug?.trim().toLowerCase();
  const hit = key ? PRODUCT_TRANSLATIONS[key] : undefined;
  if (hit) return locale === "en" ? hit.material.en : hit.material.vi;
  return fallback ?? "";
}

export function localizeCategoryName(
  raw: string | undefined | null,
  locale: string
): string {
  const cleaned = raw?.trim();
  if (!cleaned) return locale === "en" ? "Menswear" : "Thời Trang Nam";
  const lower = cleaned.toLowerCase();
  const hit = CATEGORY_TRANSLATIONS.find((entry) =>
    entry.keys.some((k) => k === lower)
  );
  if (hit) return locale === "en" ? hit.en : hit.vi;
  return cleaned;
}

export function localizeColorName(
  raw: string | undefined | null,
  locale: string
): string {
  const cleaned = raw?.trim();
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  const hit = COLOR_TRANSLATIONS.find((entry) =>
    entry.keys.some((k) => k === lower)
  );
  if (hit) return locale === "en" ? hit.en : hit.vi;
  return cleaned;
}

export function localizeFabricMacro(
  id: string,
  fallback: { name: string; spec: string; description: string; weaveLabel?: string },
  locale: string
) {
  const hit = FABRIC_TRANSLATIONS[id];
  if (!hit) {
    return {
      name: fallback.name,
      spec: fallback.spec,
      description: fallback.description,
      weaveLabel: fallback.weaveLabel ?? "",
    };
  }
  const isEn = locale === "en";
  return {
    name: isEn ? hit.name.en : hit.name.vi,
    spec: isEn ? hit.spec.en : hit.spec.vi,
    description: isEn ? hit.description.en : hit.description.vi,
    weaveLabel: isEn ? hit.weaveLabel.en : hit.weaveLabel.vi,
  };
}

export function localizeBlogEntry(
  slug: string,
  fallback: { title: string; excerpt: string; tag: string },
  locale: string
) {
  const hit = BLOG_TRANSLATIONS[slug];
  if (!hit) {
    return {
      title: fallback.title,
      excerpt: fallback.excerpt,
      tag: localizeCategoryName(fallback.tag, locale),
    };
  }
  const isEn = locale === "en";
  return {
    title: isEn ? hit.title.en : hit.title.vi,
    excerpt: isEn ? hit.excerpt.en : hit.excerpt.vi,
    tag: isEn ? hit.tag.en : hit.tag.vi,
  };
}

export function localizeFlashSaleTitle(raw: string | undefined | null, locale: string): string {
  const cleaned = raw?.trim() ?? "";
  if (!cleaned || /test|race condition|flash sale 12h/i.test(cleaned)) {
    return locale === "en" ? "Private 12-Hour Flash Sale" : "Ưu Đãi Giờ Vàng 12 Giờ";
  }
  return cleaned;
}

const REVIEW_TRANSLATIONS: Array<{
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}> = [
  {
    titleVi: "Form rất đẹp",
    titleEn: "Impeccable Tailored Fit",
    contentVi: "Vải polo dày vừa, mặc đi làm lịch sự.",
    contentEn:
      "Balanced mid-weight piqué fabric with a crisp collar—effortlessly sharp for office wear.",
  },
  {
    titleVi: "Áo dày dặn",
    titleEn: "Substantial 240 GSM Weight",
    contentVi: "Màu đen đẹp, cổ hơi ôm nhưng ổn.",
    contentEn:
      "Deep matte black tone with weighty jersey handfeel; neckline sits neatly structured.",
  },
  {
    titleVi: "Sơ mi công sở tốt",
    titleEn: "Refined Workday Oxford",
    contentVi: "Ít nhăn, đường may sạch.",
    contentEn: "Minimal creasing through the day with clean, tight single-needle stitching.",
  },
  {
    titleVi: "Bomber chắc chắn",
    titleEn: "Structured Evening Bomber",
    contentVi: "Dày, hợp đi tối, giao nhanh.",
    contentEn:
      "Solid structured twill weight, ideal for cool evening layering, and prompt delivery.",
  },
  {
    titleVi: "Chờ duyệt",
    titleEn: "Pending Review",
    contentVi: "Review mẫu chưa duyệt để test admin.",
    contentEn: "Sample review awaiting moderation.",
  },
];

export function localizeReview(
  review: { title?: string | null; content: string },
  locale: string
): { title?: string | null; content: string } {
  if (locale !== "en") return review;
  const normTitle = (review.title ?? "").trim().toLowerCase();
  const normContent = review.content.trim().toLowerCase();
  const hit = REVIEW_TRANSLATIONS.find(
    (entry) =>
      (normTitle && entry.titleVi.toLowerCase() === normTitle) ||
      entry.contentVi.toLowerCase() === normContent
  );
  if (!hit) return review;
  return {
    title: review.title ? hit.titleEn : review.title,
    content: hit.contentEn,
  };
}

const EN_SEARCH_ALIAS_MAP: Array<[RegExp, string]> = [
  [/\boxford\s*shirt\b/i, "oxford"],
  [/\blinen\s*shirt\b/i, "linen"],
  [/\bpolo\s*piqu[eé]\b/i, "polo"],
  [/\bheavyweight\s*tee\b/i, "heavyweight"],
  [/\bbomber\s*jacket\b/i, "bomber"],
  [/\bzip\s*hoodie\b/i, "hoodie"],
  [/\bwide[-\s]*leg\s*trousers?\b/i, "wide-leg"],
  [/\btrousers?\b/i, "quần"],
  [/\bpants?\b/i, "quần"],
  [/\bbucket\s*hat\b/i, "bucket"],
  [/\btote\s*bag\b/i, "tote"],
  [/\bshirt\b/i, "sơ mi"],
  [/\btee\b/i, "áo thun"],
  [/\bjacket\b/i, "áo khoác"],
];

/**
 * Translates common English search terms to tokens indexed in the backend catalog
 * so English search queries and trending pills return live matches cleanly.
 */
export function normalizeSearchQueryForApi(query: string): string {
  const trimmed = query.trim();
  for (const [pattern, mapped] of EN_SEARCH_ALIAS_MAP) {
    if (pattern.test(trimmed)) return mapped;
  }
  return trimmed;
}
