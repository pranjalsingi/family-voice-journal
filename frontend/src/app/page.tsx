"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import VoiceRecorder from "@/components/VoiceRecorder";
import Timeline from "@/components/Timeline";
import FamilySettings from "@/components/FamilySettings";
import { useEffect, useState } from "react";
import { LogOut, User as UserIcon, Settings, Mic } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [entries, setEntries] = useState([]);
  const [activeTab, setActiveTab] = useState("record");

  useEffect(() => {
    if (session) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/entries`, {
        headers: {
          // @ts-ignore
          Authorization: `Bearer ${session.idToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => setEntries(data))
        .catch((err) => console.error(err));
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6">
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-indigo-500/20">
          <VoiceRecorder_Icon className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold text-white mb-4 text-center">Family Voice Journal</h1>
        <p className="text-slate-400 text-center max-w-xs mb-12">
          Preserve your family's most precious memories, one voice entry at a time.
        </p>
        <button
          onClick={() => signIn("google")}
          className="w-full max-w-xs bg-white text-slate-950 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-100 transition-all shadow-xl"
        >
          <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-6 h-6" alt="Google" />
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <header className="p-6 flex items-center justify-between sticky top-0 z-10 glass mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <UserIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm">{session.user?.name}</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Independent</p>
          </div>
        </div>
        <button onClick={() => signOut()} className="p-3 rounded-xl glass text-slate-400 hover:text-white transition-colors">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4">
        {activeTab === "record" ? (
          <VoiceRecorder />
        ) : activeTab === "memories" ? (
          <Timeline entries={entries} />
        ) : (
          <FamilySettings session={session} />
        )}
      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 glass px-4 py-3 rounded-full flex gap-2 shadow-2xl z-20">
        <button
          onClick={() => setActiveTab("record")}
          className={cn(
            "px-6 py-3 rounded-full text-sm font-bold transition-all",
            activeTab === "record" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
          )}
        >
          Record
        </button>
        <button
          onClick={() => setActiveTab("memories")}
          className={cn(
            "px-6 py-3 rounded-full text-sm font-bold transition-all",
            activeTab === "memories" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
          )}
        >
          Memories
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={cn(
            "p-3 rounded-full transition-all",
            activeTab === "settings" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
          )}
        >
          <Settings className="w-5 h-5" />
        </button>
      </nav>
    </div>
  );
}

function VoiceRecorder_Icon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" fill="currentColor" />
      <path d="M19 10v2a7 7 0 1 1-14 0v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
