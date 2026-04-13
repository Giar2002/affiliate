"use client";

import { useState } from "react";
import { Play, X } from "lucide-react";

export function VideoPopup({ videoUrl, primaryColor }: { videoUrl: string, primaryColor: string }) {
    const [isOpen, setIsOpen] = useState(false);

    // Extract YouTube ID
    const getYoutubeId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const videoId = getYoutubeId(videoUrl);

    if (!videoId) return null; // Invalid URL

    return (
        <>
            {/* Play Button Trigger */}
            <div className="flex justify-center mt-4 md:mt-6 relative z-20">
                <button
                    onClick={() => setIsOpen(true)}
                    className="group relative inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all duration-300 shadow-xl"
                >
                    <div
                        className="flex items-center justify-center w-10 h-10 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <Play className="w-5 h-5 text-white ml-0.5" />
                    </div>
                    <span className="font-bold text-sm tracking-wide text-white">Tonton Review Video</span>
                </button>
            </div>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

                    <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl z-10 animate-in zoom-in-95 duration-200 border border-white/10">
                        {/* Header */}
                        <div className="absolute top-0 inset-x-0 p-4 flex justify-end z-20 bg-gradient-to-b from-black/80 to-transparent">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-10 h-10 rounded-full bg-black/50 hover:bg-white/20 flex items-center justify-center transition-colors backdrop-blur-md text-white border border-white/20"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Video Aspect Ratio Container */}
                        <div className="relative pt-[56.25%] w-full">
                            <iframe
                                className="absolute inset-0 w-full h-full"
                                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
