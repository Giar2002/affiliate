"use client";

import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="p-6">
            <div className="flex flex-col items-center justify-center rounded-2xl border p-8 text-center bg-red-50/50 dark:bg-red-950/20 min-h-[300px]">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50 mb-4">
                    <AlertCircle className="h-7 w-7 text-red-600 dark:text-red-400" />
                </div>
                <h2 className="text-lg font-bold text-foreground mb-2">Terjadi Kesalahan</h2>
                <p className="text-sm text-muted-foreground max-w-md mb-2">
                    Komponen ini mengalami masalah. Silakan coba lagi.
                </p>
                {error?.message && (
                    <p className="text-xs text-red-500/70 font-mono max-w-md mb-6 break-all">
                        {error.message}
                    </p>
                )}
                <Button variant="outline" onClick={reset} className="gap-2">
                    <RefreshCcw className="w-4 h-4" />
                    Coba Lagi
                </Button>
            </div>
        </div>
    );
}
