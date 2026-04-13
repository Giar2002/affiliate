"use client";

import { use, useState, useEffect } from "react";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { LandingFashion } from "@/components/landing/landing-fashion";
import { LandingBeauty } from "@/components/landing/landing-beauty";
import { LandingTech } from "@/components/landing/landing-tech";
import { LandingSport } from "@/components/landing/landing-sport";
import { LandingLifestyle } from "@/components/landing/landing-lifestyle";

// ========== TEMPLATE MAP ==========
const templateMap: Record<string, React.FC<{ product: any }>> = {
    fashion: LandingFashion,
    beauty: LandingBeauty,
    elektronik: LandingTech,
    olahraga: LandingSport,
    "rumah-tangga": LandingLifestyle,
};

// ========== PAGE COMPONENT ==========
export default function AdLandingPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = use(params);
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        async function fetchProduct() {
            try {
                const res = await fetch(`/api/products/slug/${slug}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.product) {
                        setProduct(data.product);
                        // Fire-and-forget page view tracking
                        try {
                            const body = JSON.stringify({
                                product_id: data.product.id,
                                source_platform: "ad_landing",
                            });
                            if (navigator.sendBeacon) {
                                navigator.sendBeacon(
                                    "/api/analytics/click",
                                    new Blob([body], { type: "application/json" })
                                );
                            }
                        } catch {
                            // ignore
                        }
                        return;
                    }
                }
            } catch {
                // API failed
            }
            setNotFound(true);
        }

        fetchProduct().finally(() => setIsLoading(false));
    }, [slug]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (notFound || !product) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 rounded-3xl bg-zinc-900 flex items-center justify-center mx-auto">
                        <ShoppingCart className="w-10 h-10 text-zinc-600" />
                    </div>
                    <h1 className="text-2xl font-bold">Produk Tidak Ditemukan</h1>
                    <p className="text-zinc-500">Link ini sudah tidak berlaku.</p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-violet-400 font-semibold hover:text-violet-300 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Kembali
                    </Link>
                </div>
            </div>
        );
    }

    const category = product.category || "fashion";
    const Template = templateMap[category] || LandingFashion;

    return <Template product={product} />;
}
