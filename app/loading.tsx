export default function Loading() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-muted-foreground font-medium animate-pulse">
                    Memuat halaman...
                </p>
            </div>
        </div>
    );
}
