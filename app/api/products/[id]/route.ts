import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// GET /api/products/[id] — Get single product
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    if (!isSupabaseConfigured) {
        return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product: data });
}

// PUT /api/products/[id] — Update product
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!isSupabaseConfigured) {
        return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { id } = await params;

    try {
        const body = await request.json();

        const { data, error } = await supabase
            .from("products")
            .update(body)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ product: data });
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
}

// DELETE /api/products/[id] — Delete product
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!isSupabaseConfigured) {
        return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { id } = await params;

    const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
