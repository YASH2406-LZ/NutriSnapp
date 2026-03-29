"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Users,
    Activity,
    Utensils,
    Dumbbell,
    ChevronDown,
    TrendingUp,
    TrendingDown,
    BarChart3,
    LineChart as LineChartIcon,
} from "lucide-react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    Area,
    AreaChart,
} from "recharts";

/* ══════════════════════════════════════════════════════════════════════════════
   Dummy Data
   ══════════════════════════════════════════════════════════════════════════════ */

const CLIENTS = [
    { id: "all", name: "All Clients" },
    { id: "1", name: "Aarav Mehta" },
    { id: "2", name: "Priya Sharma" },
    { id: "3", name: "Liam Chen" },
    { id: "4", name: "Sofia Rodriguez" },
];

/* Weight progress per client over 4 weeks */
const WEIGHT_DATA: Record<string, { week: string; weight: number }[]> = {
    all: [
        { week: "Week 1", weight: 82.5 },
        { week: "Week 2", weight: 81.2 },
        { week: "Week 3", weight: 80.0 },
        { week: "Week 4", weight: 78.8 },
    ],
    "1": [
        { week: "Week 1", weight: 90 },
        { week: "Week 2", weight: 88.5 },
        { week: "Week 3", weight: 87.2 },
        { week: "Week 4", weight: 85.8 },
    ],
    "2": [
        { week: "Week 1", weight: 65 },
        { week: "Week 2", weight: 64.6 },
        { week: "Week 3", weight: 64.1 },
        { week: "Week 4", weight: 63.5 },
    ],
    "3": [
        { week: "Week 1", weight: 78 },
        { week: "Week 2", weight: 77.8 },
        { week: "Week 3", weight: 76.5 },
        { week: "Week 4", weight: 75.9 },
    ],
    "4": [
        { week: "Week 1", weight: 72 },
        { week: "Week 2", weight: 71.5 },
        { week: "Week 3", weight: 71.0 },
        { week: "Week 4", weight: 70.2 },
    ],
};

/* Meal vs Workout adherence per client (weekly %) */
const ADHERENCE_DATA: Record<string, { day: string; meals: number; workouts: number }[]> = {
    all: [
        { day: "Mon", meals: 88, workouts: 75 },
        { day: "Tue", meals: 92, workouts: 80 },
        { day: "Wed", meals: 78, workouts: 85 },
        { day: "Thu", meals: 85, workouts: 70 },
        { day: "Fri", meals: 90, workouts: 88 },
        { day: "Sat", meals: 70, workouts: 60 },
        { day: "Sun", meals: 65, workouts: 45 },
    ],
    "1": [
        { day: "Mon", meals: 95, workouts: 80 },
        { day: "Tue", meals: 100, workouts: 90 },
        { day: "Wed", meals: 85, workouts: 95 },
        { day: "Thu", meals: 90, workouts: 75 },
        { day: "Fri", meals: 100, workouts: 100 },
        { day: "Sat", meals: 80, workouts: 70 },
        { day: "Sun", meals: 75, workouts: 50 },
    ],
    "2": [
        { day: "Mon", meals: 80, workouts: 70 },
        { day: "Tue", meals: 85, workouts: 75 },
        { day: "Wed", meals: 70, workouts: 80 },
        { day: "Thu", meals: 78, workouts: 65 },
        { day: "Fri", meals: 82, workouts: 78 },
        { day: "Sat", meals: 60, workouts: 55 },
        { day: "Sun", meals: 55, workouts: 40 },
    ],
    "3": [
        { day: "Mon", meals: 90, workouts: 85 },
        { day: "Tue", meals: 95, workouts: 88 },
        { day: "Wed", meals: 88, workouts: 92 },
        { day: "Thu", meals: 85, workouts: 78 },
        { day: "Fri", meals: 92, workouts: 95 },
        { day: "Sat", meals: 75, workouts: 68 },
        { day: "Sun", meals: 70, workouts: 55 },
    ],
    "4": [
        { day: "Mon", meals: 85, workouts: 65 },
        { day: "Tue", meals: 88, workouts: 70 },
        { day: "Wed", meals: 72, workouts: 75 },
        { day: "Thu", meals: 80, workouts: 60 },
        { day: "Fri", meals: 86, workouts: 80 },
        { day: "Sat", meals: 65, workouts: 50 },
        { day: "Sun", meals: 58, workouts: 35 },
    ],
};

/* Per-client stats */
const CLIENT_STATS: Record<string, { totalClients: number; activeThisWeek: number; mealCompliance: number; workoutCompletion: number }> = {
    all: { totalClients: 24, activeThisWeek: 18, mealCompliance: 82, workoutCompletion: 73 },
    "1": { totalClients: 1, activeThisWeek: 1, mealCompliance: 89, workoutCompletion: 80 },
    "2": { totalClients: 1, activeThisWeek: 1, mealCompliance: 73, workoutCompletion: 66 },
    "3": { totalClients: 1, activeThisWeek: 1, mealCompliance: 85, workoutCompletion: 80 },
    "4": { totalClients: 1, activeThisWeek: 1, mealCompliance: 76, workoutCompletion: 62 },
};

/* ══════════════════════════════════════════════════════════════════════════════
   Stat Card
   ══════════════════════════════════════════════════════════════════════════════ */
function StatCard({
    label,
    value,
    suffix,
    change,
    positive,
    Icon,
    color,
    index,
}: {
    label: string;
    value: number | string;
    suffix?: string;
    change: string;
    positive: boolean;
    Icon: React.ElementType;
    color: string;
    index: number;
}) {
    const colorMap: Record<string, { bg: string; text: string; ring: string }> = {
        lime: { bg: "bg-[#B8FF3C]/10", text: "text-[#B8FF3C]", ring: "border-[#B8FF3C]/20" },
        emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", ring: "border-emerald-500/20" },
        blue: { bg: "bg-blue-500/10", text: "text-blue-400", ring: "border-blue-500/20" },
        orange: { bg: "bg-orange-500/10", text: "text-orange-400", ring: "border-orange-500/20" },
    };
    const c = colorMap[color] || colorMap.lime;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.08 }}
            className={`bg-[#13131A] border border-white/[0.06] rounded-2xl p-4 sm:p-5
                        hover:border-white/[0.1] transition-all group`}
        >
            <div className="flex items-start justify-between mb-3">
                <p className="text-[10px] text-white/35 uppercase tracking-widest font-bold">{label}</p>
                <div className={`w-9 h-9 rounded-xl ${c.bg} border ${c.ring} flex items-center justify-center ${c.text}`}>
                    <Icon size={18} />
                </div>
            </div>
            <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-white tracking-tight">
                    {value}
                    {suffix && <span className="text-lg text-white/40 font-bold">{suffix}</span>}
                </span>
            </div>
            <div className="flex items-center gap-1 mt-2">
                {positive ? (
                    <TrendingUp size={12} className="text-[#B8FF3C]" />
                ) : (
                    <TrendingDown size={12} className="text-red-400" />
                )}
                <span className={`text-xs font-semibold ${positive ? "text-[#B8FF3C]" : "text-red-400"}`}>
                    {change}
                </span>
                <span className="text-[10px] text-white/20 ml-1">vs last week</span>
            </div>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Custom Recharts Tooltip
   ══════════════════════════════════════════════════════════════════════════════ */
function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#1A1A24] border border-white/[0.1] rounded-xl px-4 py-3 shadow-2xl">
            <p className="text-xs font-bold text-white/60 mb-2">{label}</p>
            {payload.map((entry: any, i: number) => (
                <div key={i} className="flex items-center gap-2">
                    <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: entry.color }}
                    />
                    <span className="text-xs text-white/50 capitalize">{entry.name}:</span>
                    <span className="text-xs font-bold text-white">{entry.value}{typeof entry.value === "number" && entry.name !== "weight" ? "%" : entry.name === "weight" ? " kg" : ""}</span>
                </div>
            ))}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Client Dropdown
   ══════════════════════════════════════════════════════════════════════════════ */
function ClientDropdown({
    selected,
    onChange,
}: {
    selected: string;
    onChange: (id: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const current = CLIENTS.find((c) => c.id === selected) || CLIENTS[0];

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 bg-[#13131A] border border-white/[0.08] rounded-xl px-4 py-2.5
                           text-sm text-white font-semibold hover:border-[#B8FF3C]/30 transition-colors min-w-[180px]"
            >
                <Users size={14} className="text-[#B8FF3C]" />
                <span className="flex-1 text-left truncate">{current.name}</span>
                <ChevronDown size={14} className={`text-white/30 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute right-0 mt-2 w-full bg-[#13131A] border border-white/[0.1] rounded-xl overflow-hidden shadow-2xl z-50"
                    >
                        {CLIENTS.map((c) => (
                            <button
                                key={c.id}
                                onClick={() => {
                                    onChange(c.id);
                                    setOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                    c.id === selected
                                        ? "bg-[#B8FF3C]/10 text-[#B8FF3C] font-bold"
                                        : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                                }`}
                            >
                                {c.name}
                            </button>
                        ))}
                    </motion.div>
                </>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Main Page
   ══════════════════════════════════════════════════════════════════════════════ */
export default function AnalyticsDashboardPage() {
    const [selectedClient, setSelectedClient] = useState("all");

    const stats = CLIENT_STATS[selectedClient] || CLIENT_STATS.all;
    const weightData = WEIGHT_DATA[selectedClient] || WEIGHT_DATA.all;
    const adherenceData = ADHERENCE_DATA[selectedClient] || ADHERENCE_DATA.all;

    const isAll = selectedClient === "all";

    const statCards = [
        {
            label: isAll ? "Total Clients" : "Client",
            value: isAll ? stats.totalClients : CLIENTS.find((c) => c.id === selectedClient)?.name || "—",
            suffix: undefined,
            change: isAll ? "+3 this month" : "Active",
            positive: true,
            Icon: Users,
            color: "lime",
        },
        {
            label: "Active This Week",
            value: stats.activeThisWeek,
            suffix: undefined,
            change: "+12%",
            positive: true,
            Icon: Activity,
            color: "blue",
        },
        {
            label: "Avg Meal Compliance",
            value: stats.mealCompliance,
            suffix: "%",
            change: stats.mealCompliance >= 80 ? "+4%" : "-2%",
            positive: stats.mealCompliance >= 80,
            Icon: Utensils,
            color: "emerald",
        },
        {
            label: "Avg Workout Completion",
            value: stats.workoutCompletion,
            suffix: "%",
            change: stats.workoutCompletion >= 70 ? "+6%" : "-3%",
            positive: stats.workoutCompletion >= 70,
            Icon: Dumbbell,
            color: "orange",
        },
    ];

    /* Weight delta */
    const weightDelta = weightData.length >= 2
        ? (weightData[weightData.length - 1].weight - weightData[0].weight).toFixed(1)
        : "0";

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ── Header ────────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        Analytics
                    </h1>
                    <p className="text-sm text-white/40 mt-1">
                        Track progress, compliance, and performance
                    </p>
                </div>
                <ClientDropdown selected={selectedClient} onChange={setSelectedClient} />
            </div>

            {/* ── Stat Cards ────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {statCards.map((card, i) => (
                    <StatCard key={card.label} {...card} index={i} />
                ))}
            </div>

            {/* ── Charts Row ────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {/* ── Weight Progress Line/Area Chart ────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-[#13131A] border border-white/[0.06] rounded-2xl p-4 sm:p-6"
                >
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-[#B8FF3C]/10 border border-[#B8FF3C]/20 flex items-center justify-center text-[#B8FF3C]">
                                <LineChartIcon size={16} />
                            </div>
                            <div>
                                <h2 className="font-bold text-white text-sm">Weight Progress</h2>
                                <p className="text-[11px] text-white/30">Last 4 weeks</p>
                            </div>
                        </div>
                        <div className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                            Number(weightDelta) <= 0
                                ? "bg-[#B8FF3C]/10 text-[#B8FF3C] border-[#B8FF3C]/20"
                                : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}>
                            {Number(weightDelta) <= 0 ? "↓" : "↑"} {Math.abs(Number(weightDelta))} kg
                        </div>
                    </div>

                    <div className="h-[260px] sm:h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weightData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#B8FF3C" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="#B8FF3C" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="rgba(255,255,255,0.04)"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="week"
                                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                                    axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    domain={["dataMin - 2", "dataMax + 2"]}
                                    tickFormatter={(v) => `${v}kg`}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="weight"
                                    stroke="#B8FF3C"
                                    strokeWidth={3}
                                    fill="url(#weightGradient)"
                                    dot={{ r: 5, fill: "#B8FF3C", stroke: "#13131A", strokeWidth: 2 }}
                                    activeDot={{ r: 7, fill: "#B8FF3C", stroke: "#13131A", strokeWidth: 3 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* ── Meal vs Workout Adherence Bar Chart ────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-[#13131A] border border-white/[0.06] rounded-2xl p-4 sm:p-6"
                >
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                                <BarChart3 size={16} />
                            </div>
                            <div>
                                <h2 className="font-bold text-white text-sm">Meal vs Workout Adherence</h2>
                                <p className="text-[11px] text-white/30">Weekly breakdown</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                <span className="text-[10px] text-white/40 font-medium">Meals</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#B8FF3C]" />
                                <span className="text-[10px] text-white/40 font-medium">Workouts</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-[260px] sm:h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={adherenceData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }} barGap={4}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="rgba(255,255,255,0.04)"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="day"
                                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                                    axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    domain={[0, 100]}
                                    tickFormatter={(v) => `${v}%`}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar
                                    dataKey="meals"
                                    name="meals"
                                    fill="#34D399"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={28}
                                />
                                <Bar
                                    dataKey="workouts"
                                    name="workouts"
                                    fill="#B8FF3C"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={28}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* ── Bottom Insights Row ───────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InsightCard
                    title="Top Performer"
                    value="Liam Chen"
                    detail="85% overall compliance"
                    color="lime"
                    index={0}
                />
                <InsightCard
                    title="Most Improved"
                    value="Aarav Mehta"
                    detail="-4.2 kg in 4 weeks"
                    color="emerald"
                    index={1}
                />
                <InsightCard
                    title="Needs Attention"
                    value="Sofia Rodriguez"
                    detail="62% workout completion"
                    color="orange"
                    index={2}
                />
            </div>
        </div>
    );
}

/* ── Insight card ──────────────────────────────────────────────────────────── */
function InsightCard({
    title,
    value,
    detail,
    color,
    index,
}: {
    title: string;
    value: string;
    detail: string;
    color: string;
    index: number;
}) {
    const colorMap: Record<string, { border: string; text: string; bg: string }> = {
        lime: { border: "border-[#B8FF3C]/15", text: "text-[#B8FF3C]", bg: "bg-[#B8FF3C]/5" },
        emerald: { border: "border-emerald-500/15", text: "text-emerald-400", bg: "bg-emerald-500/5" },
        orange: { border: "border-orange-500/15", text: "text-orange-400", bg: "bg-orange-500/5" },
    };
    const c = colorMap[color] || colorMap.lime;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.08 }}
            className={`${c.bg} border ${c.border} rounded-2xl px-5 py-4`}
        >
            <p className="text-[9px] text-white/30 uppercase tracking-widest font-black mb-1">{title}</p>
            <p className={`text-base font-black ${c.text}`}>{value}</p>
            <p className="text-xs text-white/30 mt-0.5">{detail}</p>
        </motion.div>
    );
}
