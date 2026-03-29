"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search, UserPlus, Eye, Target, TrendingUp, Calendar,
    X, Mail, Phone, Ruler, Weight, User, FileText, MessageCircle, Edit3,
    Activity, Dumbbell
} from "lucide-react";
import InviteClientModal from "@/components/shared/InviteClientModal";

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
        email: "aarav.mehta@email.com",
        phone: "+91 98765 43210",
        height: "5'10\"",
        weight: "82 kg",
        age: 28,
        notes: "Focused on losing belly fat. Responds well to HIT workouts. Prefers morning sessions. Avoid dairy-heavy meal plans due to lactose intolerance.",
        weeklyProgress: [60, 65, 58, 70, 68, 72, 75],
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
        email: "priya.sharma@email.com",
        phone: "+91 87654 32109",
        height: "5'5\"",
        weight: "56 kg",
        age: 24,
        notes: "Needs to increase protein intake. Currently struggling with upper body exercises. Recommend progressive overload strategy. Very consistent with schedule.",
        weeklyProgress: [40, 42, 48, 50, 55, 52, 58],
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
        email: "liam.chen@email.com",
        phone: "+1 555 234 5678",
        height: "5'11\"",
        weight: "74 kg",
        age: 31,
        notes: "Training for a half marathon in May. Has excellent discipline. Needs hydration reminders. Increasing weekly mileage by 10% per week.",
        weeklyProgress: [70, 72, 78, 80, 82, 83, 85],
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
        email: "sofia.rod@email.com",
        phone: "+1 555 876 5432",
        height: "5'6\"",
        weight: "62 kg",
        age: 26,
        notes: "New client, just started flexibility program. Has desk-job related back stiffness. Include stretching routine in daily plan. Very motivated.",
        weeklyProgress: [20, 25, 30, 35, 38, 42, 45],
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
        email: "noah.j@email.com",
        phone: "+1 555 345 6789",
        height: "6'1\"",
        weight: "78 kg",
        age: 33,
        notes: "Star client nearly at goal weight. Lost 18 kg total. Transitioning to maintenance phase. Considering muscle gain as next objective.",
        weeklyProgress: [82, 84, 86, 88, 89, 90, 91],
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
        email: "ananya.p@email.com",
        phone: "+91 76543 21098",
        height: "5'4\"",
        weight: "58 kg",
        age: 22,
        notes: "Vegetarian diet plan. Tracking macros diligently. Needs more iron-rich food suggestions. Meal prep on Sundays is working well for adherence.",
        weeklyProgress: [45, 48, 50, 54, 58, 60, 63],
    },
];

type Client = (typeof CLIENTS)[0];

/* ── Avatar component ──────────────────────────────────────────────────────── */
function ClientAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
    const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const hues = [160, 200, 250, 280, 320, 40];
    const hue = hues[name.charCodeAt(0) % hues.length];

    const sizeClasses = size === "lg" ? "w-20 h-20 text-2xl rounded-3xl" : "w-14 h-14 text-lg rounded-2xl";

    return (
        <div
            className={`${sizeClasses} flex items-center justify-center font-black text-white flex-shrink-0 shadow-lg`}
            style={{
                background: `linear-gradient(135deg, hsl(${hue}, 60%, 45%), hsl(${hue + 30}, 50%, 35%))`,
            }}
        >
            {initials}
        </div>
    );
}

/* ── Progress ring ─────────────────────────────────────────────────────────── */
function ProgressRing({ value, size = 72 }: { value: number; size?: number }) {
    const radius = size * 0.39;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    const getColor = (v: number) => {
        if (v >= 80) return "#B8FF3C";
        if (v >= 50) return "#FBBF24";
        return "#F87171";
    };

    return (
        <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="5"
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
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

/* ── Weekly Activity Chart ─────────────────────────────────────────────────── */
function WeeklyChart({ data }: { data: number[] }) {
    const max = Math.max(...data);
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return (
        <div className="flex items-end gap-2 h-28 w-full">
            {data.map((val, i) => {
                const height = max > 0 ? (val / max) * 100 : 0;
                const isLatest = i === data.length - 1;
                return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-[9px] font-bold text-white/40">{val}%</span>
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                            className="w-full max-w-[28px] rounded-lg min-h-[4px]"
                            style={{
                                background: isLatest
                                    ? "linear-gradient(180deg, #B8FF3C, #10b981)"
                                    : "linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0.06))",
                                boxShadow: isLatest ? "0 0 12px rgba(184,255,60,0.3)" : "none",
                            }}
                        />
                        <span className={`text-[9px] font-bold ${isLatest ? "text-[#B8FF3C]" : "text-white/30"}`}>
                            {days[i]}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

/* ── Dummy messages for each client ─────────────────────────────────────────── */
const DUMMY_MESSAGES: Record<string, { from: "coach" | "client"; text: string; time: string }[]> = {
    "1": [
        { from: "client", text: "Hi Coach, I had a great HIT session today!", time: "10:30 AM" },
        { from: "coach", text: "Amazing work Aarav! How was your heart rate recovery?", time: "10:45 AM" },
        { from: "client", text: "Much better than last week. I felt strong throughout.", time: "11:02 AM" },
        { from: "coach", text: "That's progress! Keep up the consistency. Let's push harder next week 💪", time: "11:10 AM" },
    ],
    "2": [
        { from: "client", text: "Coach, I'm struggling with my bench press form.", time: "2:15 PM" },
        { from: "coach", text: "No worries Priya! Let's schedule a form-check video call this week.", time: "2:30 PM" },
        { from: "client", text: "That would be great, thank you!", time: "2:35 PM" },
    ],
    "3": [
        { from: "coach", text: "Liam, your mileage is looking great this week!", time: "9:00 AM" },
        { from: "client", text: "Thanks! I managed 42 km total. Feeling ready for race day.", time: "9:15 AM" },
        { from: "coach", text: "Remember to taper next week. Hydration is key 🏃", time: "9:20 AM" },
    ],
    "4": [
        { from: "coach", text: "Sofia, how's the stretching routine going?", time: "4:00 PM" },
        { from: "client", text: "Getting better! I can almost touch my toes now 😄", time: "4:20 PM" },
    ],
    "5": [
        { from: "client", text: "Coach! I hit my target weight this morning! 🎉", time: "7:30 AM" },
        { from: "coach", text: "INCREDIBLE Noah! 18 kg down — you're a champion! Let's plan the maintenance phase.", time: "7:45 AM" },
        { from: "client", text: "I was thinking about starting muscle gain next. What do you think?", time: "8:00 AM" },
        { from: "coach", text: "Perfect timing. I'll draft a new program for you this week.", time: "8:05 AM" },
    ],
    "6": [
        { from: "coach", text: "Ananya, I've updated your meal plan with more iron-rich options.", time: "1:00 PM" },
        { from: "client", text: "Thanks Coach! The Sunday meal prep has been a game changer.", time: "1:30 PM" },
    ],
};

/* ── Quick Message Sub-view ────────────────────────────────────────────────── */
function MessageView({ client, onBack }: { client: Client; onBack: () => void }) {
    const [messages, setMessages] = useState(DUMMY_MESSAGES[client.id] || []);
    const [input, setInput] = useState("");
    const [sent, setSent] = useState(false);

    const handleSend = () => {
        if (!input.trim()) return;
        setMessages((prev) => [
            ...prev,
            { from: "coach" as const, text: input.trim(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
        ]);
        setInput("");
        setSent(true);
        setTimeout(() => setSent(false), 2000);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-white/[0.06] flex-shrink-0">
                <button
                    onClick={onBack}
                    className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center
                               text-white/40 hover:text-white transition-colors"
                >
                    <X size={14} />
                </button>
                <ClientAvatar name={client.name} />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-white truncate">{client.name}</p>
                    <p className="text-[10px] text-[#B8FF3C] uppercase tracking-widest font-bold">Quick Message</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                    <motion.div
                        key={i}
                        initial={i >= (DUMMY_MESSAGES[client.id]?.length || 0) ? { opacity: 0, y: 10 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.from === "coach" ? "justify-end" : "justify-start"}`}
                    >
                        <div
                            className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.from === "coach"
                                ? "bg-[#1E2B12] text-white rounded-br-sm border border-[#B8FF3C]/15"
                                : "bg-[#13131A] text-white/80 rounded-bl-sm border border-white/[0.06]"
                                }`}
                        >
                            <p>{msg.text}</p>
                            <p className={`text-[9px] mt-1 ${msg.from === "coach" ? "text-[#B8FF3C]/40" : "text-white/20"}`}>
                                {msg.time}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Sent confirmation */}
            <AnimatePresence>
                {sent && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-4 py-2 text-center"
                    >
                        <span className="text-xs text-[#B8FF3C] font-bold">✓ Message sent</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Input */}
            <div className="flex-shrink-0 p-4 border-t border-white/[0.06]">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder={`Message ${client.name.split(" ")[0]}...`}
                        className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5
                                   text-sm text-white placeholder-white/20 focus:outline-none
                                   focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_2px_rgba(184,255,60,0.08)]
                                   transition-all duration-200"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl
                                   bg-[#B8FF3C] text-[#0A0A0F] hover:bg-[#d4ff6e] transition-all duration-200
                                   disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
                    >
                        <MessageCircle size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ── Edit Plan Sub-view ────────────────────────────────────────────────────── */
interface PlanItem {
    id: string;
    type: "meal" | "workout";
    name: string;
    detail: string;
}

const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_COLORS_MINI: Record<string, string> = {
    Mon: "from-blue-500 to-cyan-500",
    Tue: "from-violet-500 to-purple-500",
    Wed: "from-emerald-500 to-teal-500",
    Thu: "from-orange-500 to-amber-500",
    Fri: "from-rose-500 to-pink-500",
    Sat: "from-indigo-500 to-blue-500",
    Sun: "from-yellow-500 to-orange-400",
};

function EditPlanView({ client, onBack }: { client: Client; onBack: () => void }) {
    const [selectedDay, setSelectedDay] = useState("Mon");
    const [plans, setPlans] = useState<Record<string, PlanItem[]>>(() => {
        // Seed with some dummy data for the client
        const seed: Record<string, PlanItem[]> = {};
        DAYS_SHORT.forEach((d) => (seed[d] = []));
        seed["Mon"] = [
            { id: "1", type: "meal", name: "Oatmeal Bowl", detail: "350 kcal · P 15g" },
            { id: "2", type: "workout", name: "Upper Body Push", detail: "45 min · 4×12" },
        ];
        seed["Wed"] = [
            { id: "3", type: "meal", name: "Grilled Chicken Salad", detail: "420 kcal · P 38g" },
            { id: "4", type: "workout", name: "Cardio HIIT", detail: "30 min" },
        ];
        seed["Fri"] = [
            { id: "5", type: "workout", name: "Leg Day", detail: "50 min · 5×10" },
        ];
        return seed;
    });
    const [addMode, setAddMode] = useState<"meal" | "workout" | null>(null);
    const [formName, setFormName] = useState("");
    const [formDetail, setFormDetail] = useState("");
    const [saved, setSaved] = useState(false);

    const handleAdd = () => {
        if (!formName.trim() || !addMode) return;
        const newItem: PlanItem = {
            id: Math.random().toString(36).slice(2, 9),
            type: addMode,
            name: formName.trim(),
            detail: formDetail.trim(),
        };
        setPlans((prev) => ({ ...prev, [selectedDay]: [...prev[selectedDay], newItem] }));
        setFormName("");
        setFormDetail("");
        setAddMode(null);
    };

    const handleRemove = (itemId: string) => {
        setPlans((prev) => ({
            ...prev,
            [selectedDay]: prev[selectedDay].filter((p) => p.id !== itemId),
        }));
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const dayItems = plans[selectedDay] || [];

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-white/[0.06] flex-shrink-0">
                <button
                    onClick={onBack}
                    className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center
                               text-white/40 hover:text-white transition-colors"
                >
                    <X size={14} />
                </button>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-white truncate">Edit Plan — {client.name}</p>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">{client.goal}</p>
                </div>
                <button
                    onClick={handleSave}
                    className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition-all duration-200
                               active:scale-95 ${saved
                            ? "bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.3)]"
                            : "bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F]"
                        }`}
                >
                    {saved ? "✓ Saved" : "Save"}
                </button>
            </div>

            {/* Day tabs */}
            <div className="flex gap-1.5 px-4 py-3 overflow-x-auto flex-shrink-0">
                {DAYS_SHORT.map((day) => {
                    const isActive = selectedDay === day;
                    const count = (plans[day] || []).length;
                    return (
                        <button
                            key={day}
                            onClick={() => { setSelectedDay(day); setAddMode(null); }}
                            className={`relative flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${isActive
                                ? "bg-gradient-to-br " + DAY_COLORS_MINI[day] + " text-white shadow-lg"
                                : "bg-white/[0.04] text-white/40 hover:text-white/70 hover:bg-white/[0.08]"
                                }`}
                        >
                            {day}
                            {count > 0 && (
                                <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[8px] font-black flex items-center justify-center ${isActive ? "bg-white text-[#0A0A0F]" : "bg-[#B8FF3C]/80 text-[#0A0A0F]"
                                    }`}>
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Day content */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
                <AnimatePresence mode="popLayout">
                    {dayItems.map((item) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="group flex items-center gap-3 bg-[#13131A] border border-white/[0.06] rounded-xl px-3.5 py-3
                                       hover:border-white/[0.12] transition-colors"
                        >
                            <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.type === "meal"
                                    ? "bg-emerald-500/15 text-emerald-400"
                                    : "bg-[#B8FF3C]/15 text-[#B8FF3C]"
                                    }`}
                            >
                                {item.type === "meal" ? <Target size={14} /> : <Dumbbell size={14} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-white truncate">{item.name}</p>
                                {item.detail && (
                                    <p className="text-[10px] text-white/30 mt-0.5">{item.detail}</p>
                                )}
                            </div>
                            <button
                                onClick={() => handleRemove(item.id)}
                                className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg bg-red-500/10 text-red-400
                                           flex items-center justify-center transition-opacity hover:bg-red-500/20 flex-shrink-0"
                            >
                                <X size={12} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {dayItems.length === 0 && !addMode && (
                    <div className="flex flex-col items-center py-8 gap-2">
                        <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                            <FileText size={18} className="text-white/15" />
                        </div>
                        <p className="text-xs text-white/25">No items for {selectedDay}</p>
                    </div>
                )}

                {/* Add form */}
                <AnimatePresence>
                    {addMode && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="bg-[#13131A] border border-white/[0.08] rounded-xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] uppercase tracking-widest font-black ${addMode === "meal" ? "text-emerald-400" : "text-[#B8FF3C]"
                                        }`}>
                                        Add {addMode === "meal" ? "Meal" : "Workout"}
                                    </span>
                                    <button
                                        onClick={() => setAddMode(null)}
                                        className="text-white/30 hover:text-white/60 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <input
                                    autoFocus
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                                    placeholder={addMode === "meal" ? "e.g. Grilled Salmon Bowl" : "e.g. Barbell Squats"}
                                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5
                                               text-sm text-white placeholder-white/20 focus:outline-none
                                               focus:border-[#B8FF3C]/30 transition-all duration-200"
                                />
                                <input
                                    value={formDetail}
                                    onChange={(e) => setFormDetail(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                                    placeholder={addMode === "meal" ? "e.g. 450 kcal · P 35g" : "e.g. 45 min · 4×12 reps"}
                                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5
                                               text-sm text-white placeholder-white/20 focus:outline-none
                                               focus:border-[#B8FF3C]/30 transition-all duration-200"
                                />
                                <button
                                    onClick={handleAdd}
                                    disabled={!formName.trim()}
                                    className={`w-full flex items-center justify-center gap-2 font-bold text-sm py-2.5 rounded-xl
                                               transition-all duration-200 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${addMode === "meal"
                                            ? "bg-emerald-500 hover:bg-emerald-400 text-[#0A0A0F]"
                                            : "bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F]"
                                        }`}
                                >
                                    Add {addMode === "meal" ? "Meal" : "Workout"}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Add buttons */}
                {!addMode && (
                    <div className="flex gap-2 pt-1">
                        <button
                            onClick={() => setAddMode("meal")}
                            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold
                                       bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400
                                       border border-dashed border-emerald-500/25 hover:border-emerald-500/40
                                       rounded-xl py-2.5 transition-all duration-200"
                        >
                            <Target size={13} /> Add Meal
                        </button>
                        <button
                            onClick={() => setAddMode("workout")}
                            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold
                                       bg-[#B8FF3C]/10 hover:bg-[#B8FF3C]/20 text-[#B8FF3C]
                                       border border-dashed border-[#B8FF3C]/25 hover:border-[#B8FF3C]/40
                                       rounded-xl py-2.5 transition-all duration-200"
                        >
                            <Dumbbell size={13} /> Add Workout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

/* ── Client Profile Modal ──────────────────────────────────────────────────── */
type ProfileView = "main" | "message" | "plan";

function ClientProfileModal({ client, onClose }: { client: Client; onClose: () => void }) {
    const [view, setView] = useState<ProfileView>("main");

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex justify-end"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Panel */}
            <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md bg-[#0E0E14] border-l border-white/[0.06] h-full flex flex-col"
            >
                {/* Sub-view rendering */}
                {view === "message" ? (
                    <MessageView client={client} onBack={() => setView("main")} />
                ) : view === "plan" ? (
                    <EditPlanView client={client} onBack={() => setView("main")} />
                ) : (
                    /* ─── Main Profile View ─── */
                    <>
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-5 right-5 z-10 w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08]
                                       flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.1]
                                       transition-all duration-200"
                        >
                            <X size={16} />
                        </button>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* ─── Header ─── */}
                            <div className="flex items-start gap-4 pt-2">
                                <ClientAvatar name={client.name} size="lg" />
                                <div className="flex-1 min-w-0 pt-1">
                                    <h2 className="text-xl font-black text-white leading-tight truncate">
                                        {client.name}
                                    </h2>
                                    <span
                                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border mt-2 ${client.tagBg}`}
                                    >
                                        <Target size={10} />
                                        {client.goal}
                                    </span>
                                    <p className="text-xs text-white/30 mt-2 flex items-center gap-1.5">
                                        <Calendar size={11} />
                                        Joined {client.joinedDate}
                                    </p>
                                </div>
                            </div>

                            {/* ─── Contact Info ─── */}
                            <div className="bg-[#13131A] rounded-2xl border border-white/[0.06] p-4 space-y-3">
                                <h3 className="text-[10px] text-white/30 uppercase font-bold tracking-wider">
                                    Contact Information
                                </h3>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                        <Mail size={14} className="text-blue-400" />
                                    </div>
                                    <span className="text-sm text-white/70 font-medium">{client.email}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                        <Phone size={14} className="text-emerald-400" />
                                    </div>
                                    <span className="text-sm text-white/70 font-medium">{client.phone}</span>
                                </div>
                            </div>

                            {/* ─── Body Stats ─── */}
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: "Height", value: client.height, icon: Ruler, color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
                                    { label: "Weight", value: client.weight, icon: Dumbbell, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
                                    { label: "Age", value: `${client.age} yrs`, icon: User, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
                                ].map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="bg-[#13131A] rounded-2xl border border-white/[0.06] p-4 flex flex-col items-center gap-2"
                                    >
                                        <div className={`w-8 h-8 rounded-lg ${stat.bg} border ${stat.border} flex items-center justify-center`}>
                                            <stat.icon size={14} className={stat.color} />
                                        </div>
                                        <p className="text-sm font-black text-white">{stat.value}</p>
                                        <p className="text-[9px] text-white/30 uppercase font-bold tracking-wider">
                                            {stat.label}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* ─── Overall Progress ─── */}
                            <div className="bg-[#13131A] rounded-2xl border border-white/[0.06] p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-[10px] text-white/30 uppercase font-bold tracking-wider flex items-center gap-1.5">
                                        <TrendingUp size={12} /> Overall Progress
                                    </h3>
                                    <span className="text-xs text-white/40 font-semibold">{client.sessions} sessions</span>
                                </div>
                                <div className="flex items-center gap-5">
                                    <ProgressRing value={client.progress} size={80} />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${client.progress}%` }}
                                                transition={{ duration: 1, ease: "easeOut" }}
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
                                        <p className="text-xs text-white/40">
                                            {client.progress >= 80
                                                ? "Excellent progress! Near goal."
                                                : client.progress >= 50
                                                    ? "Good momentum. Keep pushing!"
                                                    : "Building foundation. Stay consistent!"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* ─── Weekly Activity ─── */}
                            <div className="bg-[#13131A] rounded-2xl border border-white/[0.06] p-5">
                                <h3 className="text-[10px] text-white/30 uppercase font-bold tracking-wider flex items-center gap-1.5 mb-4">
                                    <Activity size={12} /> Weekly Activity
                                </h3>
                                <WeeklyChart data={client.weeklyProgress} />
                            </div>

                            {/* ─── Coach Notes ─── */}
                            <div className="bg-[#13131A] rounded-2xl border border-white/[0.06] p-5">
                                <h3 className="text-[10px] text-white/30 uppercase font-bold tracking-wider flex items-center gap-1.5 mb-3">
                                    <FileText size={12} /> Coach Notes
                                </h3>
                                <p className="text-sm text-white/60 leading-relaxed">{client.notes}</p>
                            </div>

                            {/* ─── Action Buttons ─── */}
                            <div className="flex gap-3 pb-4">
                                <button
                                    onClick={() => setView("message")}
                                    className="flex-1 flex items-center justify-center gap-2 bg-[#B8FF3C] hover:bg-[#d4ff6e]
                                               text-[#0A0A0F] font-bold text-sm py-3 rounded-xl transition-all duration-200
                                               hover:shadow-[0_0_24px_rgba(184,255,60,0.25)] active:scale-[0.97]"
                                >
                                    <MessageCircle size={15} />
                                    Send Message
                                </button>
                                <button
                                    onClick={() => setView("plan")}
                                    className="flex-1 flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.1]
                                               text-white/70 hover:text-white font-bold text-sm py-3 rounded-xl
                                               border border-white/[0.08] hover:border-white/[0.15] transition-all duration-200
                                               active:scale-[0.97]"
                                >
                                    <Edit3 size={15} />
                                    Edit Plan
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </motion.div>
        </motion.div>
    );
}

/* ── Client card ───────────────────────────────────────────────────────────── */
function ClientCard({
    client,
    index,
    onViewProfile,
}: {
    client: Client;
    index: number;
    onViewProfile: (client: Client) => void;
}) {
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
                        onClick={() => onViewProfile(client)}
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
    const { data: session } = useSession();
    const [search, setSearch] = useState("");
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [showInvite, setShowInvite] = useState(false);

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
                    onClick={() => setShowInvite(true)}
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
                        <ClientCard
                            key={client.id}
                            client={client}
                            index={i}
                            onViewProfile={setSelectedClient}
                        />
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

            {/* Profile Modal */}
            <AnimatePresence>
                {selectedClient && (
                    <ClientProfileModal
                        client={selectedClient}
                        onClose={() => setSelectedClient(null)}
                    />
                )}
            </AnimatePresence>

            {/* Invite Client Modal */}
            <InviteClientModal
                open={showInvite}
                onClose={() => setShowInvite(false)}
                coachId={session?.user?.id}
            />
        </div>
    );
}
