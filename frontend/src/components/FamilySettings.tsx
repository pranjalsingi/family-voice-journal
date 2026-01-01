"use client";

import React, { useState, useEffect } from "react";
import { Users, Mail, Plus, Check, X, UserPlus, Shield } from "lucide-react";

export default function FamilySettings({ session }: { session: any }) {
    const [familyName, setFamilyName] = useState("");
    const [inviteEmail, setInviteEmail] = useState("");
    const [invitations, setInvitations] = useState([]);
    const [family, setFamily] = useState(null);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchInvitations();
        fetchFamilyStatus();
    }, []);

    const fetchInvitations = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/families/invitations`, {
            headers: { Authorization: `Bearer ${session.idToken}` },
        });
        if (res.ok) setInvitations(await res.json());
    };

    const fetchFamilyStatus = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/me`, {
            headers: { Authorization: `Bearer ${session.idToken}` },
        });
        // In a real app, this would return user info including family
    };

    const createFamily = async () => {
        setIsCreating(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/families`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.idToken}`
            },
            body: JSON.stringify({ name: familyName }),
        });
        if (res.ok) {
            setFamily(await res.json());
            alert("Family created!");
        }
        setIsCreating(false);
    };

    const sendInvite = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/families/invite`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.idToken}`
            },
            body: JSON.stringify({ email: inviteEmail }),
        });
        if (res.ok) {
            alert("Invite sent!");
            setInviteEmail("");
        }
    };

    const acceptInvite = async (id: string) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/families/invitations/${id}/accept`, {
            method: "POST",
            headers: { Authorization: `Bearer ${session.idToken}` },
        });
        if (res.ok) {
            alert("Joined family!");
            fetchInvitations();
        }
    };

    return (
        <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto py-8 px-4">
            <div className="glass p-8 rounded-3xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">Family Management</h3>
                        <p className="text-sm text-slate-400">Manage your family group and members</p>
                    </div>
                </div>

                {!family ? (
                    <div className="space-y-6">
                        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800">
                            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                                <Plus className="w-4 h-4 text-indigo-400" />
                                Create a Family
                            </h4>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={familyName}
                                    onChange={(e) => setFamilyName(e.target.value)}
                                    placeholder="The Smith Family"
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                                <button
                                    onClick={createFamily}
                                    disabled={!familyName || isCreating}
                                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all"
                                >
                                    Create
                                </button>
                            </div>
                        </div>

                        {invitations.length > 0 && (
                            <div className="space-y-4">
                                <h4 className="font-bold text-slate-300 px-1">Pending Invitations</h4>
                                {invitations.map((invite: any) => (
                                    <div key={invite.id} className="flex items-center justify-between p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                                <Mail className="w-4 h-4 text-indigo-400" />
                                            </div>
                                            <span className="text-white text-sm">Join {invite.family_id}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => acceptInvite(invite.id)} className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors">
                                                <Check className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="flex items-center justify-between p-6 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/20">
                            <div>
                                <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-1">Active Family</p>
                                <h4 className="text-2xl font-bold text-white">{familyName || "My Family"}</h4>
                            </div>
                            <Shield className="w-10 h-10 text-white/20" />
                        </div>

                        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800">
                            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                                <UserPlus className="w-4 h-4 text-indigo-400" />
                                Invite Members
                            </h4>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={inviteEmail}
                                    onChange={(e) => setInviteEmail(e.target.value)}
                                    placeholder="email@example.com"
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                                <button
                                    onClick={sendInvite}
                                    disabled={!inviteEmail}
                                    className="bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-700 disabled:opacity-50 transition-all border border-slate-700"
                                >
                                    Invite
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
