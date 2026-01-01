"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Pause, Play, Save, Trash2, Globe, Lock } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function VoiceRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const [isPrivate, setIsPrivate] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isRecording && !isPaused) {
            timerRef.current = setInterval(() => {
                setDuration((prev) => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecording, isPaused]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: "audio/webm" });
                setRecordedBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
            };

            mediaRecorder.start();
            setIsRecording(true);
            setIsPaused(false);
            setDuration(0);
            setRecordedBlob(null);
            setAudioUrl(null);
        } catch (err) {
            console.error("Error accessing microphone:", err);
        }
    };

    const pauseRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            if (isPaused) {
                mediaRecorderRef.current.resume();
                setIsPaused(false);
            } else {
                mediaRecorderRef.current.pause();
                setIsPaused(true);
            }
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsPaused(false);
            mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
        }
    };

    const handleSave = async () => {
        if (!recordedBlob) return;
        setIsSaving(true);
        try {
            const formData = new FormData();
            formData.append("file", recordedBlob, "recording.webm");
            formData.append("is_private", String(isPrivate));

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/entries`, {
                method: "POST",
                body: formData,
                // Authentication header would go here
            });

            if (response.ok) {
                // Reset state
                setRecordedBlob(null);
                setAudioUrl(null);
                setDuration(0);
                alert("Entry saved successfully!");
            }
        } catch (err) {
            console.error("Error saving entry:", err);
        } finally {
            setIsSaving(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 glass rounded-3xl shadow-2xl w-full max-w-md mx-auto">
            <div className="mb-8 text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Voice Journal</h2>
                <p className="text-slate-400">Capture your thoughts safely</p>
            </div>

            <div className="relative mb-12">
                <div className={cn(
                    "w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500",
                    isRecording ? "bg-red-500/20 scale-110" : "bg-indigo-500/20"
                )}>
                    {isRecording ? (
                        <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping opacity-25" />
                    ) : null}
                    <div className={cn(
                        "w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300",
                        isRecording ? "bg-red-500 shadow-lg shadow-red-500/40" : "bg-indigo-500 shadow-lg shadow-indigo-500/40"
                    )}>
                        {isRecording ? (
                            <Square className="w-8 h-8 text-white fill-current" />
                        ) : (
                            <Mic className="w-10 h-10 text-white" />
                        )}
                    </div>
                </div>

                {isRecording && (
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 font-mono text-xl text-white">
                        {formatTime(duration)}
                    </div>
                )}
            </div>

            <div className="flex gap-4 mb-8">
                {!isRecording && !audioUrl ? (
                    <button onClick={startRecording} className="px-8 py-3 rounded-full bg-indigo-600 text-white font-semibold hover:bg-indigo-500 transition-colors">
                        Start Recording
                    </button>
                ) : isRecording ? (
                    <>
                        <button onClick={pauseRecording} className="p-4 rounded-full glass hover:bg-white/10 transition-colors">
                            {isPaused ? <Play className="w-6 h-6 text-white" /> : <Pause className="w-6 h-6 text-white" />}
                        </button>
                        <button onClick={stopRecording} className="px-8 py-3 rounded-full bg-red-600 text-white font-semibold hover:bg-red-500 transition-colors">
                            Stop
                        </button>
                    </>
                ) : (
                    <div className="flex flex-col gap-6 w-full">
                        <audio src={audioUrl || ""} controls className="w-full h-10" />

                        <div className="flex justify-between gap-4">
                            <button
                                onClick={() => setIsPrivate(!isPrivate)}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                                    isPrivate ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-400" : "border-slate-700 bg-slate-800 text-slate-400"
                                )}
                            >
                                {isPrivate ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                                {isPrivate ? "Private" : "Family"}
                            </button>

                            <button onClick={() => { setRecordedBlob(null); setAudioUrl(null); }} className="p-3 rounded-xl glass text-red-400 hover:bg-red-500/10">
                                <Trash2 className="w-6 h-6" />
                            </button>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all"
                        >
                            <Save className="w-5 h-5" />
                            {isSaving ? "Saving..." : "Save to Journal"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
