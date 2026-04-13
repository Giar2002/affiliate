import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// POST /api/analytics/click — Record a CTA click
export async function POST(request: NextRequest) {
    if (!isSupabaseConfigured) {
        // In dummy mode, just acknowledge the click
        return NextResponse.json({ success: true, mode: "dummy" }, { status: 201 });
    }

    try {
        const body = await request.json();
        const { product_id, source_platform } = body;

        if (!product_id) {
            return NextResponse.json(
                { error: "product_id is required" },
                { status: 400 }
            );
        }

        // Insert click record
        const { error: clickError } = await supabase
            .from("click_analytics")
            .insert({
                product_id,
                source_platform: source_platform || "direct",
            });

        if (clickError) {
            return NextResponse.json({ error: clickError.message }, { status: 500 });
        }

        // Manual increment total_clicks on the product
        const { data: product } = await supabase
            .from("products")
            .select("total_clicks")
            .eq("id", product_id)
            .single();

        if (product) {
            await supabase
                .from("products")
                .update({ total_clicks: (product.total_clicks || 0) + 1 })
                .eq("id", product_id);
        }

        return NextResponse.json({ success: true }, { status: 201 });
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
}
