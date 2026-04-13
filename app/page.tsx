"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingBag, ArrowRight, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { categoryLabels, formatPrice, platformNames, normalizeProduct, formatNumber, type Product } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

function trackClick(productId: string) {
    try {
        const body = JSON.stringify({ product_id: productId, source_platform: "storefront" });
        if (navigator.sendBeacon) {
            navigator.sendBeacon("/api/analytics/click", new Blob([body], { type: "application/json" }));
        } else {
            fetch("/api/analytics/click", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
        }
    } catch { /* ignore */ }
}

export default function StorefrontPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [storeConfig, setStoreConfig] = useState<any>(null);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await fetch("/api/products?limit=50");
                if (res.ok) {
                    const data = await res.json();
                    if (data.products && data.products.length > 0) {
                        setProducts(data.products.map((p: any) => normalizeProduct(p)));
                    }
                }
            } catch {
                // API not available
            }
        }
        
        async function fetchConfig() {
            try {
                const res = await fetch("/api/config");
                if (res.ok) {
                    const data = await res.json();
                    setStoreConfig(data);
                }
            } catch { /* ignore */ }
        }

        Promise.all([fetchProducts(), fetchConfig()]).finally(() => {
            setIsLoading(false);
        });
    }, []);

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "all" || product.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const storeName = storeConfig?.storeName || "Sarah's Finds";
    const storeTagline = storeConfig?.storeTagline || "Kurasi produk terbaik pilihan saya";
    const accentColor = storeConfig?.accentColor || "#8b5cf6";
    const heroText = storeConfig?.heroText || "";
    const heroSubtext = storeConfig?.heroSubtext || "";
    const gridCols = storeConfig?.gridCols || "3";
    
    const gridColsClass = gridCols === "3" 
        ? "grid-cols-2 lg:grid-cols-3" 
        : gridCols === "4" 
            ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" 
            : "grid-cols-2 md:grid-cols-4 lg:grid-cols-5";

    const topProduct = products.length > 0
        ? [...products].sort((a, b) => b.totalClicks - a.totalClicks)[0]
        : null;

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
            {/* Compact Header */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-border">
                <div className="max-w-4xl mx-auto px-5 py-4">
                    <div className="flex items-center gap-4">
                        <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg" 
                            style={{ backgroundColor: accentColor, boxShadow: `0 4px 14px 0 ${accentColor}40` }}
                        >
                            <span className="text-sm font-bold text-white">{storeName.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h1 className="text-base font-bold tracking-tight truncate">{storeName}</h1>
                            <p className="text-xs text-muted-foreground truncate">{storeTagline}</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-5 pt-4 pb-20 space-y-5">
                {/* Dynamic Hero Section */}
                {(heroText || heroSubtext) && (
                    <div className="text-center py-10 px-6 rounded-3xl mb-2 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${accentColor}15 0%, ${accentColor}05 100%)` }}>
                        <div className="relative z-10">
                            {heroText && <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2 text-foreground">{heroText}</h2>}
                            {heroSubtext && <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto whitespace-pre-wrap">{heroSubtext}</p>}
                        </div>
                    </div>
                )}

                {/* Search & Filter */}
                <div className="space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari produk impianmu..."
                            className="pl-9 h-11 bg-white dark:bg-zinc-900 border-border rounded-xl shadow-sm focus-visible:ring-violet-500/30"
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
                        <button
                            onClick={() => setActiveCategory("all")}
                            className={cn(
                                "snap-start shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all border",
                                activeCategory === "all"
                                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white shadow-md shadow-zinc-500/10"
                                    : "bg-white dark:bg-zinc-900 text-muted-foreground border-border hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            )}
                        >
                            Semua
                        </button>
                        {Object.entries(categoryLabels).map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => setActiveCategory(key)}
                                className={cn(
                                    "snap-start shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all border",
                                    activeCategory === key
                                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white shadow-md shadow-zinc-500/10"
                                        : "bg-white dark:bg-zinc-900 text-muted-foreground border-border hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                )}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Top Product Highlight */}
                {topProduct && topProduct.totalClicks > 0 && activeCategory === "all" && !searchQuery && !isLoading && (
                    <Link href={`/p/${topProduct.slug}`} className="block group mt-2 mb-6">
                        <div className="rounded-3xl p-6 md:p-8 bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white relative overflow-hidden shadow-lg shadow-violet-500/20 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-violet-500/30 group-hover:-translate-y-1 border border-white/10 dark:border-white/5">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32 transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16 transition-transform duration-700 group-hover:scale-110" />
                            
                            <div className="relative z-10 flex flex-col md:flex-row gap-6 md:gap-8 items-center">
                                {topProduct.mediaUrls?.[0] && (
                                    <div className="relative w-32 h-32 md:w-40 md:h-40 shrink-0 rounded-2xl overflow-hidden shadow-2xl bg-white/10 border border-white/20">
                                        <Image
                                            src={topProduct.mediaUrls[0]}
                                            alt={topProduct.name}
                                            fill
                                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                )}
                                <div className="flex-1 text-center md:text-left flex flex-col justify-center h-full">
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-3 border border-white/10 hover:bg-white/30 transition-colors cursor-default self-center md:self-start">
                                        ✨ Produk Paling Banyak Diminati Bulan Ini
                                    </div>
                                    <h3 className="text-xl md:text-3xl font-bold line-clamp-2 md:line-clamp-3 mb-2 leading-tight group-hover:text-white/90 transition-colors drop-shadow-sm">{topProduct.name}</h3>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6 mt-4 opacity-90">
                                        <div>
                                            <p className="text-2xl md:text-3xl font-bold tracking-tight drop-shadow-sm">
                                                {formatPrice(topProduct.price)}
                                            </p>
                                        </div>
                                        {topProduct.sold > 0 && (
                                            <div className="flex items-center gap-2 text-sm md:text-base font-medium text-violet-100 bg-black/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                                                <Package className="w-4 h-4 md:w-5 md:h-5" />
                                                {formatNumber(topProduct.sold)} Terjual
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1.5 text-sm md:text-base font-medium text-violet-100 bg-black/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                                            <span>⭐ {topProduct.rating} / 5.0</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                )}

            {/* Product Grid */}
                {isLoading ? (
                    <div className={cn("grid gap-3 md:gap-4", gridColsClass)}>
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-border animate-pulse">
                                <div className="aspect-square bg-zinc-200 dark:bg-zinc-800" />
                                <div className="p-3 space-y-2">
                                    <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3" />
                                    <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
                                    <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-2/3" />
                                    <div className="h-9 bg-zinc-100 dark:bg-zinc-800 rounded-xl mt-3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 dark:from-violet-900/30 dark:to-fuchsia-900/30 flex items-center justify-center mx-auto">
                            <Package className="w-10 h-10 text-violet-500" />
                        </div>
                        <h3 className="font-bold text-xl">Belum Ada Produk</h3>
                        <p className="text-muted-foreground max-w-sm mx-auto">
                            Katalog ini masih kosong. Tambahkan produk melalui admin dashboard untuk memulai.
                        </p>
                        <Link href="/admin/add" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 transition-colors">
                            Tambah Produk <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                ) : (
                <div className={cn("grid gap-3 md:gap-4", gridColsClass)}>
                    {filteredProducts.map((product) => (
                        <div
                            key={product.id}
                            className="group bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300 flex flex-col"
                        >
                            {/* Clickable Image → goes to product detail */}
                            <Link href={`/p/${product.slug}`} className="block relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                                {product.mediaUrls[0] ? (
                                    <Image
                                        src={product.mediaUrls[0]}
                                        alt={product.name}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Package className="w-8 h-8 text-zinc-400" />
                                    </div>
                                )}
                                {/* Platform Badge */}
                                <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider">
                                    {platformNames[product.platform]}
                                </div>
                            </Link>

                            {/* Content — also clickable */}
                            <Link href={`/p/${product.slug}`} className="p-3 flex flex-col flex-1">
                                <div className="mb-0.5 text-[9px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                                    {categoryLabels[product.category]}
                                </div>
                                <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2 mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                    {product.name}
                                </h3>

                                <div className="mt-auto pt-2 flex items-end justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-base font-bold">
                                            {formatPrice(product.price)}
                                        </span>
                                        {product.originalPrice && (
                                            <span className="text-[10px] text-muted-foreground line-through">
                                                {formatPrice(product.originalPrice)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Link>

                            {/* Separated Buy Button — goes to affiliate */}
                            <div className="px-3 pb-3">
                                <a
                                    href={product.affiliateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => trackClick(product.id)}
                                    className="w-full h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600 dark:hover:text-white flex items-center justify-center gap-2 transition-colors text-xs font-semibold text-muted-foreground"
                                >
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    Beli di {platformNames[product.platform]}
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
                )}

                {!isLoading && products.length > 0 && filteredProducts.length === 0 && (
                    <div className="py-20 text-center space-y-3">
                        <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                            <Search className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <h3 className="font-bold text-lg">Tidak ada produk</h3>
                        <p className="text-muted-foreground">
                            Produk yang kamu cari tidak ditemukan di katalog ini.
                        </p>
                    </div>
                )}
            </main>

            {/* Admin Link */}
            <div className="border-t border-border pt-6 pb-8 max-w-4xl mx-auto px-5 text-center">
                <Link href="/admin" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-muted text-muted-foreground hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-900/30 dark:hover:text-violet-400 text-xs font-medium transition-colors">
                    Admin Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}
