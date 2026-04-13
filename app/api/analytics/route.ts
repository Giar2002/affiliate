import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// GET /api/analytics — Get analytics summary
export async function GET(request: NextRequest) {
    if (!isSupabaseConfigured) {
        return NextResponse.json({
            totalProducts: 0,
            totalClicks: 0,
            recentClicks: 0,
            topProducts: [],
        });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("product_id");
    const days = parseInt(searchParams.get("days") || "30");

    const since = new Date();
    since.setDate(since.getDate() - days);

    // Per-product analytics
    if (productId) {
        const { data: clicks, error } = await supabase
            .from("click_analytics")
            .select("*")
            .eq("product_id", productId)
            .gte("clicked_at", since.toISOString())
            .order("clicked_at", { ascending: false });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const dailyClicks: Record<string, number> = {};
        clicks?.forEach((click) => {
            const date = new Date(click.clicked_at).toISOString().split("T")[0];
            dailyClicks[date] = (dailyClicks[date] || 0) + 1;
        });

        const chartData = Object.entries(dailyClicks)
            .map(([date, count]) => ({ date, clicks: count }))
            .sort((a, b) => a.date.localeCompare(b.date));

        return NextResponse.json({ total: clicks?.length || 0, chartData });
    }

    // Overall summary
    const { data: products, error: productsError } = await supabase
        .from("products")
        .select("id, name, slug, total_clicks, platform, category")
        .order("total_clicks", { ascending: false });

    if (productsError) {
        return NextResponse.json({ error: productsError.message }, { status: 500 });
    }

    const totalProducts = products?.length || 0;
    const totalClicks = products?.reduce((sum, p) => sum + (p.total_clicks || 0), 0) || 0;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const { count: recentClicks } = await supabase
        .from("click_analytics")
        .select("*", { count: "exact", head: true })
        .gte("clicked_at", yesterday.toISOString());

    // Daily clicks for the last 30 days
    const { data: clicksData } = await supabase
        .from("click_analytics")
        .select("clicked_at, source_platform")
        .gte("clicked_at", since.toISOString())
        .order("clicked_at", { ascending: true });

    const dailyClicks: Record<string, number> = {};
    const platformCounts: Record<string, number> = {};

    clicksData?.forEach((click) => {
        const date = new Date(click.clicked_at).toISOString().split("T")[0];
        dailyClicks[date] = (dailyClicks[date] || 0) + 1;
        const platform = click.source_platform || "direct";
        platformCounts[platform] = (platformCounts[platform] || 0) + 1;
    });

    const chartData = Object.entries(dailyClicks)
        .map(([date, count]) => ({ date, clicks: count }))
        .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
        totalProducts,
        totalClicks,
        recentClicks: recentClicks || 0,
        topProducts: products?.slice(0, 10) || [],
        chartData,
        platformCounts,
    });
}
