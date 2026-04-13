import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// GET /api/products — List all products
export async function GET(request: NextRequest) {
    if (!isSupabaseConfigured) {
        return NextResponse.json({ products: [], total: 0, limit: 50, offset: 0 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    let query = supabase
        .from("products")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

    if (category && category !== "all") {
        query = query.eq("category", category);
    }
    if (search) {
        query = query.ilike("name", `%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ products: data || [], total: count || 0, limit, offset });
}

// POST /api/products — Create a new product
export async function POST(request: NextRequest) {
    if (!isSupabaseConfigured) {
        return NextResponse.json(
            { error: "Database tidak dikonfigurasi. Setup Supabase terlebih dahulu." },
            { status: 503 }
        );
    }

    try {
        const body = await request.json();
        const { name, description, media_urls, affiliate_url, platform, category, price, original_price, highlights, theme_config } = body;

        if (!name || !affiliate_url || !platform) {
            return NextResponse.json(
                { error: "name, affiliate_url, and platform are required" },
                { status: 400 }
            );
        }

        const slug = name
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-")
            .trim();

        const { data, error } = await supabase
            .from("products")
            .insert({
                slug,
                name,
                description: description || "",
                media_urls: media_urls || [],
                affiliate_url,
                platform,
                category: category || "fashion",
                price: price || 0,
                original_price: original_price || null,
                highlights: highlights || [],
                theme_config: theme_config || {
                    primaryColor: "#8b5cf6",
                    layout: "standard",
                    fontFamily: "Inter",
                },
            })
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ product: data }, { status: 201 });
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
}
