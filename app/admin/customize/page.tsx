"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Save,
    Check,
    Eye,
    Store,
    Palette,
    Type,
    Image as ImageIcon,
    Loader2,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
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
    { name: "Indigo", value: "#6366f1" },
];

export default function CustomizeStorefrontPage() {
    const [storeName, setStoreName] = useState("AffiliateHub");
    const [storeTagline, setStoreTagline] = useState("Temukan produk terbaik dengan harga spesial");
    const [accentColor, setAccentColor] = useState("#8b5cf6");
    const [gridCols, setGridCols] = useState("4");
    const [heroText, setHeroText] = useState("Rekomendasi Produk Pilihan");
    const [heroSubtext, setHeroSubtext] = useState("Koleksi produk berkualitas dari berbagai marketplace terpercaya");
    const [saved, setSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function loadConfig() {
            try {
                const res = await fetch("/api/config");
                if (res.ok) {
                    const data = await res.json();
                    setStoreName(data.storeName || "AffiliateHub");
                    setStoreTagline(data.storeTagline || "");
                    setAccentColor(data.accentColor || "#8b5cf6");
                    setGridCols(data.gridCols || "4");
                    setHeroText(data.heroText || "");
                    setHeroSubtext(data.heroSubtext || "");
                }
            } catch { /* ignore */ }
        }
        loadConfig();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const config = { storeName, storeTagline, accentColor, gridCols, heroText, heroSubtext };
            const res = await fetch("/api/config", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(config),
            });
            if (res.ok) {
                setSaved(true);
                toast.success("Konfigurasi toko berhasil disimpan!");
                setTimeout(() => setSaved(false), 2000);
            } else {
                throw new Error("Failed to save");
            }
        } catch {
            toast.error("Gagal menyimpan konfigurasi");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                        <Store className="w-5 h-5 text-violet-600" />
                        Kustomisasi Storefront
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        Atur tampilan halaman toko publik kamu (halaman utama)
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Link href="/" target="_blank">
                        <Button variant="outline" size="sm" className="gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            Preview Toko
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
                <div className="space-y-6">
                    {/* Branding */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Type className="w-4 h-4 text-violet-600" />
                            Branding
                        </h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm">Nama Toko</Label>
                                <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="h-10" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm">Tagline</Label>
                                <Input value={storeTagline} onChange={(e) => setStoreTagline(e.target.value)} className="h-10" />
                            </div>
                        </div>
                    </Card>

                    {/* Hero Section */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <ImageIcon className="w-4 h-4 text-violet-600" />
                            Hero Section
                        </h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm">Judul Hero</Label>
                                <Input value={heroText} onChange={(e) => setHeroText(e.target.value)} className="h-10" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm">Sub-judul Hero</Label>
                                <Textarea value={heroSubtext} onChange={(e) => setHeroSubtext(e.target.value)} className="resize-none min-h-[60px]" />
                            </div>
                        </div>
                    </Card>

                    {/* Theme */}
                    <Card className="p-5 border-0 shadow-sm">
                        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
                            <Palette className="w-4 h-4 text-violet-600" />
                            Tema & Layout
                        </h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm">Warna Aksen</Label>
                                <div className="flex flex-wrap gap-2">
                                    {accentColors.map((c) => (
                                        <button
                                            key={c.value}
                                            onClick={() => setAccentColor(c.value)}
                                            className={cn(
                                                "w-8 h-8 rounded-full transition-all",
                                                accentColor === c.value ? "ring-2 ring-offset-2 scale-110" : "hover:scale-105"
                                            )}
                                            style={{ backgroundColor: c.value }}
                                            title={c.name}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm">Kolom Grid Produk (Desktop)</Label>
                                <div className="flex gap-2">
                                    {["3", "4", "5"].map((cols) => (
                                        <Button
                                            key={cols}
                                            variant={gridCols === cols ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => setGridCols(cols)}
                                            className={gridCols === cols ? "bg-violet-600 hover:bg-violet-700" : ""}
                                        >
                                            {cols} Kolom
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Preview */}
                <Card className="p-0 border-0 shadow-sm overflow-hidden">
                    <div className="bg-muted/30 p-3 border-b flex items-center gap-2">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-400" />
                            <div className="w-3 h-3 rounded-full bg-yellow-400" />
                            <div className="w-3 h-3 rounded-full bg-green-400" />
                        </div>
                        <span className="text-xs text-muted-foreground font-mono ml-2">localhost:3000</span>
                    </div>
                    <div className="p-6 space-y-6">
                        {/* Mini Header Preview */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: accentColor }}>
                                    {storeName.charAt(0)}
                                </div>
                                <span className="font-bold text-sm">{storeName}</span>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-16 h-6 rounded bg-muted/50" />
                            </div>
                        </div>

                        {/* Mini Hero Preview */}
                        <div className="text-center py-6 rounded-xl" style={{ background: `linear-gradient(135deg, ${accentColor}15 0%, ${accentColor}05 100%)` }}>
                            <h3 className="text-sm font-bold">{heroText}</h3>
                            <p className="text-xs text-muted-foreground mt-1 max-w-[250px] mx-auto">{heroSubtext}</p>
                        </div>

                        {/* Mini Grid Preview */}
                        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
                            {Array.from({ length: parseInt(gridCols) * 2 }, (_, i) => (
                                <div key={i} className="space-y-1.5">
                                    <div className="aspect-square rounded bg-muted/60 animate-pulse" />
                                    <div className="h-2 rounded bg-muted/40 w-3/4" />
                                    <div className="h-2 rounded w-1/2" style={{ backgroundColor: `${accentColor}40` }} />
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
