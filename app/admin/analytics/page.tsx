"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/stats-card";
import {
    formatNumber,
    platformNames,
} from "@/lib/dummy-data";
import {
    MousePointerClick,
    Eye,
    TrendingUp,
    Package,
    Loader2,
    BarChart3,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Area,
    AreaChart,
} from "recharts";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const PLATFORM_COLORS = ["#EE4D2D", "#42B549", "#010101", "#8b5cf6"];

interface AnalyticsData {
    totalProducts: number;
    totalClicks: number;
    recentClicks: number;
    topProducts: any[];
    chartData?: { date: string; clicks: number }[];
    platformCounts?: Record<string, number>;
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchAnalytics() {
            try {
                const res = await fetch("/api/analytics?days=30");
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                }
            } catch { /* ignore */ }
            setIsLoading(false);
        }
        fetchAnalytics();
    }, []);

    const platformData = useMemo(() => {
        if (!data?.platformCounts) return [];
        return Object.entries(data.platformCounts).map(([platform, count]) => ({
            name: platformNames[platform] || platform,
            value: count,
        }));
    }, [data]);

    const topProducts = useMemo(() => {
        if (!data?.topProducts) return [];
        return [...data.topProducts].sort(
            (a, b) => (b.total_clicks || 0) - (a.total_clicks || 0)
        );
    }, [data]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!data || data.totalProducts === 0) {
        return (
            <div className="space-y-6">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Analitik</h2>
                    <p className="text-muted-foreground mt-1">
                        Statistik performa link affiliate
                    </p>
                </div>
                <div className="text-center py-20 space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center mx-auto">
                        <BarChart3 className="w-10 h-10 text-violet-500" />
                    </div>
                    <h3 className="font-bold text-xl">Belum Ada Data</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto">
                        Tambahkan produk dan bagikan linknya untuk mulai melihat analitik.
                    </p>
                    <Link href="/admin/add">
                        <Button className="gap-2 mt-2">Tambah Produk</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const totalClicks = data.totalClicks;
    const dailyClicks = data.chartData || [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Analitik</h2>
                <p className="text-muted-foreground mt-1">
                    Statistik performa link affiliate 30 hari terakhir
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    title="Total Klik"
                    value={formatNumber(totalClicks)}
                    icon={MousePointerClick}
                    gradient="from-violet-500 to-fuchsia-500"
                />
                <StatsCard
                    title="Klik 24 Jam"
                    value={formatNumber(data.recentClicks)}
                    icon={Eye}
                    gradient="from-blue-500 to-cyan-500"
                />
                <StatsCard
                    title="Rata-rata Harian"
                    value={formatNumber(Math.floor(totalClicks / 30))}
                    icon={TrendingUp}
                    gradient="from-emerald-500 to-teal-500"
                />
                <StatsCard
                    title="Produk Aktif"
                    value={data.totalProducts.toString()}
                    icon={Package}
                    gradient="from-amber-500 to-orange-500"
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Chart - Daily Clicks */}
                <Card className="lg:col-span-2 p-6 border-0 shadow-sm">
                    <h3 className="font-semibold mb-4">Klik Harian</h3>
                    {dailyClicks.length > 0 ? (
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dailyClicks}>
                                    <defs>
                                        <linearGradient
                                            id="clickGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                        vertical={false}
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 11 }}
                                        tickFormatter={(v) => v.split("-").slice(1).join("/")}
                                        stroke="#9ca3af"
                                    />
                                    <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: "12px",
                                            border: "none",
                                            boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="clicks"
                                        stroke="#8b5cf6"
                                        strokeWidth={2}
                                        fill="url(#clickGradient)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
                            Belum ada data klik
                        </div>
                    )}
                </Card>

                {/* Platform Distribution */}
                <Card className="p-6 border-0 shadow-sm">
                    <h3 className="font-semibold mb-4">Sumber Klik</h3>
                    {platformData.length > 0 ? (
                        <>
                            <div className="h-[200px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={platformData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={80}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {platformData.map((_, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={PLATFORM_COLORS[index % PLATFORM_COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: "12px",
                                                border: "none",
                                                boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2 mt-2">
                                {platformData.map((item, i) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center justify-between text-sm"
                                    >
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-3 h-3 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        PLATFORM_COLORS[i % PLATFORM_COLORS.length],
                                                }}
                                            />
                                            <span>{item.name}</span>
                                        </div>
                                        <span className="font-medium">{formatNumber(item.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                            Belum ada data
                        </div>
                    )}
                </Card>
            </div>

            {/* Top Products Table */}
            {topProducts.length > 0 && (
                <Card className="p-6 border-0 shadow-sm">
                    <h3 className="font-semibold mb-4">Performa Per Produk</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        #
                                    </th>
                                    <th className="pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Produk
                                    </th>
                                    <th className="pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Platform
                                    </th>
                                    <th className="pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">
                                        Total Klik
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {topProducts.map((product, i) => (
                                    <tr
                                        key={product.id}
                                        className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                                    >
                                        <td className="py-3 text-sm font-medium text-muted-foreground">
                                            {i + 1}
                                        </td>
                                        <td className="py-3">
                                            <span className="text-sm font-medium line-clamp-1">
                                                {product.name}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            <Badge
                                                variant="outline"
                                                className="text-xs"
                                            >
                                                {platformNames[product.platform] || product.platform}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right text-sm font-semibold">
                                            {formatNumber(product.total_clicks || 0)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
}
