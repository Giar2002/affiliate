"use client";

import { useState, useEffect } from "react";
import { StatsCard } from "@/components/stats-card";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Package,
    MousePointerClick,
    TrendingUp,
    Eye,
    PlusCircle,
    BarChart3,
    ArrowRight,
    Loader2,
} from "lucide-react";
import { formatNumber, normalizeProduct, type Product } from "@/lib/dummy-data";
import Link from "next/link";

export default function DashboardPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [totalClicks, setTotalClicks] = useState(0);
    const [recentClicks, setRecentClicks] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const [productsRes, analyticsRes] = await Promise.all([
                    fetch("/api/products?limit=50"),
                    fetch("/api/analytics"),
                ]);
                if (productsRes.ok) {
                    const data = await productsRes.json();
                    setProducts((data.products || []).map((p: any) => normalizeProduct(p)));
                }
                if (analyticsRes.ok) {
                    const analytics = await analyticsRes.json();
                    setTotalClicks(analytics.totalClicks || 0);
                    setRecentClicks(analytics.recentClicks || 0);
                }
            } catch { /* ignore */ }
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const topProduct = products.length > 0
        ? [...products].sort((a, b) => b.totalClicks - a.totalClicks)[0]
        : null;

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        Selamat datang kembali! 👋
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        Berikut ringkasan performa link affiliate Anda.
                    </p>
                </div>
                <Link href="/admin/add">
                    <Button className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-lg shadow-violet-500/25 gap-2">
                        <PlusCircle className="w-4 h-4" />
                        Tambah Produk
                    </Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="animate-fade-in-up stagger-1 opacity-0">
                    <StatsCard
                        title="Total Produk"
                        value={isLoading ? "—" : products.length.toString()}
                        icon={Package}
                        gradient="from-violet-500 to-fuchsia-500"
                    />
                </div>
                <div className="animate-fade-in-up stagger-2 opacity-0">
                    <StatsCard
                        title="Total Klik"
                        value={isLoading ? "—" : formatNumber(totalClicks)}
                        icon={MousePointerClick}
                        gradient="from-blue-500 to-cyan-500"
                    />
                </div>
                <div className="animate-fade-in-up stagger-3 opacity-0">
                    <StatsCard
                        title="Rata-rata Harian"
                        value={isLoading ? "—" : formatNumber(Math.floor(totalClicks / 30))}
                        icon={TrendingUp}
                        gradient="from-emerald-500 to-teal-500"
                    />
                </div>
                <div className="animate-fade-in-up stagger-4 opacity-0">
                    <StatsCard
                        title="Klik 24 Jam"
                        value={isLoading ? "—" : formatNumber(recentClicks)}
                        icon={Eye}
                        gradient="from-amber-500 to-orange-500"
                    />
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card className="p-5 border-0 shadow-sm bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-violet-950/30 dark:to-fuchsia-950/30 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                            <PlusCircle className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold">Tambah Produk Baru</h3>
                            <p className="text-sm text-muted-foreground">
                                Paste link atau upload CSV
                            </p>
                        </div>
                        <Link href="/admin/add">
                            <Button variant="ghost" size="icon" className="shrink-0">
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </Card>

                <Card className="p-5 border-0 shadow-sm bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                            <Package className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold">Kelola Produk</h3>
                            <p className="text-sm text-muted-foreground">
                                {isLoading ? "Memuat..." : `${products.length} produk aktif`}
                            </p>
                        </div>
                        <Link href="/admin/products">
                            <Button variant="ghost" size="icon" className="shrink-0">
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </Card>

                <Card className="p-5 border-0 shadow-sm bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold">Lihat Analitik</h3>
                            <p className="text-sm text-muted-foreground">
                                Laporan 30 hari terakhir
                            </p>
                        </div>
                        <Link href="/admin/analytics">
                            <Button variant="ghost" size="icon" className="shrink-0">
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </Card>
            </div>

            {/* Recent Products */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Produk Terbaru</h3>
                    <Link href="/admin/products">
                        <Button variant="ghost" size="sm" className="gap-1 text-violet-600">
                            Lihat Semua
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                    </Link>
                </div>
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                ) : products.length === 0 ? (
                    <Card className="p-12 border-0 shadow-sm text-center">
                        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                        <h4 className="font-semibold">Belum ada produk</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                            Mulai dengan menambahkan produk pertamamu.
                        </p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {products.slice(0, 4).map((product, i) => (
                            <div
                                key={product.id}
                                className={`animate-fade-in-up stagger-${i + 1} opacity-0`}
                            >
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Top Product Highlight */}
            {topProduct && topProduct.totalClicks > 0 && (
                <Card className="p-6 border-0 shadow-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16" />
                    <div className="relative z-10">
                        <p className="text-violet-200 text-sm font-medium">🏆 Produk Terbaik</p>
                        <h3 className="text-xl font-bold mt-1">{topProduct.name}</h3>
                        <div className="flex items-center gap-6 mt-3">
                            <div>
                                <p className="text-2xl font-bold">
                                    {formatNumber(topProduct.totalClicks)}
                                </p>
                                <p className="text-violet-200 text-xs">Total Klik</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">⭐ {topProduct.rating}</p>
                                <p className="text-violet-200 text-xs">Rating</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {formatNumber(topProduct.sold)}
                                </p>
                                <p className="text-violet-200 text-xs">Terjual</p>
                            </div>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
