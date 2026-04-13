"use client";

import { use, useState, useEffect } from "react";
import { formatPrice, platformNames, normalizeProduct } from "@/lib/dummy-data";
import { ShoppingCart, ArrowLeft, Star, Share2, MapPin, ShieldCheck, ChevronRight, Store } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function trackAndRedirect(productId: string, affiliateUrl: string) {
    try {
        const body = JSON.stringify({ product_id: productId, source_platform: "storefront" });
        if (navigator.sendBeacon) {
            navigator.sendBeacon("/api/analytics/click", new Blob([body], { type: "application/json" }));
        } else {
            fetch("/api/analytics/click", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
        }
    } catch { /* ignore */ }
    window.open(affiliateUrl, "_blank", "noopener,noreferrer");
}

export default function StorefrontProductPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = use(params);
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentImage, setCurrentImage] = useState(0);

    useEffect(() => {
        async function fetchProduct() {
            try {
                const res = await fetch(`/api/products/slug/${slug}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.product) {
                        setProduct(normalizeProduct(data.product));
                        return;
                    }
                }
            } catch { /* ignore */ }
            setProduct(null);
        }
        fetchProduct().finally(() => setIsLoading(false));
    }, [slug]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50">
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-zinc-100 flex items-center justify-center mx-auto">
                        <ShoppingCart className="w-10 h-10 text-zinc-400" />
                    </div>
                    <h1 className="text-2xl font-bold">Produk Tidak Ditemukan</h1>
                    <p className="text-zinc-500">
                        Link ini mungkin sudah kadaluarsa atau salah ketik.
                    </p>
                    <Link href="/" className="inline-flex items-center gap-2 mt-4 text-orange-600 font-semibold px-4 py-2 hover:bg-orange-50 rounded-xl transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
                    </Link>
                </div>
            </div>
        );
    }

    const discount = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-zinc-50 pb-24 md:pb-0">
            {/* Sticky Header */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b px-4 py-3 flex items-center gap-3">
                <Link href="/">
                    <button className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                </Link>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{product.name}</p>
                    <p className="text-xs text-zinc-500">{platformNames[product.platform]}</p>
                </div>
                <button
                    className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
                    onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                    }}
                >
                    <Share2 className="w-4 h-4" />
                </button>
            </div>

            {/* Main Image */}
            <div className="relative bg-white">
                <div className="relative aspect-square max-w-lg mx-auto">
                    <Image
                        src={product.mediaUrls[currentImage] || "/placeholder.png"}
                        alt={product.name}
                        fill
                        className="object-contain"
                        priority
                    />
                    {discount > 0 && (
                        <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                            -{discount}%
                        </span>
                    )}
                </div>

                {/* Thumbnails */}
                <div className="flex gap-2 p-4 overflow-x-auto scrollbar-none snap-x pb-0">
                    {product.mediaUrls.map((url: string, i: number) => (
                        <button
                            key={i}
                            onClick={() => setCurrentImage(i)}
                            className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${currentImage === i ? "border-orange-500" : "border-transparent opacity-70"
                                }`}
                        >
                            <Image
                                src={url}
                                alt=""
                                fill
                                className="object-cover"
                            />
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Info */}
            <div className="bg-white mt-2 p-4 space-y-3">
                {/* Price */}
                <div>
                    <span className="text-2xl font-bold text-red-500">
                        {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                        <span className="ml-2 text-sm text-zinc-400 line-through">
                            {formatPrice(product.originalPrice)}
                        </span>
                    )}
                </div>
                {/* Title */}
                <h1 className="text-base font-semibold leading-snug">{product.name}</h1>
                {/* Stats */}
                <div className="flex items-center gap-3 text-sm text-zinc-500">
                    <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-medium">{product.rating}</span>
                    </div>
                    <span>·</span>
                    <span>{product.sold} terjual</span>
                </div>
            </div>

            {/* Highlights */}
            {product.highlights && product.highlights.length > 0 && (
                <div className="bg-white mt-2 p-4">
                    <h2 className="text-sm font-semibold mb-3">Keunggulan Produk</h2>
                    <div className="space-y-2">
                        {product.highlights.map((h: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                                <ChevronRight className="w-4 h-4 text-orange-500 shrink-0" />
                                <span className="text-zinc-700">{h}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Description */}
            <div className="bg-white mt-2 p-4">
                <h2 className="text-sm font-semibold mb-2">Deskripsi Produk</h2>
                <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">
                    {product.description}
                </p>
            </div>

            {/* Trust Badges */}
            <div className="bg-white mt-2 p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="space-y-1.5">
                        <ShieldCheck className="w-5 h-5 text-emerald-500 mx-auto" />
                        <p className="text-[11px] text-zinc-500">Produk Original</p>
                    </div>
                    <div className="space-y-1.5">
                        <Store className="w-5 h-5 text-blue-500 mx-auto" />
                        <p className="text-[11px] text-zinc-500">{platformNames[product.platform]}</p>
                    </div>
                    <div className="space-y-1.5">
                        <MapPin className="w-5 h-5 text-orange-500 mx-auto" />
                        <p className="text-[11px] text-zinc-500">Indonesia</p>
                    </div>
                </div>
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:block bg-white mt-2 p-4">
                <button
                    onClick={() => trackAndRedirect(product.id, product.affiliateUrl)}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                    <ShoppingCart className="w-5 h-5" />
                    Beli di {platformNames[product.platform]} — {formatPrice(product.price)}
                </button>
            </div>

            {/* Mobile Sticky CTA */}
            <div className="md:hidden fixed bottom-0 inset-x-0 p-3 bg-white/95 backdrop-blur-xl border-t z-50">
                <button
                    onClick={() => trackAndRedirect(product.id, product.affiliateUrl)}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                    <ShoppingCart className="w-5 h-5" />
                    Beli di {platformNames[product.platform]}
                </button>
            </div>
        </div>
    );
}
