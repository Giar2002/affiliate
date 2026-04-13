"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

export function PromoTimer({ endTime, primaryColor }: { endTime: string, primaryColor: string }) {
    const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);

    useEffect(() => {
        const targetDate = new Date(endTime).getTime();

        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const difference = targetDate - now;

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                    seconds: Math.floor((difference % (1000 * 60)) / 1000)
                });
            } else {
                setTimeLeft(null); // Timer ended
            }
        };

        calculateTimeLeft(); // Initial calculation
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [endTime]);

    if (!timeLeft) return null;

    return (
        <div className="flex flex-col items-center justify-center gap-2 mb-6">
            <div className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                <Clock className="w-4 h-4" />
                Promo Berakhir Dalam
            </div>
            <div className="flex items-center gap-2">
                {[
                    { label: "Hari", value: timeLeft.days },
                    { label: "Jam", value: timeLeft.hours },
                    { label: "Menit", value: timeLeft.minutes },
                    { label: "Detik", value: timeLeft.seconds }
                ].map((unit, i) => (
                    <div key={i} className="flex flex-col items-center">
                        <div 
                            className="flex items-center justify-center w-12 h-14 rounded-xl text-xl font-black text-white shadow-lg"
                            style={{ backgroundColor: primaryColor }}
                        >
                            {unit.value.toString().padStart(2, '0')}
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1 tracking-wider">
                            {unit.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
