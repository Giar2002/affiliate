"use client";

import { useState } from "react";
import Image from "next/image";
import {
    type Product,
    formatPrice,
    formatNumber,
    getDiscountPercentage,
    platformNames,
} from "@/lib/dummy-data";
import { Star, ShoppingCart, Share2, Check, Home, Leaf, Recycle, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { PromoTimer } from "./promo-timer";
import { VideoPopup } from "./video-popup";

const featureIcons = [Leaf, Home, Recycle, Heart];

export function LandingLifestyle({ product }: { product: any }) {
    const [currentImage, setCurrentImage] = useState(0);
    const [showCopied, setShowCopied] = useState(false);

    // Build custom overrides
    const config = product.ad_config || {};
    const headline = config.headline || product.name;
    const subHeadline = config.subHeadline || "";
    const description = config.description || product.description;
    const ctaText = config.ctaText || "Dapatkan Sekarang";
    const primaryColor = config.primaryColor || "#6b7c5e"; // olive green
    const videoUrl = config.customVideoUrl || "";
    const promoEndTime = config.promoEndTime || "";

    const displayPrice = config.customPrice || product.price;
    const originalPriceSafe = product.original_price || product.originalPrice;
    const displayOriginalPrice = config.customOriginalPrice || originalPriceSafe;

    const mediaUrlsSafe = product.media_urls || product.mediaUrls || [];
    const displayMediaUrls = config.customImage ? [config.customImage, ...mediaUrlsSafe] : mediaUrlsSafe;
    const displayAffiliateUrl = config.customAffiliateUrl || product.affiliate_url || product.affiliateUrl;

    const discount = getDiscountPercentage(displayPrice, displayOriginalPrice);

    const handleCTA = () => {
        try {
            const body = JSON.stringify({ product_id: product.id, source_platform: "ad_landing" });
            if (navigator.sendBeacon) {
                navigator.sendBeacon("/api/analytics/click", new Blob([body], { type: "application/json" }));
            } else {
                fetch("/api/analytics/click", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
            }
        } catch { /* ignore */ }
        window.open(displayAffiliateUrl, "_blank");
    };
    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-[#faf8f4] selection:bg-amber-200/40">
            {/* Organic blob decorations */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-[60%_40%_30%_70%/60%_30%_70%_40%] bg-[#e8dfd3]/30 blur-xl" />
                <div className="absolute bottom-20 -left-20 w-56 h-56 rounded-[30%_70%_70%_30%/30%_30%_70%_70%] bg-[#d4c9a8]/20 blur-xl" />
            </div>

            <div className="relative z-10 max-w-lg mx-auto px-5 py-10 md:py-16">
                {/* Badge */}
                {discount > 0 && (
                    <div className="text-center mb-8">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 text-white text-xs font-medium rounded-full shadow-sm" style={{ backgroundColor: primaryColor }}>
                            <Leaf className="w-3.5 h-3.5" />
                            Hemat {discount}% — {subHeadline || "Penawaran Spesial"}
                        </span>
                    </div>
                )}

                {/* Product Image — Soft rounded */}
                <div className="relative mb-8">
                    <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-lg shadow-amber-900/5">
                        <Image
                            src={displayMediaUrls[currentImage] || ""}
                            alt={headline}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                    {/* Warm shadow */}
                    <div className="absolute -bottom-4 left-8 right-8 h-8 bg-amber-900/5 blur-xl rounded-full" />
                </div>

                {/* Image Dots */}
                {displayMediaUrls.length > 1 && (
                    <div className="flex justify-center gap-2.5 mb-8 flex-wrap">
                        {displayMediaUrls.slice(0, 4).map((url: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={cn(
                                    "relative w-14 h-14 rounded-2xl overflow-hidden transition-all border-2",
                                    currentImage === i
                                        ? "shadow-md"
                                        : "border-transparent opacity-50 hover:opacity-80"
                                )}
                                style={{ borderColor: currentImage === i ? primaryColor : undefined }}
                            >
                                <Image src={url} alt="" fill className="object-cover" />
                            </button>
                        ))}
                    </div>
                )}

                {/* Title & Description */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-[#3d3528] leading-snug mb-3">
                        {headline}
                    </h1>
                    <p className="text-sm text-[#8a7e6b] leading-relaxed max-w-sm mx-auto whitespace-pre-wrap">
                        {description}
                    </p>
                </div>

                {/* Rating */}
                <div className="flex items-center justify-center gap-3 mb-8 text-sm">
                    <div className="flex items-center gap-1">
                        {[...Array(5)].map((_: any, i: number) => (
                            <Star
                                key={i}
                                className={cn(
                                    "w-4 h-4",
                                    i < Math.floor(product.rating)
                                        ? "fill-current text-current"
                                        : "fill-[#e8dfd3] text-[#e8dfd3]"
                                )}
                                style={{ color: i < Math.floor(product.rating) ? primaryColor : undefined }}
                            />
                        ))}
                    </div>
                    <span className="text-[#8a7e6b] font-medium">{product.rating}</span>
                    <span className="text-[#d4c9a8]">·</span>
                    <span className="text-[#8a7e6b]">{formatNumber(product.sold)} terjual</span>
                </div>

                {/* Feature Cards */}
                {product.highlights && (
                    <div className="grid grid-cols-2 gap-3 mb-8">
                        {product.highlights.map((h: string, i: number) => {
                            const Icon = featureIcons[i % featureIcons.length];
                            return (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#e8dfd3] shadow-sm"
                                >
                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                                        <Icon className="w-4 h-4" style={{ color: primaryColor }} />
                                    </div>
                                    <span className="text-xs font-medium text-[#5a5040] leading-tight">{h}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {/* Custom Additions */}
                {promoEndTime && (
                    <div className="mb-8">
                        <PromoTimer endTime={promoEndTime} primaryColor={primaryColor} />
                    </div>
                )}
                {videoUrl && (
                    <div className="mb-8">
                        <VideoPopup videoUrl={videoUrl} primaryColor={primaryColor} />
                    </div>
                )}

                {/* Price */}
                <div className="bg-white rounded-3xl p-6 border border-[#e8dfd3] shadow-sm mb-8">
                    <div className="text-center">
                        <p className="text-xs text-[#b8a88a] font-medium uppercase tracking-wider mb-2">
                            Harga Spesial
                        </p>
                        <div className="flex items-baseline justify-center gap-3">
                            <span className="text-3xl font-bold" style={{ color: primaryColor }}>
                                {formatPrice(displayPrice)}
                            </span>
                            {displayOriginalPrice && (
                                <span className="text-base text-[#c4b899] line-through">
                                    {formatPrice(displayOriginalPrice)}
                                </span>
                            )}
                        </div>
                        {discount > 0 && (
                            <p className="text-xs font-medium mt-1" style={{ color: primaryColor }}>
                                Hemat {formatPrice((displayOriginalPrice || 0) - displayPrice)}
                            </p>
                        )}
                    </div>
                </div>

                {/* Platform */}
                <div className="text-center mb-6">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#e8dfd3] text-xs text-[#8a7e6b]">
                        Tersedia di {platformNames[product.platform]}
                    </span>
                </div>

                {/* CTA */}
                <div className="space-y-3 mb-24 md:mb-0">
                    <button
                        onClick={handleCTA}
                        className="w-full py-4 text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {ctaText}
                    </button>
                    <button
                        onClick={handleShare}
                        className="w-full py-3 border border-[#e8dfd3] hover:border-[#d4c9a8] text-[#8a7e6b] hover:text-[#5a5040] text-sm rounded-full flex items-center justify-center gap-2 transition-all bg-white"
                    >
                        {showCopied ? (
                            <>
                                <Check className="w-4 h-4 text-[#6b7c5e]" />
                                Link Tersalin!
                            </>
                        ) : (
                            <>
                                <Share2 className="w-4 h-4" />
                                Bagikan
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-4 bg-[#faf8f4]/95 backdrop-blur-xl border-t border-[#e8dfd3] z-50">
                <button
                    onClick={handleCTA}
                    className="w-full py-3.5 text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                >
                    <ShoppingCart className="w-4 h-4" />
                    Beli — {formatPrice(displayPrice)}
                </button>
            </div>
        </div>
    );
}
