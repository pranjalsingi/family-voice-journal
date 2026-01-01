"use client";

import React from "react";
import { Play, Calendar, Lock, Globe, MessageSquareQuote } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Entry {
    id: string;
    transcript: string | null;
    audio_path: string;
    is_private: boolean;
    created_at: string;
}

export default function Timeline({ entries }: { entries: Entry[] }) {
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto py-8 px-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Recent Memories</h3>
                <div className="px-3 py-1 rounded-full glass text-xs text-slate-400">
                    {entries.length} entries
                </div>
            </div>

            {entries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 glass rounded-3xl border-dashed border-2 border-slate-700">
                    <MessageSquareQuote className="w-12 h-12 text-slate-600 mb-4" />
                    <p className="text-slate-500 italic">No memories recorded yet...</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {entries.map((entry) => (
                        <div key={entry.id} className="glass p-6 rounded-3xl transition-all hover:bg-white/5 group border border-white/5">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                                        <Calendar className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-300">
                                        {formatDate(entry.created_at)}
                                    </span>
                                </div>
                                <div className={cn(
                                    "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                    entry.is_private ? "bg-slate-800 text-slate-400" : "bg-emerald-500/10 text-emerald-400"
                                )}>
                                    {entry.is_private ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                                    {entry.is_private ? "Private" : "Family"}
                                </div>
                            </div>

                            {entry.transcript ? (
                                <p className="text-slate-200 leading-relaxed mb-6 font-medium text-lg">
                                    "{entry.transcript}"
                                </p>
                            ) : (
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                    <span className="text-sm text-amber-500/80 italic font-medium">Processing transcript...</span>
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <Play className="w-5 h-5 text-indigo-400 fill-indigo-400 group-hover:scale-110 transition-transform" />
                                    <span className="text-sm font-semibold text-slate-300">Listen to Audio</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
