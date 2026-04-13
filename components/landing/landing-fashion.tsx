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
import { Star, ShoppingCart, Share2, Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PromoTimer } from "./promo-timer";
import { VideoPopup } from "./video-popup";

export function LandingFashion({ product }: { product: any }) {
    const [currentImage, setCurrentImage] = useState(0);
    const [showCopied, setShowCopied] = useState(false);

    // Build custom overrides
    const config = product.ad_config || {};
    const headline = config.headline || product.name;
    const subHeadline = config.subHeadline || "";
    const description = config.description || product.description;
    const ctaText = config.ctaText || "Shop Now";
    const primaryColor = config.primaryColor || "#fbbf24"; // amber-400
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
        <div className="min-h-screen bg-[#0c0c0c] text-white selection:bg-amber-200/30">
            {/* Hero Section — Full Bleed */}
            <section className="relative h-[85vh] md:h-screen overflow-hidden">
                <Image
                    src={displayMediaUrls[currentImage] || ""}
                    alt={headline}
                    fill
                    className="object-cover scale-105"
                    priority
                />
                {/* Dark overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-[#0c0c0c]/40 to-transparent" />

                {/* Content on top of hero */}
                <div className="absolute bottom-0 inset-x-0 p-6 md:p-16 max-w-5xl">
                    {discount > 0 && (
                        <span className="inline-block px-3 py-1 text-xs font-bold tracking-widest uppercase bg-amber-400 text-black rounded-full mb-4" style={{ backgroundColor: primaryColor }}>
                            {discount}% Off — {subHeadline || "Limited Edition"}
                        </span>
                    )}
                    <h1 className="text-4xl md:text-7xl font-bold leading-[0.95] tracking-tight mb-4">
                        {headline}
                    </h1>
                    <p className="text-zinc-400 text-sm md:text-base max-w-xl leading-relaxed whitespace-pre-wrap">
                        {description}
                    </p>
                </div>

                {/* Floating image counter */}
                {displayMediaUrls.length > 1 && (
                    <div className="absolute top-6 right-6 flex gap-2">
                        {displayMediaUrls.slice(0, 4).map((_: any, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={cn(
                                    "w-2 h-2 rounded-full transition-all",
                                    currentImage === i ? "bg-white w-6" : "bg-white/30 hover:bg-white/60"
                                )}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Details Section */}
            <section className="max-w-5xl mx-auto px-6 md:px-16 py-16 md:py-24">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20">
                    {/* Gallery Strip */}
                    <div className="space-y-4">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-zinc-500 mb-6" style={{ color: primaryColor }}>
                            Gallery
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {displayMediaUrls.slice(0, 4).map((url: string, i: number) => (
                                <div
                                    key={i}
                                    className={cn(
                                        "relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group",
                                        i === 0 && "col-span-2 aspect-[4/3]"
                                    )}
                                    onClick={() => setCurrentImage(i)}
                                >
                                    <Image
                                        src={url}
                                        alt=""
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Info */}
                    <div className="space-y-8">
                        {/* Interactive Elements */}
                        {promoEndTime && (
                            <PromoTimer endTime={promoEndTime} primaryColor={primaryColor} />
                        )}
                        {videoUrl && (
                            <div className="mb-6">
                                <VideoPopup videoUrl={videoUrl} primaryColor={primaryColor} />
                            </div>
                        )}

                        {/* Price */}
                        <div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-bold" style={{ color: primaryColor }}>
                                    {formatPrice(displayPrice)}
                                </span>
                                {displayOriginalPrice && (
                                    <span className="text-lg text-zinc-600 line-through">
                                        {formatPrice(displayOriginalPrice)}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                                {[...Array(5)].map((_: any, i: number) => (
                                    <Star
                                        key={i}
                                        className={cn(
                                            "w-4 h-4",
                                            i < Math.floor(product.rating)
                                                ? "fill-amber-400 text-amber-400"
                                                : "fill-zinc-700 text-zinc-700"
                                        )}
                                    />
                                ))}
                                <span className="ml-2 text-zinc-400">{product.rating}</span>
                            </div>
                            <span className="text-zinc-600">·</span>
                            <span className="text-zinc-400">
                                {formatNumber(product.sold)} terjual
                            </span>
                        </div>

                        {/* Highlights */}
                        {product.highlights && (
                            <div>
                                <p className="text-xs font-medium tracking-[0.3em] uppercase text-zinc-500 mb-4">
                                    Details
                                </p>
                                <div className="space-y-3">
                                    {product.highlights.map((h: string, i: number) => (
                                        <div key={i} className="flex items-center gap-3 text-sm">
                                            <ChevronRight className="w-4 h-4 text-amber-400 shrink-0" />
                                            <span className="text-zinc-300">{h}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Marketplace Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 text-xs text-zinc-400">
                            Tersedia di {platformNames[product.platform]}
                        </div>

                        {/* CTA */}
                        <div className="space-y-3 pt-4">
                            <button
                                onClick={handleCTA}
                                className="w-full py-4 text-black font-bold text-sm rounded-full flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-amber-400/20"
                                style={{ backgroundColor: primaryColor }}
                            >
                                <ShoppingCart className="w-4 h-4" />
                                {ctaText}
                            </button>
                            <button
                                onClick={handleShare}
                                className="w-full py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white text-sm rounded-full flex items-center justify-center gap-2 transition-all"
                            >
                                {showCopied ? (
                                    <>
                                        <Check className="w-4 h-4 text-emerald-400" />
                                        Link Tersalin
                                    </>
                                ) : (
                                    <>
                                        <Share2 className="w-4 h-4" />
                                        Share
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-4 bg-[#0c0c0c]/95 backdrop-blur-xl border-t border-zinc-800 z-50">
                <button
                    onClick={handleCTA}
                    className="w-full py-3.5 text-black font-bold text-sm rounded-full flex items-center justify-center gap-2 shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                >
                    <ShoppingCart className="w-4 h-4" />
                    {ctaText} — {formatPrice(displayPrice)}
                </button>
            </div>
        </div>
    );
}
