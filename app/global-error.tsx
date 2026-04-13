"use client";

import { AlertCircle, RefreshCcw } from "lucide-react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html>
            <body>
                <div className="flex min-h-screen flex-col items-center justify-center p-4 font-sans">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 p-8 text-center bg-red-50">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
                            <AlertCircle className="h-8 w-8 text-red-600" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">Terjadi Kesalahan Kritis!</h2>
                        <p className="text-sm text-zinc-600 max-w-md mb-6">
                            Maaf, terjadi kesalahan yang tidak terduga. Silakan muat ulang halaman.
                        </p>
                        <button
                            onClick={reset}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Muat Ulang
                        </button>
                    </div>
                </div>
            </body>
        </html>
    );
}
