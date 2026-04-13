"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Link2,
    Upload,
    FileSpreadsheet,
    Loader2,
    CheckCircle2,
    ImagePlus,
    Video,
    Sparkles,
    ArrowRight,
    AlertCircle,
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoryLabels, type ProductCategory } from "@/lib/dummy-data";

type ParseState = "idle" | "loading" | "success" | "error";

interface ParsedProduct {
    name: string;
    description: string;
    image: string;
    price: string;
    platform: string;
}

export default function AddProductPage() {
    const router = useRouter();
    const [url, setUrl] = useState("");
    const [parseState, setParseState] = useState<ParseState>("idle");
    const [parsedProduct, setParsedProduct] = useState<ParsedProduct | null>(null);
    const [detectedPlatform, setDetectedPlatform] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<ProductCategory>("fashion");
    const [activeTab, setActiveTab] = useState("smart-link");
    const [isSaving, setIsSaving] = useState(false);

    // Manual form state
    const [manualName, setManualName] = useState("");
    const [manualAffiliateUrl, setManualAffiliateUrl] = useState("");
    const [manualCategory, setManualCategory] = useState<ProductCategory>("fashion");
    const [manualDescription, setManualDescription] = useState("");
    const [manualPrice, setManualPrice] = useState("");
    const [manualOriginalPrice, setManualOriginalPrice] = useState("");
    const [manualVideoUrl, setManualVideoUrl] = useState("");

    function detectPlatformFromUrl(url: string): string {
        if (url.includes("shopee")) return "shopee";
        if (url.includes("tokopedia")) return "tokopedia";
        if (url.includes("tiktok")) return "tiktok";
        return "shopee";
    }

    async function saveProduct(data: {
        name: string;
        description: string;
        price: number;
        original_price?: number;
        affiliate_url: string;
        media_urls: string[];
        platform: string;
        category: ProductCategory;
        video_url?: string;
    }) {
        setIsSaving(true);
        try {
            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Unknown error" }));
                throw new Error(err.error || "Gagal menyimpan produk");
            }
            const result = await res.json();
            toast.success("Produk berhasil ditambahkan!");
            const productId = result.product?.id || result.id;
            if (productId) {
                router.push(`/admin/editor/${productId}`);
            } else {
                router.push("/admin/products");
            }
        } catch (err: any) {
            toast.error(err.message || "Gagal menyimpan produk");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleManualSave() {
        if (!manualName.trim()) {
            toast.error("Nama produk wajib diisi");
            return;
        }
        if (!manualAffiliateUrl.trim()) {
            toast.error("Link affiliate wajib diisi");
            return;
        }
        if (!manualPrice || Number(manualPrice) <= 0) {
            toast.error("Harga wajib diisi dan harus lebih dari 0");
            return;
        }
        await saveProduct({
            name: manualName.trim(),
            description: manualDescription.trim(),
            price: Number(manualPrice),
            original_price: manualOriginalPrice ? Number(manualOriginalPrice) : undefined,
            affiliate_url: manualAffiliateUrl.trim(),
            media_urls: [],
            platform: detectPlatformFromUrl(manualAffiliateUrl),
            category: manualCategory,
            video_url: manualVideoUrl.trim() || undefined,
        });
    }
    const handlePasteLink = async () => {
        if (!url) return;

        // Detect platform
        // Detect platform from URL structure
        let platform = "Lainnya";
        if (url.includes("shopee")) platform = "Shopee";
        else if (url.includes("tokopedia")) platform = "Tokopedia";
        else if (url.includes("tiktok")) platform = "TikTok Shop";

        setDetectedPlatform(platform);
        setParseState("loading");

        try {
            const response = await fetch('/api/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });

            if (!response.ok) {
                throw new Error('Gagal mengambil data produk');
            }

            const data = await response.json();

            // Auto-detect category based on name (simple keyword matching)
            const n = data.name.toLowerCase();
            if (n.includes("tas") || n.includes("baju") || n.includes("celana") || n.includes("sepatu")) setSelectedCategory("fashion");
            else if (n.includes("serum") || n.includes("lipstik") || n.includes("skincare") || n.includes("makeup")) setSelectedCategory("beauty");
            else if (n.includes("hp") || n.includes("laptop") || n.includes("earphone") || n.includes("kabel")) setSelectedCategory("elektronik");
            else if (n.includes("sepeda") || n.includes("raket") || n.includes("bola") || n.includes("gym")) setSelectedCategory("olahraga");

            setParsedProduct(data);
            setParseState("success");
        } catch (error) {
            console.error(error);
            setParseState("error");
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Tambah Produk Baru</h2>
                <p className="text-muted-foreground mt-1">
                    Paste link affiliate, isi manual, atau upload CSV untuk membuat landing page.
                </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full grid-cols-3 h-12 bg-muted/50">
                    <TabsTrigger
                        value="smart-link"
                        className="gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                    >
                        <Link2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Smart Link</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="manual"
                        className="gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                    >
                        <Upload className="w-4 h-4" />
                        <span className="hidden sm:inline">Manual</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="csv"
                        className="gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                    >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span className="hidden sm:inline">CSV Upload</span>
                    </TabsTrigger>
                </TabsList>

                {/* ===================== TAB 1: Smart Link ===================== */}
                <TabsContent value="smart-link" className="space-y-6">
                    <Card className="p-6 border-0 shadow-sm">
                        <div className="space-y-4">
                            <div>
                                <Label className="text-sm font-semibold">Link Affiliate</Label>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Tempel link produk dari Shopee, Tokopedia, atau TikTok Shop
                                </p>
                            </div>

                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        placeholder="https://shopee.co.id/product/..."
                                        className="pl-9 h-12 text-sm border-muted bg-muted/30 focus-visible:ring-violet-500/40"
                                        value={url}
                                        onChange={(e) => {
                                            setUrl(e.target.value);
                                            setParseState("idle");
                                            setParsedProduct(null);

                                            // Auto-detect platform
                                            const v = e.target.value.toLowerCase();
                                            if (v.includes("shopee")) setDetectedPlatform("Shopee");
                                            else if (v.includes("tokopedia") || v.includes("tokped"))
                                                setDetectedPlatform("Tokopedia");
                                            else if (v.includes("tiktok"))
                                                setDetectedPlatform("TikTok Shop");
                                            else setDetectedPlatform(null);
                                        }}
                                    />
                                </div>
                                <Button
                                    onClick={handlePasteLink}
                                    disabled={!url || parseState === "loading"}
                                    className="h-12 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white gap-2"
                                >
                                    {parseState === "loading" ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-4 h-4" />
                                    )}
                                    Proses
                                </Button>
                            </div>

                            {/* Platform Detection */}
                            {detectedPlatform && (
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            "text-xs",
                                            detectedPlatform === "Shopee" &&
                                            "border-orange-300 text-orange-600 bg-orange-50",
                                            detectedPlatform === "Tokopedia" &&
                                            "border-emerald-300 text-emerald-600 bg-emerald-50",
                                            detectedPlatform === "TikTok Shop" &&
                                            "border-zinc-300 text-zinc-700 bg-zinc-50"
                                        )}
                                    >
                                        {detectedPlatform} terdeteksi
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Loading State */}
                    {parseState === "loading" && (
                        <Card className="p-8 border-0 shadow-sm">
                            <div className="flex flex-col items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
                                </div>
                                <div className="text-center">
                                    <p className="font-semibold">Mengekstrak data produk...</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Sedang mengambil gambar, judul, dan detail dari{" "}
                                        {detectedPlatform}
                                    </p>
                                </div>
                                <div className="w-full max-w-xs space-y-2 mt-2">
                                    <div className="h-3 rounded-full bg-muted animate-shimmer" />
                                    <div className="h-3 rounded-full bg-muted animate-shimmer w-3/4" />
                                    <div className="h-3 rounded-full bg-muted animate-shimmer w-1/2" />
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Success State — Parsed Product Preview */}
                    {parseState === "success" && parsedProduct && (
                        <Card className="overflow-hidden border-0 shadow-sm animate-fade-in-up">
                            <div className="bg-emerald-50 dark:bg-emerald-950/30 px-6 py-3 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                    Data berhasil diekstrak dari {parsedProduct.platform}
                                </span>
                            </div>
                            <div className="p-6">
                                <div className="flex gap-6 flex-col sm:flex-row">
                                    <div className="w-full sm:w-48 h-48 rounded-xl overflow-hidden bg-muted relative shrink-0">
                                        <Image
                                            src={parsedProduct.image}
                                            alt={parsedProduct.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        <h3 className="text-lg font-bold">{parsedProduct.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {parsedProduct.description}
                                        </p>
                                        <p className="text-xl font-bold text-violet-600">
                                            {parsedProduct.price}
                                        </p>

                                        {/* Category Selector */}
                                        <div className="space-y-1.5 pt-1">
                                            <Label className="text-xs font-semibold text-muted-foreground">Kategori Produk</Label>
                                            <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as ProductCategory)}>
                                                <SelectTrigger className="h-9">
                                                    <SelectValue placeholder="Pilih kategori..." />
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
                                        </div>

                                        <div className="flex gap-2 pt-2">
                                            <Button
                                                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white gap-2"
                                                disabled={isSaving}
                                                onClick={async () => {
                                                    if (!parsedProduct) return;
                                                    await saveProduct({
                                                        name: parsedProduct.name,
                                                        description: parsedProduct.description,
                                                        price: parseInt(parsedProduct.price.replace(/\D/g, "")) || 0,
                                                        affiliate_url: url,
                                                        media_urls: parsedProduct.image ? [parsedProduct.image] : [],
                                                        platform: detectPlatformFromUrl(url),
                                                        category: selectedCategory,
                                                    });
                                                }}
                                            >
                                                {isSaving ? (
                                                    <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                                                ) : (
                                                    <>Lanjut Kustomisasi <ArrowRight className="w-4 h-4" /></>
                                                )}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() => setActiveTab("manual")}
                                            >
                                                Edit Detail
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}
                </TabsContent>

                {/* ===================== TAB 2: Manual Entry ===================== */}
                <TabsContent value="manual" className="space-y-6">
                    <Card className="p-6 border-0 shadow-sm">
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="font-semibold text-sm">
                                        Nama Produk
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="cth: Tas Kulit Premium"
                                        className="h-11"
                                        value={manualName}
                                        onChange={(e) => setManualName(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="affiliate-url" className="font-semibold text-sm">
                                        Link Affiliate
                                    </Label>
                                    <Input
                                        id="affiliate-url"
                                        placeholder="https://shopee.co.id/..."
                                        className="h-11"
                                        value={manualAffiliateUrl}
                                        onChange={(e) => setManualAffiliateUrl(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Category Selector */}
                            <div className="space-y-2">
                                <Label className="font-semibold text-sm">Kategori Produk</Label>
                                <Select value={manualCategory} onValueChange={(v) => setManualCategory(v as ProductCategory)}>
                                    <SelectTrigger className="h-11">
                                        <SelectValue placeholder="Pilih kategori produk..." />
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
                                <p className="text-xs text-muted-foreground">
                                    Kategori menentukan template landing page yang digunakan
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description" className="font-semibold text-sm">
                                    Deskripsi Produk
                                </Label>
                                <Textarea
                                    id="description"
                                    placeholder="Tulis deskripsi produk yang menarik..."
                                    className="min-h-[120px] resize-none"
                                    value={manualDescription}
                                    onChange={(e) => setManualDescription(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label htmlFor="price" className="font-semibold text-sm">
                                        Harga (Rp)
                                    </Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        placeholder="299000"
                                        className="h-11"
                                        value={manualPrice}
                                        onChange={(e) => setManualPrice(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="original-price" className="font-semibold text-sm">
                                        Harga Asli / Coret (Rp)
                                    </Label>
                                    <Input
                                        id="original-price"
                                        type="number"
                                        placeholder="450000"
                                        className="h-11"
                                        value={manualOriginalPrice}
                                        onChange={(e) => setManualOriginalPrice(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Photo Upload Area */}
                            <div className="space-y-2">
                                <Label className="font-semibold text-sm">Foto Produk</Label>
                                <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-8 flex flex-col items-center gap-3 hover:border-violet-400 hover:bg-violet-50/50 transition-all cursor-pointer">
                                    <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                                        <ImagePlus className="w-6 h-6 text-violet-600" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-medium">
                                            Drag & drop foto di sini
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            atau klik untuk memilih file (PNG, JPG, max 5MB)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Video URL */}
                            <div className="space-y-2">
                                <Label htmlFor="video-url" className="font-semibold text-sm">
                                    Video URL (Opsional)
                                </Label>
                                <div className="relative">
                                    <Video className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="video-url"
                                        placeholder="https://youtube.com/watch?v=..."
                                        className="pl-9 h-11"
                                        value={manualVideoUrl}
                                        onChange={(e) => setManualVideoUrl(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold gap-2"
                                disabled={isSaving}
                                onClick={handleManualSave}
                            >
                                {isSaving ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                                ) : (
                                    <><Sparkles className="w-4 h-4" /> Buat Landing Page</>
                                )}
                            </Button>
                        </div>
                    </Card>
                </TabsContent>

                {/* ===================== TAB 3: CSV Upload ===================== */}
                <TabsContent value="csv" className="space-y-6">
                    <Card className="p-6 border-0 shadow-sm">
                        <div className="space-y-5">
                            <div className="text-center">
                                <h3 className="font-semibold text-lg">Upload Masal via CSV</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Buat ratusan landing page sekaligus dengan file CSV
                                </p>
                            </div>

                            {/* CSV Upload Area */}
                            <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-12 flex flex-col items-center gap-4 hover:border-violet-400 hover:bg-violet-50/50 transition-all cursor-pointer">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                                    <FileSpreadsheet className="w-8 h-8 text-violet-600" />
                                </div>
                                <div className="text-center">
                                    <p className="font-medium">Drag & drop file CSV di sini</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        atau klik untuk memilih file
                                    </p>
                                </div>
                                <Button variant="outline" className="gap-2 mt-2">
                                    <Upload className="w-4 h-4" />
                                    Pilih File
                                </Button>
                            </div>

                            {/* CSV Format Guide */}
                            <div className="bg-muted/30 rounded-xl p-4">
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-medium">Format CSV yang dibutuhkan:</p>
                                        <code className="text-xs bg-muted px-2 py-1 rounded mt-2 block overflow-x-auto">
                                            nama,deskripsi,harga,harga_asli,link_affiliate,foto_url
                                        </code>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold gap-2"
                                disabled
                            >
                                <Sparkles className="w-4 h-4" />
                                Proses CSV (0 produk)
                            </Button>
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
