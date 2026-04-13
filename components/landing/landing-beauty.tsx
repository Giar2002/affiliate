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
import { Star, ShoppingCart, Share2, Check, Sparkles, Droplets, Leaf, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { PromoTimer } from "./promo-timer";
import { VideoPopup } from "./video-popup";

const benefitIcons = [Sparkles, Droplets, Leaf, Heart];

export function LandingBeauty({ product }: { product: any }) {
    const [currentImage, setCurrentImage] = useState(0);
    const [showCopied, setShowCopied] = useState(false);

    // Build custom overrides
    const config = product.ad_config || {};
    const headline = config.headline || product.name;
    const subHeadline = config.subHeadline || "";
    const description = config.description || product.description;
    const ctaText = config.ctaText || "Dapatkan Sekarang ✨";
    const primaryColor = config.primaryColor || "#ec4899"; // pink-500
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
        <div className="min-h-screen bg-gradient-to-b from-[#fdf2f8] via-[#fce7f3] to-[#f5f3ff] selection:bg-pink-300/40">
            {/* Floating decorative blobs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-pink-200/30 blur-3xl" />
                <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-purple-200/20 blur-3xl" />
                <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-rose-200/25 blur-3xl" />
            </div>

            <div className="relative z-10 max-w-lg mx-auto px-5 py-10 md:py-16">
                {/* Discount Banner */}
                {discount > 0 && (
                    <div className="text-center mb-8 animate-fade-in-up">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 text-white text-xs font-bold rounded-full shadow-lg" style={{ backgroundColor: primaryColor }}>
                            <Sparkles className="w-3.5 h-3.5" />
                            HEMAT {discount}% — {subHeadline || "Promo Terbatas"}
                        </span>
                    </div>
                )}

                {/* Product Image — Circular Glow Frame */}
                <div className="relative flex justify-center mb-10">
                    {/* Glow Ring */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-72 h-72 md:w-80 md:h-80 rounded-full blur-2xl animate-pulse" style={{ backgroundColor: `${primaryColor}30` }} />
                    </div>
                    <div className="relative w-64 h-64 md:w-72 md:h-72 rounded-full overflow-hidden border-4 border-white shadow-2xl hover:scale-[1.02] transition-transform duration-500" style={{ boxShadow: `0 25px 50px -12px ${primaryColor}40` }}>
                        <Image
                            src={displayMediaUrls[currentImage] || ""}
                            alt={headline}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                </div>

                {/* Image Dots */}
                {displayMediaUrls.length > 1 && (
                    <div className="flex justify-center gap-2 mb-8 flex-wrap">
                        {displayMediaUrls.slice(0, 4).map((_: any, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={cn(
                                    "h-2.5 rounded-full transition-all",
                                    currentImage === i ? "w-6" : "w-2.5 opacity-40 hover:opacity-100"
                                )}
                                style={{ backgroundColor: primaryColor }}
                            />
                        ))}
                    </div>
                )}

                {/* Product Title */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-zinc-800 leading-snug mb-3">
                        {headline}
                    </h1>
                    <p className="text-sm text-zinc-500 leading-relaxed max-w-sm mx-auto whitespace-pre-wrap">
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
                                        : "fill-pink-100 text-pink-100"
                                )}
                                style={{ color: i < Math.floor(product.rating) ? primaryColor : undefined }}
                            />
                        ))}
                    </div>
                    <span className="text-zinc-500 font-medium">{product.rating}</span>
                    <span className="text-zinc-300">|</span>
                    <span className="text-zinc-500">{formatNumber(product.sold)} terjual</span>
                </div>

                {/* Benefits Bubbles */}
                {product.highlights && (
                    <div className="grid grid-cols-2 gap-3 mb-8">
                        {product.highlights.map((h: string, i: number) => {
                            const Icon = benefitIcons[i % benefitIcons.length];
                            return (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-white/70 backdrop-blur-sm border border-pink-100 shadow-sm"
                                >
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                                        <Icon className="w-4 h-4" style={{ color: primaryColor }} />
                                    </div>
                                    <span className="text-xs font-medium text-zinc-700 leading-tight">{h}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {/* Interactive Add-ons */}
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

                {/* Price Card */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 border border-pink-100 shadow-lg shadow-pink-100/30 mb-8">
                    <div className="text-center">
                        <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-2">
                            Harga Spesial
                        </p>
                        <div className="flex items-baseline justify-center gap-3">
                            <span className="text-3xl font-bold" style={{ color: primaryColor }}>
                                {formatPrice(displayPrice)}
                            </span>
                            {displayOriginalPrice && (
                                <span className="text-base text-zinc-400 line-through">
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

                {/* Platform Badge */}
                <div className="text-center mb-6">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 border border-pink-100 text-xs text-zinc-500">
                        Tersedia di {platformNames[product.platform]}
                    </span>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3 mb-24 md:mb-0">
                    <button
                        onClick={handleCTA}
                        className="w-full py-4 text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg animate-pulse-glow"
                        style={{ backgroundColor: primaryColor, boxShadow: `0 10px 15px -3px ${primaryColor}40` }}
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {ctaText}
                    </button>

                    <button
                        onClick={handleShare}
                        className="w-full py-3 border border-pink-200 hover:border-pink-300 text-zinc-500 hover:text-pink-600 text-sm rounded-full flex items-center justify-center gap-2 transition-all bg-white/50"
                    >
                        {showCopied ? (
                            <>
                                <Check className="w-4 h-4 text-emerald-500" />
                                Link Tersalin!
                            </>
                        ) : (
                            <>
                                <Share2 className="w-4 h-4" />
                                Bagikan ke Teman
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-4 bg-white/90 backdrop-blur-xl border-t border-pink-100 z-50">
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
