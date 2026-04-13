"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2, MousePointerClick, ExternalLink, Package } from "lucide-react";
import { type Product, formatPrice, formatNumber, platformNames, getDiscountPercentage } from "@/lib/dummy-data";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductCardProps {
    product: Product;
    className?: string;
}

const platformBadgeColors: Record<string, string> = {
    shopee: "bg-orange-500/10 text-orange-600 border-orange-200",
    tokopedia: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    tiktok: "bg-zinc-900/10 text-zinc-800 border-zinc-300",
};

export function ProductCard({ product, className }: ProductCardProps) {
    const discount = getDiscountPercentage(product.price, product.originalPrice);

    return (
        <Card
            className={cn(
                "overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 group",
                className
            )}
        >
            {/* Image */}
            <div className="relative aspect-square overflow-hidden bg-muted">
                {product.mediaUrls[0] ? (
                    <Image
                        src={product.mediaUrls[0]}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-10 h-10 text-muted-foreground" />
                    </div>
                )}
                {discount > 0 && (
                    <div className="absolute top-3 left-3">
                        <Badge className="bg-red-500 text-white border-0 font-bold text-xs">
                            -{discount}%
                        </Badge>
                    </div>
                )}
                <div className="absolute top-3 right-3">
                    <Badge
                        variant="outline"
                        className={cn(
                            "text-xs font-medium backdrop-blur-sm bg-white/80",
                            platformBadgeColors[product.platform]
                        )}
                    >
                        {platformNames[product.platform]}
                    </Badge>
                </div>

                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                    <Link href={`/p/${product.slug}`}>
                        <Button size="sm" variant="secondary" className="h-8 gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            Lihat
                        </Button>
                    </Link>
                    <Link href={`/admin/editor/${product.id}`}>
                        <Button size="sm" variant="secondary" className="h-8 gap-1.5">
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
                <div>
                    <h3 className="font-semibold text-sm line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors">
                        {product.name}
                    </h3>
                </div>

                <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-violet-600">
                        {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(product.originalPrice)}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MousePointerClick className="w-3.5 h-3.5" />
                        <span>{formatNumber(product.totalClicks)} klik</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>⭐ {product.rating}</span>
                        <span>•</span>
                        <span>{formatNumber(product.sold)} terjual</span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <div className="flex-1 text-xs text-muted-foreground font-mono truncate bg-muted/50 px-2 py-1 rounded">
                        /p/{product.slug}
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                        <ExternalLink className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>
        </Card>
    );
}
