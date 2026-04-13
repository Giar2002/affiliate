import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
                <SearchX className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">
                Halaman Tidak Ditemukan
            </h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
                Maaf, halaman yang Anda cari tidak ada atau mungkin sudah dipindahkan.
            </p>
            <Link href="/">
                <Button className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white">
                    Kembali ke Beranda
                </Button>
            </Link>
        </div>
    );
}
