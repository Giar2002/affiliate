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
import { Star, ShoppingCart, Share2, Check, Zap, Wifi, Battery, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { PromoTimer } from "./promo-timer";
import { VideoPopup } from "./video-popup";

const specIcons = [Zap, Cpu, Wifi, Battery];

export function LandingTech({ product }: { product: any }) {
    const [currentImage, setCurrentImage] = useState(0);
    const [showCopied, setShowCopied] = useState(false);

    // Build custom overrides
    const config = product.ad_config || {};
    const headline = config.headline || product.name;
    const subHeadline = config.subHeadline || "";
    const description = config.description || product.description;
    const ctaText = config.ctaText || "Beli Sekarang";
    const primaryColor = config.primaryColor || "#06b6d4"; // cyan-500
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
        <div className="min-h-screen bg-[#050507] text-white selection:bg-cyan-400/30 overflow-hidden">
            {/* Animated grid background */}
            <div className="fixed inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)`,
                    backgroundSize: "60px 60px",
                }}
            />

            {/* Glow orbs */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[128px]" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-[128px]" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-5 py-10 md:py-20">
                {/* Hero */}
                <div className="text-center mb-12">
                    {discount > 0 && (
                        <div className="inline-flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-mono tracking-wider mb-6" style={{ borderColor: `${primaryColor}40`, backgroundColor: `${primaryColor}10`, color: primaryColor }}>
                            <Zap className="w-3.5 h-3.5" />
                            DISKON {discount}% — {subHeadline || "DEAL TERBATAS"}
                        </div>
                    )}
                    <h1 className="text-3xl md:text-6xl font-bold leading-tight tracking-tight mb-4">
                        <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-400 bg-clip-text text-transparent">
                            {headline}
                        </span>
                    </h1>
                    <p className="text-zinc-500 text-sm md:text-base max-w-xl mx-auto whitespace-pre-wrap">
                        {description}
                    </p>
                </div>

                {/* Product Image with Neon Border */}
                <div className="relative flex justify-center mb-12">
                    <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden">
                        {/* Neon glow border */}
                        <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 opacity-60" />
                        <div className="absolute inset-[2px] rounded-3xl overflow-hidden bg-[#0a0a0f]">
                            <Image
                                src={displayMediaUrls[currentImage] || ""}
                                alt={headline}
                                fill
                                className="object-cover"
                                priority
                            />
                            {/* Scan line effect */}
                            <div
                                className="absolute inset-0 opacity-10"
                                style={{
                                    background: `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(6,182,212,0.03) 2px, rgba(6,182,212,0.03) 4px)`,
                                }}
                            />
                        </div>
                        {/* Glow underneath */}
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-cyan-500/20 blur-2xl rounded-full" />
                    </div>
                </div>

                {/* Image thumbnails */}
                {displayMediaUrls.length > 1 && (
                    <div className="flex justify-center gap-3 mb-12 flex-wrap">
                        {displayMediaUrls.slice(0, 4).map((url: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={cn(
                                    "relative w-16 h-16 rounded-xl overflow-hidden transition-all border",
                                    currentImage === i
                                        ? "shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                                        : "border-zinc-800 opacity-50 hover:opacity-80"
                                )}
                                style={{ borderColor: currentImage === i ? primaryColor : undefined }}
                            >
                                <Image src={url} alt="" fill className="object-cover" />
                            </button>
                        ))}
                    </div>
                )}

                {/* Spec Cards Grid */}
                {product.highlights && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
                        {product.highlights.map((h: string, i: number) => {
                            const Icon = specIcons[i % specIcons.length];
                            return (
                                <div
                                    key={i}
                                    className="p-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-sm text-center group transition-all"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/5 to-white/10 border border-white/10 flex items-center justify-center mx-auto mb-3 transition-all" style={{ boxShadow: `0 0 20px ${primaryColor}20` }}>
                                        <Icon className="w-5 h-5" style={{ color: primaryColor }} />
                                    </div>
                                    <p className="text-xs font-medium text-zinc-300">{h}</p>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Interactive Ads Components */}
                {promoEndTime && (
                    <section className="mb-12">
                        <PromoTimer endTime={promoEndTime} primaryColor={primaryColor} />
                    </section>
                )}
                {videoUrl && (
                    <section className="mb-12">
                        <VideoPopup videoUrl={videoUrl} primaryColor={primaryColor} />
                    </section>
                )}

                {/* Price & Rating Section */}
                <div className="p-6 rounded-2xl border border-zinc-800/80 bg-zinc-900/30 backdrop-blur-sm mb-12">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-1">
                                Price.current
                            </p>
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-bold font-mono" style={{ color: primaryColor }}>
                                    {formatPrice(displayPrice)}
                                </span>
                                {displayOriginalPrice && (
                                    <span className="text-base text-zinc-600 line-through font-mono">
                                        {formatPrice(displayOriginalPrice)}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={cn(
                                            "w-4 h-4",
                                            i < Math.floor(product.rating)
                                                ? "fill-current text-current"
                                                : "fill-zinc-800 text-zinc-800"
                                        )}
                                        style={{ color: i < Math.floor(product.rating) ? primaryColor : undefined }}
                                    />
                                ))}
                                <span className="ml-1 text-zinc-400 font-mono">{product.rating}</span>
                            </div>
                            <span className="text-zinc-700">|</span>
                            <span className="text-zinc-500 font-mono">
                                {formatNumber(product.sold)} sold
                            </span>
                        </div>
                    </div>
                </div>

                {/* Platform Badge */}
                <div className="text-center mb-6">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 text-xs text-zinc-500 font-mono">
                        Tersedia di {platformNames[product.platform]}
                    </span>
                </div>

                {/* CTA */}
                <div className="space-y-3 max-w-md mx-auto mb-24 md:mb-0">
                    <button
                        onClick={handleCTA}
                        className="w-full py-4 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {ctaText}
                        <Zap className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleShare}
                        className="w-full py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-500 hover:text-white text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                        {showCopied ? (
                            <>
                                <Check className="w-4 h-4 text-cyan-400" />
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

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-4 bg-[#050507]/95 backdrop-blur-xl border-t border-zinc-800 z-50">
                <button
                    onClick={handleCTA}
                    className="w-full py-3.5 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                >
                    <ShoppingCart className="w-4 h-4" />
                    {ctaText} — {formatPrice(displayPrice)}
                </button>
            </div>
        </div>
    );
}
