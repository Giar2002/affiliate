"use client";

import { useState, use, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Save,
    Eye,
    Palette,
    Type,
    Layout,
    MousePointerClick,
    ExternalLink,
    Check,
    Star,
    Truck,
    Shield,
    ArrowLeft,
    Store,
    Loader2,
    Package,
} from "lucide-react";
import {
    formatPrice,
    getDiscountPercentage,
    platformNames,
    categoryLabels,
    normalizeProduct,
    type ProductCategory,
    type Product,
} from "@/lib/dummy-data";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const colorPresets = [
    { name: "Violet", value: "#8b5cf6" },
    { name: "Blue", value: "#3b82f6" },
    { name: "Emerald", value: "#10b981" },
    { name: "Rose", value: "#f43f5e" },
    { name: "Amber", value: "#f59e0b" },
    { name: "Orange", value: "#f97316" },
    { name: "Cyan", value: "#06b6d4" },
    { name: "Pink", value: "#ec4899" },
];

const layouts = [
    { value: "standard", label: "Standard", desc: "Layout klasik e-commerce" },
    { value: "hero", label: "Hero", desc: "Gambar besar di atas" },
    { value: "minimal", label: "Minimal", desc: "Bersih dan sederhana" },
];

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [primaryColor, setPrimaryColor] = useState("#8b5cf6");
    const [layoutStyle, setLayoutStyle] = useState<"standard" | "hero" | "minimal">("standard");
    const [category, setCategory] = useState<ProductCategory>("fashion");
    const [ctaText, setCtaText] = useState("Beli Sekarang");
    const [saved, setSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function fetchProduct() {
            try {
                const res = await fetch(`/api/products/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    const p = normalizeProduct(data.product);
                    setProduct(p);
                    setPrimaryColor(p.themeConfig.primaryColor);
                    setLayoutStyle(p.themeConfig.layout);
                    setCategory(p.category);
                }
            } catch { /* ignore */ }
            setIsLoading(false);
        }
        fetchProduct();
    }, [id]);

    const discount = product ? getDiscountPercentage(product.price, product.originalPrice) : 0;

    const handleSave = async () => {
        if (!product) return;
        setIsSaving(true);
        try {
            const res = await fetch(`/api/products/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    category,
                    theme_config: {
                        primaryColor,
                        layout: layoutStyle,
                        fontFamily: "Inter",
                    },
                }),
            });
            if (res.ok) {
                setSaved(true);
                setTimeout(() => setSaved(false), 2000);
            }
        } catch { /* ignore */ }
        setIsSaving(false);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="text-center py-20 space-y-4">
                <Package className="w-12 h-12 text-muted-foreground mx-auto" />
                <h3 className="font-bold text-lg">Produk Tidak Ditemukan</h3>
                <Link href="/admin/products">
                    <Button variant="outline" className="gap-2 mt-2">
                        <ArrowLeft className="w-4 h-4" /> Kembali
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/admin/products">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-lg font-bold tracking-tight">Editor Produk</h2>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                            {product.name}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Link href={`/p/${product.slug}`} target="_blank">
                        <Button variant="outline" size="sm" className="gap-1.5 hidden md:flex">
                            <Store className="w-3.5 h-3.5" />
                            Lihat Toko
                        </Button>
                    </Link>
                    <Link href={`/ad/${product.slug}`} target="_blank">
                        <Button variant="outline" size="sm" className="gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            Preview Iklan
                        </Button>
                    </Link>
                    <Button
                        size="sm"
                        onClick={handleSave}
                        disabled={isSaving}
                        className={cn(
                            "gap-1.5 transition-all",
                            saved
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
                        )}
                    >
                        {isSaving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : saved ? (
                            <Check className="w-3.5 h-3.5" />
                        ) : (
                            <Save className="w-3.5 h-3.5" />
                        )}
                        {isSaving ? "Menyimpan..." : saved ? "Tersimpan" : "Simpan"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Settings Panel */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Color Picker */}
                    <Card className="p-5 border-0 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <Palette className="w-4 h-4 text-violet-500" />
                            <h3 className="font-semibold text-sm">Warna Utama</h3>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {colorPresets.map((color) => (
                                <button
                                    key={color.value}
                                    onClick={() => setPrimaryColor(color.value)}
                                    className={cn(
                                        "w-full aspect-square rounded-xl transition-all hover:scale-105",
                                        primaryColor === color.value &&
                                        "ring-2 ring-offset-2 ring-violet-500"
                                    )}
                                    style={{ backgroundColor: color.value }}
                                    title={color.name}
                                />
                            ))}
                        </div>
                        <div className="mt-3">
                            <Label className="text-xs text-muted-foreground">Custom hex</Label>
                            <Input
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="mt-1 h-9 text-sm font-mono"
                            />
                        </div>
                    </Card>

                    {/* Layout Selection */}
                    <Card className="p-5 border-0 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <Layout className="w-4 h-4 text-violet-500" />
                            <h3 className="font-semibold text-sm">Layout</h3>
                        </div>
                        <div className="space-y-2">
                            {layouts.map((layout) => (
                                <button
                                    key={layout.value}
                                    onClick={() => setLayoutStyle(layout.value as typeof layoutStyle)}
                                    className={cn(
                                        "w-full p-3 rounded-xl text-left transition-all border",
                                        layoutStyle === layout.value
                                            ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30"
                                            : "border-transparent hover:bg-muted/50"
                                    )}
                                >
                                    <p className="font-medium text-sm">{layout.label}</p>
                                    <p className="text-xs text-muted-foreground">{layout.desc}</p>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Category Selector */}
                    <Card className="p-5 border-0 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <Palette className="w-4 h-4 text-violet-500" />
                            <h3 className="font-semibold text-sm">Kategori & Template Iklan</h3>
                        </div>
                        <Select value={category} onValueChange={(v) => setCategory(v as ProductCategory)}>
                            <SelectTrigger className="h-9">
                                <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                {(Object.entries(categoryLabels) as [ProductCategory, string][]).map(
                                    ([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    )
                                )}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-2">
                            Setiap kategori punya template khusus untuk halaman iklan (ads).
                        </p>
                    </Card>

                    {/* CTA Button */}
                    <Card className="p-5 border-0 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <MousePointerClick className="w-4 h-4 text-violet-500" />
                            <h3 className="font-semibold text-sm">Tombol CTA</h3>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <Label className="text-xs text-muted-foreground">
                                    Teks Tombol
                                </Label>
                                <Input
                                    value={ctaText}
                                    onChange={(e) => setCtaText(e.target.value)}
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground">
                                    Preview Tombol
                                </Label>
                                <button
                                    className="w-full mt-2 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {ctaText}
                                </button>
                            </div>
                        </div>
                    </Card>

                    {/* Font Selection */}
                    <Card className="p-5 border-0 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <Type className="w-4 h-4 text-violet-500" />
                            <h3 className="font-semibold text-sm">Tipografi</h3>
                        </div>
                        <Select defaultValue="inter">
                            <SelectTrigger className="h-9">
                                <SelectValue placeholder="Pilih font" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="inter">Inter</SelectItem>
                                <SelectItem value="poppins">Poppins</SelectItem>
                                <SelectItem value="roboto">Roboto</SelectItem>
                                <SelectItem value="montserrat">Montserrat</SelectItem>
                            </SelectContent>
                        </Select>
                    </Card>
                </div>

                {/* Live Preview Panel */}
                <Card className="lg:col-span-3 border-0 shadow-sm overflow-hidden">
                    <div className="bg-muted/30 px-4 py-2 flex items-center justify-between border-b">
                        <div className="flex items-center gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-400" />
                                <div className="w-3 h-3 rounded-full bg-amber-400" />
                                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                            </div>
                            <span className="text-xs text-muted-foreground font-mono ml-2">
                                /p/{product.slug}
                            </span>
                        </div>
                        <Link href={`/p/${product.slug}`}>
                            <Button variant="ghost" size="icon" className="h-6 w-6">
                                <ExternalLink className="w-3 h-3" />
                            </Button>
                        </Link>
                    </div>

                    {/* Preview Content */}
                    <div className="p-4 max-h-[700px] overflow-y-auto bg-white">
                        {/* Product Images */}
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-muted mb-4">
                            {product.mediaUrls[0] ? (
                                <Image
                                    src={product.mediaUrls[0]}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-12 h-12 text-zinc-400" />
                                </div>
                            )}
                            {discount > 0 && (
                                <div
                                    className="absolute top-3 left-3 px-2 py-1 rounded-lg text-white text-xs font-bold"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    -{discount}%
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {product.mediaUrls.length > 0 && (
                            <div className="flex gap-2 mb-4">
                                {product.mediaUrls.map((url: string, i: number) => (
                                    <div
                                        key={i}
                                        className={cn(
                                            "w-16 h-16 rounded-lg overflow-hidden bg-muted relative cursor-pointer border-2 transition-all",
                                            i === 0 ? "border-current" : "border-transparent opacity-60 hover:opacity-100"
                                        )}
                                        style={{ borderColor: i === 0 ? primaryColor : "transparent" }}
                                    >
                                        <Image
                                            src={url}
                                            alt=""
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Product Info */}
                        <Badge
                            variant="outline"
                            className="text-xs mb-2"
                        >
                            {platformNames[product.platform]}
                        </Badge>
                        <h2 className="text-lg font-bold leading-snug">{product.name}</h2>

                        <div className="flex items-baseline gap-2 mt-2">
                            <span
                                className="text-2xl font-bold"
                                style={{ color: primaryColor }}
                            >
                                {formatPrice(product.price)}
                            </span>
                            {product.originalPrice && (
                                <span className="text-sm text-muted-foreground line-through">
                                    {formatPrice(product.originalPrice)}
                                </span>
                            )}
                        </div>

                        {/* Rating & Sold */}
                        <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                <span className="font-medium text-foreground">
                                    {product.rating}
                                </span>
                            </div>
                            <Separator orientation="vertical" className="h-4" />
                            <span>{product.sold.toLocaleString()} terjual</span>
                        </div>

                        {/* Trust Badges */}
                        <div className="flex gap-3 mt-4">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Truck className="w-3.5 h-3.5" />
                                <span>Gratis Ongkir</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Shield className="w-3.5 h-3.5" />
                                <span>100% Original</span>
                            </div>
                        </div>

                        <Separator className="my-4" />

                        {/* Description */}
                        <div>
                            <h4 className="font-semibold text-sm mb-2">Deskripsi</h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        {/* CTA Button */}
                        <button
                            className="w-full mt-6 py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 shadow-lg"
                            style={{
                                backgroundColor: primaryColor,
                                boxShadow: `0 8px 25px ${primaryColor}40`,
                            }}
                        >
                            {ctaText}
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
