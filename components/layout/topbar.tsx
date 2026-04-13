"use client";

import { usePathname, useRouter } from "next/navigation";
import { Bell, Search, Menu, LogOut, Megaphone, Paintbrush } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import {
    LayoutDashboard,
    PlusCircle,
    Package,
    BarChart3,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/add", label: "Tambah Produk", icon: PlusCircle },
    { href: "/admin/products", label: "Produk", icon: Package },
    { href: "/admin/ads", label: "Iklan", icon: Megaphone },
    { href: "/admin/analytics", label: "Analitik", icon: BarChart3 },
    { href: "/admin/customize", label: "Kustomisasi", icon: Paintbrush },
];

const pageTitles: Record<string, string> = {
    "/admin": "Dashboard",
    "/admin/add": "Tambah Produk",
    "/admin/products": "Kelola Produk",
    "/admin/ads": "Landing Page Iklan",
    "/admin/analytics": "Analitik",
    "/admin/customize": "Kustomisasi Toko",
};

function getPageTitle(pathname: string): string {
    if (pathname.startsWith("/admin/editor")) return "Editor Produk";
    if (pathname.startsWith("/admin/ads/editor")) return "Editor Iklan";
    return pageTitles[pathname] || "Dashboard";
}

export function Topbar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        if (isSupabaseConfigured) {
            await supabase.auth.signOut();
        }
        // Clear dummy auth token cookie
        document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        router.push("/login");
        router.refresh();
    };

    return (
        <header className="sticky top-0 z-40 flex items-center h-16 px-4 md:px-6 border-b border-border/50 bg-background/80 backdrop-blur-xl">
            {/* Mobile Menu */}
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden mr-2">
                        <Menu className="w-5 h-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[260px] bg-zinc-950 border-white/5 p-0">
                    <div className="flex items-center gap-3 px-5 h-16 border-b border-white/5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                            AffiliateHub
                        </span>
                    </div>
                    <nav className="px-3 py-4 space-y-1">
                        {navItems.map((item) => {
                            const isActive =
                                pathname === item.href ||
                                (item.href !== "/admin" && pathname.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                                        isActive
                                            ? "bg-violet-500/20 text-white"
                                            : "text-zinc-400 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    <item.icon className={cn("w-5 h-5", isActive ? "text-violet-400" : "")} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="px-3 py-4 border-t border-white/5 mt-auto">
                        <Button
                            variant="ghost"
                            className="w-full text-zinc-400 hover:text-red-400 hover:bg-red-500/10 gap-2 justify-start"
                            onClick={handleLogout}
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            {/* Page Title */}
            <div className="flex-1">
                <h1 className="text-lg font-semibold">{getPageTitle(pathname)}</h1>
            </div>

            {/* Search */}
            <div className="hidden md:flex items-center max-w-sm flex-1">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Cari produk..."
                        className="pl-9 bg-muted/50 border-0 focus-visible:ring-violet-500/30"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 ml-4">
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full" />
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Avatar className="w-8 h-8 cursor-pointer">
                            <AvatarFallback className="bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-xs font-bold">
                                AH
                            </AvatarFallback>
                        </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                            className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/30 gap-2 cursor-pointer"
                            onClick={handleLogout}
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
