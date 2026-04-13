"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { categoryLabels, platformNames, formatPrice, normalizeProduct, type Product, type ProductCategory } from "@/lib/dummy-data";
import { Copy, ExternalLink, Check, Search, Megaphone, Eye, Pencil, Package, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AdminAdsPage() {
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [origin, setOrigin] = useState("");
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setOrigin(window.location.origin);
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

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const copyLink = (slug: string, id: string) => {
        const url = `${origin}/ad/${slug}`;
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Megaphone className="w-6 h-6 text-violet-500" />
                        Landing Page Iklan
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        Kelola dan share link landing page iklan untuk setiap produk.
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari produk..."
                    className="pl-9 h-10"
                />
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i} className="p-4 border-0 shadow-sm animate-pulse">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-zinc-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-zinc-200 rounded w-1/3" />
                                    <div className="h-3 bg-zinc-200 rounded w-1/2" />
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center mx-auto">
                        <Package className="w-10 h-10 text-violet-500" />
                    </div>
                    <h3 className="font-bold text-xl">Belum Ada Produk</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto">
                        Tambahkan produk terlebih dahulu untuk mendapatkan landing page iklan.
                    </p>
                    <Link href="/admin/add">
                        <Button className="gap-2 mt-2">
                            <Plus className="w-4 h-4" /> Tambah Produk
                        </Button>
                    </Link>
                </div>
            ) : (
                <>
                    {/* Product Ads List */}
                    <div className="space-y-3">
                        {filteredProducts.map((product) => {
                            const adUrl = `/ad/${product.slug}`;
                            const isCopied = copiedId === product.id;

                            return (
                                <Card key={product.id} className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-4">
                                        {/* Thumbnail */}
                                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted shrink-0 relative">
                                            {product.mediaUrls[0] ? (
                                                <Image
                                                    src={product.mediaUrls[0]}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Package className="w-6 h-6 text-zinc-400" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="outline" className="text-[10px] font-medium">
                                                    {categoryLabels[product.category as ProductCategory] || product.category}
                                                </Badge>
                                                <Badge variant="outline" className="text-[10px] font-medium">
                                                    {platformNames[product.platform]}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatPrice(product.price)}
                                                </span>
                                            </div>
                                            {/* Shareable Link */}
                                            <div className="mt-2 flex items-center gap-2">
                                                <code className="flex-1 text-[11px] bg-muted px-2 py-1 rounded font-mono truncate text-muted-foreground">
                                                    {origin}{adUrl}
                                                </code>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-1.5 text-xs"
                                                onClick={() => copyLink(product.slug, product.id)}
                                            >
                                                {isCopied ? (
                                                    <><Check className="w-3.5 h-3.5 text-green-500" /> Tersalin!</>
                                                ) : (
                                                    <><Copy className="w-3.5 h-3.5" /> Salin Link</>
                                                )}
                                            </Button>
                                            <Link href={`/admin/ads/editor/${product.id}`}>
                                                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                                                    <Pencil className="w-3.5 h-3.5" /> Edit Iklan
                                                </Button>
                                            </Link>
                                            <Link href={adUrl} target="_blank">
                                                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                                                    <Eye className="w-3.5 h-3.5" /> Preview
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="py-16 text-center text-muted-foreground space-y-2">
                            <Megaphone className="w-10 h-10 mx-auto text-zinc-300" />
                            <p className="font-medium">Tidak ada produk ditemukan</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
