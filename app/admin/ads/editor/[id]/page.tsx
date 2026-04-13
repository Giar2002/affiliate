"use client";

import { useState, use, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    ArrowLeft,
    Save,
    Check,
    Eye,
    Palette,
    Megaphone,
    Wand2,
    Loader2,
    Type,
    Layout,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { type ProductCategory, categoryLabels } from "@/lib/dummy-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const accentColors = [
    { name: "Violet", value: "#8b5cf6" },
    { name: "Blue", value: "#3b82f6" },
    { name: "Emerald", value: "#10b981" },
    { name: "Rose", value: "#f43f5e" },
    { name: "Amber", value: "#f59e0b" },
    { name: "Orange", value: "#f97316" },
    { name: "Cyan", value: "#06b6d4" },
    { name: "Pink", value: "#ec4899" },
];

const adTemplates = [
    { value: "beauty", label: "Beauty", desc: "Elegan & soft, cocok untuk skincare/makeup" },
    { value: "tech", label: "Tech", desc: "Futuristik & neon, cocok untuk gadget" },
    { value: "sport", label: "Sport", desc: "Energik & bold, cocok untuk olahraga" },
    { value: "fashion", label: "Fashion", desc: "Stylish & minimal, cocok untuk pakaian" },
    { value: "lifestyle", label: "Lifestyle", desc: "Warm & cozy, cocok untuk produk rumah" },
];

export default function AdEditorPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [adTemplate, setAdTemplate] = useState("beauty");
    const [primaryColor, setPrimaryColor] = useState("#8b5cf6");
    const [headline, setHeadline] = useState("");
    const [subHeadline, setSubHeadline] = useState("");
    const [ctaText, setCtaText] = useState("Beli Sekarang 🛒");
    const [adDescription, setAdDescription] = useState("");
    const [saved, setSaved] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    // New custom fields
    const [customImage, setCustomImage] = useState<string>("");
    const [customPrice, setCustomPrice] = useState<number | "">("");
    const [customOriginalPrice, setCustomOriginalPrice] = useState<number | "">("");
    const [customVideoUrl, setCustomVideoUrl] = useState<string>("");
    const [promoEndTime, setPromoEndTime] = useState<string>("");
    const [customAffiliateUrl, setCustomAffiliateUrl] = useState<string>("");

    useEffect(() => {
        async function fetchProduct() {
            try {
                const res = await fetch(`/api/products/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    const p = data.product;
                    const adConfig = p.ad_config || {}; // Ensure adConfig is an object
                    setProduct(p);
                    setHeadline(adConfig.headline || p.name || "");
                    setSubHeadline(adConfig.subHeadline || "");
                    setCtaText(adConfig.ctaText || "Beli Sekarang 🛒");
                    setAdDescription(adConfig.description || p.description || "");
                    setPrimaryColor(adConfig.primaryColor || p.theme_config?.primaryColor || "#8b5cf6");
                    setAdTemplate(adConfig.template || p.category || "beauty");
                    
                    setCustomImage(adConfig.customImage || "");
                    setCustomPrice(adConfig.customPrice !== undefined && adConfig.customPrice !== null ? adConfig.customPrice : "");
                    setCustomOriginalPrice(adConfig.customOriginalPrice !== undefined && adConfig.customOriginalPrice !== null ? adConfig.customOriginalPrice : "");
                    setCustomVideoUrl(adConfig.customVideoUrl || "");
                    setPromoEndTime(adConfig.promoEndTime || "");
                    setCustomAffiliateUrl(adConfig.customAffiliateUrl || "");
                }
            } catch (error) {
                console.error("Failed to fetch product:", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchProduct();
    }, [id]);

    const handleSave = async () => {
        try {
            const res = await fetch(`/api/products/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ad_config: {
                        template: adTemplate,
                        primaryColor,
                        headline,
                        subHeadline,
                        ctaText,
                        description: adDescription,
                        customImage,
                        customPrice: customPrice !== "" ? parseInt(customPrice.toString().replace(/\D/g, "")) : null,
                        customOriginalPrice: customOriginalPrice !== "" ? parseInt(customOriginalPrice.toString().replace(/\D/g, "")) : null,
                        customVideoUrl,
                        promoEndTime,
                        customAffiliateUrl,
                    },
                    category: adTemplate as ProductCategory,
                }),
            });
            if (res.ok) {
                setSaved(true);
                toast.success("Konfigurasi Iklan berhasil disimpan!");
                setTimeout(() => setSaved(false), 2000);
            } else {
                toast.error("Gagal menyimpan Iklan.");
            }
        } catch (error) {
            console.error("Save failed:", error);
            toast.error("Terjadi kesalahan teknis.");
        }
    };

    const handleGenerateAdCopy = async () => {
        if (!product) return;
        setIsGenerating(true);
        try {
            const res = await fetch("/api/generate-description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: product.name,
                    category: adTemplate,
                    rawDescription: product.description,
                    platform: product.platform,
                }),
            });
            if (!res.ok) throw new Error("Failed");
            const data = await res.json();
            setAdDescription(data.description || "");
            if (data.shortTagline) setSubHeadline(data.shortTagline);
        } catch (error) {
            console.error("AI generate error:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return <div className="p-8 text-center text-muted-foreground">Produk tidak ditemukan.</div>;
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/admin/ads">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                            <Megaphone className="w-4 h-4 text-violet-600" />
                            Editor Iklan
                        </h2>
                        <p className="text-xs text-muted-foreground line-clamp-1">{product.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Link href={`/ad/${product.slug}`} target="_blank">
                        <Button variant="outline" size="sm" className="gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            Preview Iklan
                        </Button>
                    </Link>
                    <Button
                        size="sm"
                        onClick={handleSave}
                        className={cn(
                            "gap-1.5 transition-all",
                            saved
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
                        )}
                    >
                        {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                        {saved ? "Tersimpan" : "Simpan"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Settings */}
                <div className="space-y-5">
                    {/* Template */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Layout className="w-4 h-4 text-violet-600" />
                            Template Iklan
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {adTemplates.map((t) => (
                                <button
                                    key={t.value}
                                    onClick={() => setAdTemplate(t.value)}
                                    className={cn(
                                        "p-3 rounded-xl border-2 text-left transition-all",
                                        adTemplate === t.value
                                            ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20"
                                            : "border-muted hover:border-violet-200"
                                    )}
                                >
                                    <p className="font-semibold text-sm">{t.label}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{t.desc}</p>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Copy / Text */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Type className="w-4 h-4 text-violet-600" />
                            Teks Iklan
                        </h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm">Headline</Label>
                                <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="h-10" placeholder="Judul iklan yang menarik..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm">Sub-headline / Tagline</Label>
                                <Input value={subHeadline} onChange={(e) => setSubHeadline(e.target.value)} className="h-10" placeholder="Tagline pendek..." />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm">Deskripsi Iklan</Label>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-1.5 text-violet-600 border-violet-200 hover:bg-violet-50 h-7 text-xs"
                                        onClick={handleGenerateAdCopy}
                                        disabled={isGenerating}
                                    >
                                        {isGenerating ? (
                                            <><Loader2 className="w-3 h-3 animate-spin" /> Generating...</>
                                        ) : (
                                            <><Wand2 className="w-3 h-3" /> ✨ AI Generate</>
                                        )}
                                    </Button>
                                </div>
                                <Textarea
                                    value={adDescription}
                                    onChange={(e) => setAdDescription(e.target.value)}
                                    className="min-h-[100px] resize-none"
                                    placeholder="Deskripsi untuk halaman iklan..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm">Teks Tombol CTA</Label>
                                <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="h-10" />
                            </div>
                        </div>
                    </Card>

                    {/* Custom Media & Link */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Layout className="w-4 h-4 text-violet-600" /> {/* Reusing Layout icon or any other suitable icon */}
                             Media & Tautan Khusus
                        </h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm text-muted-foreground flex justify-between">
                                    <span>Gambar Khusus (URL)</span>
                                    <span className="text-[10px] uppercase">Opsional</span>
                                </Label>
                                <Input value={customImage} onChange={(e) => setCustomImage(e.target.value)} className="h-10" placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm text-muted-foreground flex justify-between">
                                    <span>Tautan Afiliasi Khusus</span>
                                    <span className="text-[10px] uppercase">Opsional</span>
                                </Label>
                                <Input value={customAffiliateUrl} onChange={(e) => setCustomAffiliateUrl(e.target.value)} className="h-10" placeholder="https://shopee.co.id/..." />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                     <Label className="text-sm text-muted-foreground flex justify-between">
                                        <span>Harga Khusus (Rp)</span>
                                        <span className="text-[10px] uppercase">Opsional</span>
                                    </Label>
                                    <Input 
                                        type="number"
                                        value={customPrice} 
                                        onChange={(e) => setCustomPrice(e.target.value === "" ? "" : Number(e.target.value))} 
                                        className="h-10" 
                                        placeholder={product.price?.toString()} 
                                    />
                                </div>
                                <div className="space-y-2">
                                     <Label className="text-sm text-muted-foreground flex justify-between">
                                        <span>Harga Coret Khusus (Rp)</span>
                                        <span className="text-[10px] uppercase">Opsional</span>
                                    </Label>
                                    <Input 
                                        type="number"
                                        value={customOriginalPrice} 
                                        onChange={(e) => setCustomOriginalPrice(e.target.value === "" ? "" : Number(e.target.value))} 
                                        className="h-10" 
                                        placeholder={product.original_price?.toString() || "0"} 
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Link YouTube Video Review (Opsional)</Label>
                                <Input
                                    placeholder="Contoh: https://youtube.com/watch?v=..."
                                    value={customVideoUrl}
                                    onChange={(e) => setCustomVideoUrl(e.target.value)}
                                    className="bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 focus:ring-violet-500"
                                />
                                <p className="text-xs text-muted-foreground">Video akan ditampilkan sebagai pop-up di landing page khusus.</p>
                            </div>
                            <div className="col-span-2 space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    Batas Waktu Promo (Countdown Timer)
                                    <span className="text-[10px] uppercase tracking-wider font-bold bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400 px-1.5 py-0.5 rounded">Baru</span>
                                </Label>
                                <Input
                                    type="datetime-local"
                                    value={promoEndTime}
                                    onChange={(e) => setPromoEndTime(e.target.value)}
                                    className="bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 focus:ring-violet-500"
                                />
                                <p className="text-xs text-muted-foreground">Pilih tanggal dan waktu untuk menampilkan hitung mundur (countdown) di landing page. Jika dikosongkan, hitung mundur tidak akan muncul.</p>
                            </div>
                        </div>
                    </Card>

                    {/* Theme */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Palette className="w-4 h-4 text-violet-600" />
                            Warna
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {accentColors.map((c) => (
                                <button
                                    key={c.value}
                                    onClick={() => setPrimaryColor(c.value)}
                                    className={cn(
                                        "w-8 h-8 rounded-full transition-all",
                                        primaryColor === c.value ? "ring-2 ring-offset-2 scale-110" : "hover:scale-105"
                                    )}
                                    style={{ backgroundColor: c.value }}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Preview */}
                <Card className="p-0 border-0 shadow-sm overflow-hidden sticky top-4">
                    <div className="bg-muted/30 p-3 border-b flex items-center gap-2">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-400" />
                            <div className="w-3 h-3 rounded-full bg-yellow-400" />
                            <div className="w-3 h-3 rounded-full bg-green-400" />
                        </div>
                        <span className="text-xs text-muted-foreground font-mono ml-2">
                            /ad/{product.slug}
                        </span>
                    </div>
                    <div className="p-6 space-y-4 bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
                        {/* Mini Ad Preview */}
                        <div className="text-center space-y-2">
                            {customImage || product.media_urls?.[0] ? (
                                <img
                                    src={customImage || product.media_urls[0]}
                                    alt={product.name}
                                    className="w-20 h-20 rounded-2xl mx-auto object-cover"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-2xl mx-auto bg-muted/60" />
                            )}
                            <h3 className="font-bold text-base" style={{ color: primaryColor }}>{headline || product.name}</h3>
                            {subHeadline && <p className="text-xs text-muted-foreground italic">{subHeadline}</p>}
                        </div>

                        <p className="text-xs text-muted-foreground text-center line-clamp-3">
                            {adDescription || product.description}
                        </p>

                        <div className="text-center flex flex-col items-center">
                            <span className="text-lg font-bold" style={{ color: primaryColor }}>
                                Rp {(customPrice ? parseInt(customPrice.toString().replace(/\D/g, "")) : product.price || 0).toLocaleString("id-ID")}
                            </span>
                            {(customOriginalPrice || product.original_price) && (
                                <span className="text-xs text-muted-foreground line-through">
                                     Rp {(customOriginalPrice ? parseInt(customOriginalPrice.toString().replace(/\D/g, "")) : product.original_price || 0).toLocaleString("id-ID")}
                                </span>
                            )}
                        </div>

                        <button
                            className="w-full py-2.5 rounded-xl text-white text-sm font-bold transition-all hover:opacity-90"
                            style={{ backgroundColor: primaryColor }}
                        >
                            {ctaText}
                        </button>

                        <div className="text-center">
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground">
                                Template: {adTemplates.find(t => t.value === adTemplate)?.label}
                            </span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
