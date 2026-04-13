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
import { Star, ShoppingCart, Share2, Check, Flame, Trophy, Timer, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { PromoTimer } from "./promo-timer";
import { VideoPopup } from "./video-popup";

const featureIcons = [Flame, Trophy, Timer, Target];

export function LandingSport({ product }: { product: any }) {
    const [currentImage, setCurrentImage] = useState(0);
    const [showCopied, setShowCopied] = useState(false);

    // Build custom overrides
    const config = product.ad_config || {};
    const headline = config.headline || product.name;
    const subHeadline = config.subHeadline || "";
    const description = config.description || product.description;
    const ctaText = config.ctaText || "Beli Sekarang 🔥";
    const primaryColor = config.primaryColor || "#ea580c"; // orange-600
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
        <div className="min-h-screen bg-zinc-950 text-white selection:bg-orange-400/30 overflow-hidden">
            {/* Hero with Diagonal Cut */}
            <section className="relative">
                {/* Gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-red-600 to-orange-700" />

                {/* Diagonal clip bottom */}
                <div
                    className="absolute bottom-0 left-0 right-0 h-24 bg-zinc-950"
                    style={{ clipPath: "polygon(0 100%, 100% 0, 100% 100%)" }}
                />

                <div className="relative z-10 max-w-5xl mx-auto px-5 pt-10 pb-32 md:pt-16 md:pb-40">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        {/* Left: Text */}
                        <div>
                            {discount > 0 && (
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-black/20 backdrop-blur-sm rounded-full text-white/90 text-xs font-bold uppercase tracking-wider mb-4 border" style={{ borderColor: `${primaryColor}40` }}>
                                    <Flame className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                                    {subHeadline || "Flash Sale"} — {discount}% OFF
                                </div>
                            )}
                            <h1 className="text-4xl md:text-6xl font-black uppercase leading-[0.9] tracking-tight mb-4">
                                {headline}
                            </h1>
                            <p className="text-white/70 text-sm md:text-base max-w-md leading-relaxed whitespace-pre-wrap">
                                {description}
                            </p>

                            {/* Rating inline */}
                            <div className="flex items-center gap-3 mt-6 text-sm">
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_: any, i: number) => (
                                        <Star
                                            key={i}
                                            className={cn(
                                                "w-4 h-4",
                                                i < Math.floor(product.rating)
                                                    ? "fill-current text-current"
                                                    : "fill-white/20 text-white/20"
                                            )}
                                            style={{ color: i < Math.floor(product.rating) ? primaryColor : undefined }}
                                        />
                                    ))}
                                </div>
                                <span className="text-white/60">{product.rating}</span>
                                <span className="text-white/30">|</span>
                                <span className="text-white/60">{formatNumber(product.sold)} terjual</span>
                            </div>
                        </div>

                        {/* Right: Floating Product Image */}
                        <div className="relative flex justify-center">
                            <div className="relative w-72 h-72 md:w-80 md:h-80">
                                {/* Shadow glow behind */}
                                <div className="absolute inset-0 bg-black/20 rounded-3xl blur-2xl transform rotate-6" />
                                <div className="relative w-full h-full rounded-3xl overflow-hidden border-2 border-white/10 shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <Image
                                        src={displayMediaUrls[currentImage] || ""}
                                        alt={headline}
                                        fill
                                        className="object-cover"
                                        priority
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Content below diagonal */}
            <section className="max-w-5xl mx-auto px-5 -mt-8 relative z-20">
                {/* Image Thumbs */}
                {displayMediaUrls.length > 1 && (
                    <div className="flex gap-3 mb-12 justify-center flex-wrap">
                        {displayMediaUrls.slice(0, 4).map((url: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={cn(
                                    "relative w-20 h-20 rounded-2xl overflow-hidden transition-all border-2",
                                    currentImage === i
                                        ? "scale-110 shadow-lg"
                                        : "border-zinc-800 opacity-50 hover:opacity-80"
                                )}
                                style={{ borderColor: currentImage === i ? primaryColor : undefined }}
                            >
                                <Image src={url} alt="" fill className="object-cover" />
                            </button>
                        ))}
                    </div>
                )}

                {/* Feature Pills */}
                {product.highlights && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
                        {product.highlights.map((h: string, i: number) => {
                            const Icon = featureIcons[i % featureIcons.length];
                            return (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 group transition-all"
                                >
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform" style={{ backgroundColor: `${primaryColor}20` }}>
                                        <Icon className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                                        {h}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {/* Custom Elements */}
                {promoEndTime && (
                    <div className="mb-12">
                        <PromoTimer endTime={promoEndTime} primaryColor={primaryColor} />
                    </div>
                )}
                {videoUrl && (
                    <div className="mb-12">
                        <VideoPopup videoUrl={videoUrl} primaryColor={primaryColor} />
                    </div>
                )}

                {/* Price Block */}
                <div className="p-6 md:p-8 rounded-3xl relative overflow-hidden mb-12 shadow-lg" style={{ backgroundColor: primaryColor }}>
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-20 translate-x-20" />
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <p className="text-white/70 text-xs uppercase tracking-wider font-bold mb-1">
                                Harga Promo
                            </p>
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-black">{formatPrice(displayPrice)}</span>
                                {displayOriginalPrice && (
                                    <span className="text-lg text-white/50 line-through">
                                        {formatPrice(displayOriginalPrice)}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-black/20 rounded-full text-white/80 text-xs">
                            Tersedia di {platformNames[product.platform]}
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="space-y-3 max-w-md mx-auto pb-24 md:pb-16">
                    <button
                        onClick={handleCTA}
                        className="w-full py-4 text-white font-black text-sm uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-xl"
                        style={{ backgroundColor: primaryColor, boxShadow: `0 8px 30px ${primaryColor}40` }}
                    >
                        <ShoppingCart className="w-5 h-5" />
                        {ctaText}
                    </button>
                    <button
                        onClick={handleShare}
                        className="w-full py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-500 hover:text-white text-sm rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                        {showCopied ? (
                            <>
                                <Check className="w-4 h-4 text-orange-400" />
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
            </section>

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-4 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800 z-50">
                <button
                    onClick={handleCTA}
                    className="w-full py-3.5 text-white font-black text-sm uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                >
                    <ShoppingCart className="w-4 h-4" />
                    Beli — {formatPrice(displayPrice)}
                </button>
            </div>
        </div>
    );
}
