export type ProductCategory = "fashion" | "beauty" | "elektronik" | "olahraga" | "rumah-tangga";

export const categoryLabels: Record<ProductCategory, string> = {
  fashion: "Fashion & Aksesoris",
  beauty: "Beauty & Skincare",
  elektronik: "Elektronik & Gadget",
  olahraga: "Olahraga & Fitness",
  "rumah-tangga": "Rumah Tangga",
};

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  mediaUrls: string[];
  affiliateUrl: string;
  platform: "shopee" | "tokopedia" | "tiktok";
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  sold: number;
  highlights?: string[];
  themeConfig: {
    primaryColor: string;
    layout: "standard" | "hero" | "minimal";
    fontFamily: string;
  };
  createdAt: string;
  totalClicks: number;
}

export interface ClickAnalytic {
  id: string;
  productId: string;
  clickedAt: string;
  sourcePlatform: string;
}

export interface DailyClick {
  date: string;
  clicks: number;
}

export const platformColors: Record<string, string> = {
  shopee: "#EE4D2D",
  tokopedia: "#42B549",
  tiktok: "#010101",
};

export const platformNames: Record<string, string> = {
  shopee: "Shopee",
  tokopedia: "Tokopedia",
  tiktok: "TikTok Shop",
};

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function getDiscountPercentage(price: number, originalPrice?: number): number {
  if (!originalPrice) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/**
 * Normalize a raw product from the Supabase API (snake_case) to the
 * frontend Product type (camelCase). Safe to call with either format.
 */
export function normalizeProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || "",
    price: p.price || 0,
    originalPrice: p.original_price ?? p.originalPrice ?? undefined,
    affiliateUrl: p.affiliate_url || p.affiliateUrl || "",
    mediaUrls: p.media_urls || p.mediaUrls || [],
    platform: p.platform || "shopee",
    category: p.category || "fashion",
    totalClicks: p.total_clicks ?? p.totalClicks ?? 0,
    rating: p.rating ?? 4.5,
    sold: p.sold ?? 0,
    highlights: p.highlights || [],
    themeConfig: p.theme_config || p.themeConfig || {
      primaryColor: "#8b5cf6",
      layout: "standard",
      fontFamily: "Inter",
    },
    createdAt: p.created_at || p.createdAt || new Date().toISOString(),
  };
}
