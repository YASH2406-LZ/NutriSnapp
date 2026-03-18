"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, UserPlus, Eye, Target, TrendingUp, Calendar } from "lucide-react";

/* ── Dummy client data ─────────────────────────────────────────────────────── */
const CLIENTS = [
    {
        id: "1",
        name: "Aarav Mehta",
        goal: "Weight Loss",
        goalColor: "from-rose-500 to-orange-500",
        tagBg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
        lastActive: "2 hours ago",
        progress: 72,
        avatar: null,
        joinedDate: "Jan 2026",
        sessions: 24,
    },
    {
        id: "2",
        name: "Priya Sharma",
        goal: "Muscle Gain",
        goalColor: "from-blue-500 to-indigo-500",
        tagBg: "bg-blue-500/15 text-blue-400 border-blue-500/30",
        lastActive: "5 hours ago",
        progress: 58,
        avatar: null,
        joinedDate: "Feb 2026",
        sessions: 16,
    },
    {
        id: "3",
        name: "Liam Chen",
        goal: "Endurance",
        goalColor: "from-amber-500 to-yellow-500",
        tagBg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
        lastActive: "1 day ago",
        progress: 85,
        avatar: null,
        joinedDate: "Dec 2025",
        sessions: 38,
    },
    {
        id: "4",
        name: "Sofia Rodriguez",
        goal: "Flexibility",
        goalColor: "from-violet-500 to-purple-500",
        tagBg: "bg-violet-500/15 text-violet-400 border-violet-500/30",
        lastActive: "3 hours ago",
        progress: 45,
        avatar: null,
        joinedDate: "Mar 2026",
        sessions: 8,
    },
    {
        id: "5",
        name: "Noah Johnson",
        goal: "Weight Loss",
        goalColor: "from-rose-500 to-orange-500",
        tagBg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
        lastActive: "Just now",
        progress: 91,
        avatar: null,
        joinedDate: "Nov 2025",
        sessions: 42,
    },
    {
        id: "6",
        name: "Ananya Patel",
        goal: "Nutrition Focus",
        goalColor: "from-emerald-500 to-teal-500",
        tagBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
        lastActive: "12 hours ago",
        progress: 63,
        avatar: null,
        joinedDate: "Jan 2026",
        sessions: 20,
    },
];

/* ── Avatar component ──────────────────────────────────────────────────────── */
function ClientAvatar({ name }: { name: string }) {
    const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const hues = [160, 200, 250, 280, 320, 40];
    const hue = hues[name.charCodeAt(0) % hues.length];

    return (
        <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-white text-lg flex-shrink-0
                       shadow-lg"
            style={{
                background: `linear-gradient(135deg, hsl(${hue}, 60%, 45%), hsl(${hue + 30}, 50%, 35%))`,
            }}
        >
            {initials}
        </div>
    );
}

/* ── Progress ring ─────────────────────────────────────────────────────────── */
function ProgressRing({ value }: { value: number }) {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    const getColor = (v: number) => {
        if (v >= 80) return "#B8FF3C";
        if (v >= 50) return "#FBBF24";
        return "#F87171";
    };

    return (
        <div className="relative w-[72px] h-[72px] flex items-center justify-center flex-shrink-0">
            <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
                <circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="5"
                />
                <motion.circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke={getColor(value)}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                />
            </svg>
            <span className="absolute text-sm font-black text-white">{value}%</span>
        </div>
    );
}

/* ── Client card ───────────────────────────────────────────────────────────── */
function ClientCard({ client, index }: { client: (typeof CLIENTS)[0]; index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ y: -4 }}
            className="group relative bg-[#13131A] border border-white/[0.06] rounded-2xl overflow-hidden
                       hover:border-[#B8FF3C]/20 transition-all duration-300"
        >
            {/* Glow effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#B8FF3C]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative p-5 flex flex-col gap-4">
                {/* Top: Avatar + Info + Progress */}
                <div className="flex items-start gap-4">
                    <ClientAvatar name={client.name} />

                    <div className="flex-1 min-w-0">
                        <h3 className="font-black text-white text-base leading-tight truncate">
                            {client.name}
                        </h3>
                        <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border mt-1.5 ${client.tagBg}`}
                        >
                            <Target size={10} />
                            {client.goal}
                        </span>
                    </div>

                    <ProgressRing value={client.progress} />
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white/[0.03] rounded-xl px-3 py-2.5 border border-white/[0.04]">
                        <p className="text-[9px] text-white/30 uppercase font-bold tracking-wider mb-0.5">Joined</p>
                        <p className="text-xs font-bold text-white/70">{client.joinedDate}</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-xl px-3 py-2.5 border border-white/[0.04]">
                        <p className="text-[9px] text-white/30 uppercase font-bold tracking-wider mb-0.5">Sessions</p>
                        <p className="text-xs font-bold text-white/70">{client.sessions}</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-xl px-3 py-2.5 border border-white/[0.04]">
                        <p className="text-[9px] text-white/30 uppercase font-bold tracking-wider mb-0.5">Active</p>
                        <p className="text-xs font-bold text-white/70 truncate">{client.lastActive}</p>
                    </div>
                </div>

                {/* Bottom: Linear progress bar + View Profile */}
                <div className="flex items-center gap-3">
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] text-white/30 uppercase font-bold tracking-wider flex items-center gap-1">
                                <TrendingUp size={10} /> Progress
                            </span>
                            <span className="text-[10px] text-white/40 font-semibold">{client.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${client.progress}%` }}
                                transition={{ duration: 1, delay: index * 0.08 + 0.4, ease: "easeOut" }}
                                className="h-full rounded-full"
                                style={{
                                    background:
                                        client.progress >= 80
                                            ? "linear-gradient(90deg, #B8FF3C, #10b981)"
                                            : client.progress >= 50
                                              ? "linear-gradient(90deg, #FBBF24, #F59E0B)"
                                              : "linear-gradient(90deg, #F87171, #EF4444)",
                                }}
                            />
                        </div>
                    </div>

                    <button
                        className="flex items-center gap-1.5 bg-white/[0.05] hover:bg-[#B8FF3C]/15
                                   text-white/50 hover:text-[#B8FF3C] text-xs font-bold
                                   px-3.5 py-2 rounded-xl border border-white/[0.06] hover:border-[#B8FF3C]/30
                                   transition-all duration-200 flex-shrink-0 group/btn"
                    >
                        <Eye size={13} className="group-hover/btn:scale-110 transition-transform" />
                        <span className="hidden sm:inline">View Profile</span>
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

/* ── Main page ─────────────────────────────────────────────────────────────── */
export default function CoachClientsPage() {
    const [search, setSearch] = useState("");

    const filtered = CLIENTS.filter(
        (c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.goal.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        Clients
                    </h1>
                    <p className="text-sm text-white/40 mt-1">
                        Manage and track your client roster
                    </p>
                </div>

                <button
                    className="flex items-center gap-2 bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F]
                               font-bold text-sm px-5 py-2.5 rounded-xl transition-all duration-200
                               hover:shadow-[0_0_24px_rgba(184,255,60,0.25)] active:scale-[0.97]
                               flex-shrink-0 self-start sm:self-auto"
                >
                    <UserPlus size={16} />
                    Add Client
                </button>
            </div>

            {/* Search bar */}
            <div className="relative max-w-md">
                <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
                />
                <input
                    id="client-search"
                    type="text"
                    placeholder="Search by name or goal..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[#13131A] border border-white/[0.08] rounded-xl pl-11 pr-4 py-3
                               text-sm text-white placeholder-white/30 focus:outline-none
                               focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_2px_rgba(184,255,60,0.08)]
                               transition-all duration-200"
                />
            </div>

            {/* Summary bar */}
            <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2 bg-[#13131A] border border-white/[0.06] rounded-xl px-4 py-2">
                    <div className="w-2 h-2 rounded-full bg-[#B8FF3C] animate-pulse" />
                    <span className="text-xs text-white/50 font-medium">
                        <span className="text-white font-bold">{filtered.length}</span> client{filtered.length !== 1 ? "s" : ""}
                    </span>
                </div>
                {search && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => setSearch("")}
                        className="text-xs text-white/30 hover:text-white/60 transition-colors underline underline-offset-2"
                    >
                        Clear search
                    </motion.button>
                )}
            </div>

            {/* Client grid */}
            {filtered.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map((client, i) => (
                        <ClientCard key={client.id} client={client} index={i} />
                    ))}
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-20 gap-4"
                >
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                        <Search size={24} className="text-white/20" />
                    </div>
                    <div className="text-center">
                        <p className="text-white/40 font-bold text-sm">No clients found</p>
                        <p className="text-white/20 text-xs mt-1">
                            Try a different search term
                        </p>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
