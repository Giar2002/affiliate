import { Card } from "@/components/ui/card";

export default function AdminLoading() {
    return (
        <div className="space-y-6 animate-pulse">
            <div>
                <div className="h-8 w-48 bg-muted rounded-md mb-2" />
                <div className="h-4 w-72 bg-muted rounded-md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="p-6 border-0 shadow-sm">
                        <div className="h-10 w-10 bg-muted/80 rounded-xl mb-4" />
                        <div className="space-y-2">
                            <div className="h-6 w-1/2 bg-muted/80 rounded" />
                            <div className="h-4 w-1/3 bg-muted/80 rounded" />
                        </div>
                    </Card>
                ))}
            </div>

            <div className="h-[400px] w-full bg-muted/50 rounded-xl" />
        </div>
    );
}
