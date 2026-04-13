"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: LucideIcon;
    trend?: {
        value: string;
        positive: boolean;
    };
    gradient?: string;
    className?: string;
}

export function StatsCard({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    gradient = "from-violet-500 to-fuchsia-500",
    className,
}: StatsCardProps) {
    return (
        <Card
            className={cn(
                "relative overflow-hidden p-5 border-0 shadow-sm hover:shadow-md transition-all duration-300 group",
                className
            )}
        >
            {/* Background gradient decoration */}
            <div
                className={cn(
                    "absolute top-0 right-0 w-24 h-24 rounded-full bg-gradient-to-br opacity-5 -translate-y-6 translate-x-6 group-hover:opacity-10 transition-opacity",
                    gradient
                )}
            />

            <div className="flex items-start justify-between">
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground font-medium">{title}</p>
                    <p className="text-2xl font-bold tracking-tight">{value}</p>
                    {subtitle && (
                        <p className="text-xs text-muted-foreground">{subtitle}</p>
                    )}
                    {trend && (
                        <div className="flex items-center gap-1">
                            <span
                                className={cn(
                                    "text-xs font-semibold",
                                    trend.positive ? "text-emerald-500" : "text-red-500"
                                )}
                            >
                                {trend.positive ? "↑" : "↓"} {trend.value}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                vs bulan lalu
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className={cn(
                        "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0",
                        gradient
                    )}
                >
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
        </Card>
    );
}
