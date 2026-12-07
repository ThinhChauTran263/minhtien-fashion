"use client";

import { createContext, useContext } from "react";

export type CampaignThemeKey =
  | "classic"
  | "tet"
  | "valentine"
  | "womens-day"
  | "reunification"
  | "black-friday"
  | "christmas"
  | "spring"
  | "summer"
  | "autumn"
  | "winter";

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

export interface ActiveCampaignDTO {
  id?: string;
  slug: string;
  themeKey: CampaignThemeKey;
  nameVi: string;
  nameEn: string;
  ribbonTextVi?: string | null;
  ribbonTextEn?: string | null;
  ribbonLink?: string | null;
  curtainSubVi?: string | null;
  curtainSubEn?: string | null;
  heroOverlineVi?: string | null;
  heroOverlineEn?: string | null;
  heroBadgeVi?: string | null;
  heroBadgeEn?: string | null;
  heroImageDesktop?: string | null;
  heroImageMobile?: string | null;
  voucherCode?: string | null;
  ambientEffect: string;
  customAudio?: CampaignAudioConfigDTO | null;
}

export const DEFAULT_CAMPAIGN: ActiveCampaignDTO = {
  slug: "classic",
  themeKey: "classic",
  nameVi: "Maison Classic",
  nameEn: "Maison Classic",
  ribbonTextVi: "MIỄN PHÍ GIAO HÀNG ĐƠN TỪ 500.000₫ · Đổi trả 7 ngày & Thêu tên miễn phí",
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
};

const CampaignContext = createContext<ActiveCampaignDTO>(DEFAULT_CAMPAIGN);

export function CampaignProvider({
  campaign,
  children,
}: {
  campaign?: ActiveCampaignDTO | null;
  children: React.ReactNode;
}) {
  return (
    <CampaignContext.Provider value={campaign ?? DEFAULT_CAMPAIGN}>
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaign() {
  return useContext(CampaignContext);
}
