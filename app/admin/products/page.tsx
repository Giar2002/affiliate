"use client";

import { useState, useEffect } from "react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { normalizeProduct, type Product } from "@/lib/dummy-data";
import { Search, LayoutGrid, List, Filter, Package, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";
type PlatformFilter = "all" | "shopee" | "tokopedia" | "tiktok";

export default function ProductsPage() {
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [searchQuery, setSearchQuery] = useState("");
    const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await fetch("/api/products?limit=100");
                if (res.ok) {
                    const data = await res.json();
                    setProducts((data.products || []).map((p: any) => normalizeProduct(p)));
                }
            } catch { /* ignore */ }
            setIsLoading(false);
        }
        fetchProducts();
    }, []);

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchQuery.toLowerCase());
        const matchesPlatform =
            platformFilter === "all" || product.platform === platformFilter;
        return matchesSearch && matchesPlatform;
    });

    const platforms: { value: PlatformFilter; label: string; color: string }[] = [
        { value: "all", label: "Semua", color: "bg-violet-100 text-violet-700" },
        { value: "shopee", label: "Shopee", color: "bg-orange-100 text-orange-700" },
        { value: "tokopedia", label: "Tokopedia", color: "bg-emerald-100 text-emerald-700" },
        { value: "tiktok", label: "TikTok Shop", color: "bg-zinc-200 text-zinc-700" },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Kelola Produk</h2>
                    <p className="text-muted-foreground mt-1">
                        {isLoading ? "Memuat..." : `${products.length} produk terdaftar`}
                    </p>
                </div>
                <Link href="/admin/add">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" /> Tambah Produk
                    </Button>
                </Link>
            </div>

            {/* Filters & Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Cari produk..."
                        className="pl-9 bg-muted/30 border-0"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Platform Filter */}
                <div className="flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
                    {platforms.map((p) => (
                        <Badge
                            key={p.value}
                            variant="outline"
                            className={cn(
                                "cursor-pointer transition-all text-xs",
                                platformFilter === p.value
                                    ? p.color + " border-transparent"
                                    : "hover:bg-muted"
                            )}
                            onClick={() => setPlatformFilter(p.value)}
                        >
                            {p.label}
                        </Badge>
                    ))}
                </div>

                {/* View Toggle */}
                <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                            "h-8 w-8",
                            viewMode === "grid" && "bg-white shadow-sm"
                        )}
                        onClick={() => setViewMode("grid")}
                    >
                        <LayoutGrid className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                            "h-8 w-8",
                            viewMode === "list" && "bg-white shadow-sm"
                        )}
                        onClick={() => setViewMode("list")}
                    >
                        <List className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white rounded-xl p-4 border animate-pulse space-y-3">
                            <div className="aspect-square bg-zinc-200 rounded-lg" />
                            <div className="h-4 bg-zinc-200 rounded w-3/4" />
                            <div className="h-3 bg-zinc-200 rounded w-1/2" />
                        </div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center mx-auto">
                        <Package className="w-10 h-10 text-violet-500" />
                    </div>
                    <h3 className="font-bold text-xl">Belum Ada Produk</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto">
                        Mulai dengan menambahkan produk pertamamu. Paste link affiliate atau input manual.
                    </p>
                    <Link href="/admin/add">
                        <Button className="gap-2 mt-2">
                            <Plus className="w-4 h-4" /> Tambah Produk Pertama
                        </Button>
                    </Link>
                </div>
            ) : filteredProducts.length > 0 ? (
                <div
                    className={cn(
                        viewMode === "grid"
                            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                            : "grid grid-cols-1 gap-3"
                    )}
                >
                    {filteredProducts.map((product, i) => (
                        <div
                            key={product.id}
                            className={`animate-fade-in-up opacity-0`}
                            style={{ animationDelay: `${i * 0.05}s` }}
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg">Tidak Ditemukan</h3>
                    <p className="text-muted-foreground text-sm mt-1">
                        Coba ubah filter atau kata kunci pencarian
                    </p>
                </div>
            )}
        </div>
    );
}
