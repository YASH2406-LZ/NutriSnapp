"use client";

import { useState, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Save,
    Plus,
    X,
    Utensils,
    Dumbbell,
    Trash2,
    FileText,
    Clock,
    Flame,
    ChevronDown,
    ChevronUp,
    Sparkles,
} from "lucide-react";

/* ══════════════════════════════════════════════════════════════════════════════
   Types
   ══════════════════════════════════════════════════════════════════════════════ */
interface Meal {
    id: string;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    time: string;
}

interface Workout {
    id: string;
    name: string;
    duration: number;       // minutes
    sets: number;
    reps: number;
    notes: string;
}

interface DayPlan {
    meals: Meal[];
    workouts: Workout[];
}

type WeekPlan = Record<string, DayPlan>;

type ModalMode = null | { type: "meal" | "workout"; day: string };

/* ── Days of the week ──────────────────────────────────────────────────────── */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT: Record<string, string> = {
    Monday: "Mon",
    Tuesday: "Tue",
    Wednesday: "Wed",
    Thursday: "Thu",
    Friday: "Fri",
    Saturday: "Sat",
    Sunday: "Sun",
};
const DAY_COLORS: Record<string, string> = {
    Monday: "from-blue-500 to-cyan-500",
    Tuesday: "from-violet-500 to-purple-500",
    Wednesday: "from-emerald-500 to-teal-500",
    Thursday: "from-orange-500 to-amber-500",
    Friday: "from-rose-500 to-pink-500",
    Saturday: "from-indigo-500 to-blue-500",
    Sunday: "from-yellow-500 to-orange-400",
};

/* ── helpers ───────────────────────────────────────────────────────────────── */
const uid = () => Math.random().toString(36).slice(2, 9);

const emptyWeek = (): WeekPlan =>
    Object.fromEntries(DAYS.map((d) => [d, { meals: [], workouts: [] }]));

/* ══════════════════════════════════════════════════════════════════════════════
   Sub-components
   ══════════════════════════════════════════════════════════════════════════════ */

/* ── Meal pill ─────────────────────────────────────────────────────────────── */
function MealPill({ meal, onRemove }: { meal: Meal; onRemove: () => void }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, height: 0 }}
            className="group flex items-start gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-3
                       hover:border-emerald-500/20 transition-colors"
        >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
                <Utensils size={14} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{meal.name}</p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-[10px] text-emerald-400/70 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Flame size={9} /> {meal.calories} kcal
                    </span>
                    <span className="text-[10px] text-white/30">P {meal.protein}g</span>
                    <span className="text-[10px] text-white/30">C {meal.carbs}g</span>
                    <span className="text-[10px] text-white/30">F {meal.fat}g</span>
                </div>
                {meal.time && (
                    <span className="text-[10px] text-white/20 flex items-center gap-1 mt-0.5">
                        <Clock size={9} /> {meal.time}
                    </span>
                )}
            </div>
            <button
                onClick={onRemove}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-md bg-red-500/10 text-red-400
                           flex items-center justify-center transition-opacity hover:bg-red-500/20 flex-shrink-0"
            >
                <Trash2 size={12} />
            </button>
        </motion.div>
    );
}

/* ── Workout pill ──────────────────────────────────────────────────────────── */
function WorkoutPill({ workout, onRemove }: { workout: Workout; onRemove: () => void }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, height: 0 }}
            className="group flex items-start gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-3
                       hover:border-[#B8FF3C]/20 transition-colors"
        >
            <div className="w-8 h-8 rounded-lg bg-[#B8FF3C]/15 flex items-center justify-center text-[#B8FF3C] flex-shrink-0 mt-0.5">
                <Dumbbell size={14} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{workout.name}</p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-[10px] text-[#B8FF3C]/70 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Clock size={9} /> {workout.duration} min
                    </span>
                    {workout.sets > 0 && (
                        <span className="text-[10px] text-white/30">{workout.sets}×{workout.reps} reps</span>
                    )}
                </div>
                {workout.notes && (
                    <p className="text-[10px] text-white/20 mt-0.5 italic truncate">{workout.notes}</p>
                )}
            </div>
            <button
                onClick={onRemove}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-md bg-red-500/10 text-red-400
                           flex items-center justify-center transition-opacity hover:bg-red-500/20 flex-shrink-0"
            >
                <Trash2 size={12} />
            </button>
        </motion.div>
    );
}

/* ── Day Card ──────────────────────────────────────────────────────────────── */
function DayCard({
    day,
    plan,
    onAddMeal,
    onAddWorkout,
    onRemoveMeal,
    onRemoveWorkout,
}: {
    day: string;
    plan: DayPlan;
    onAddMeal: () => void;
    onAddWorkout: () => void;
    onRemoveMeal: (id: string) => void;
    onRemoveWorkout: (id: string) => void;
}) {
    const [expanded, setExpanded] = useState(true);
    const totalItems = plan.meals.length + plan.workouts.length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-[#13131A] border border-white/[0.06] rounded-2xl overflow-hidden
                       hover:border-white/[0.1] transition-colors"
        >
            {/* Day header */}
            <button
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center justify-between px-4 sm:px-5 py-4 text-left"
            >
                <div className="flex items-center gap-3">
                    <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${DAY_COLORS[day]} flex items-center justify-center
                                    text-white font-black text-xs shadow-lg`}
                    >
                        {DAY_SHORT[day]}
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">{day}</h3>
                        <p className="text-[11px] text-white/30 mt-0.5">
                            {plan.meals.length} meal{plan.meals.length !== 1 ? "s" : ""} ·{" "}
                            {plan.workouts.length} workout{plan.workouts.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {totalItems > 0 && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-[#B8FF3C]/10 text-[#B8FF3C] border border-[#B8FF3C]/20">
                            {totalItems}
                        </span>
                    )}
                    {expanded ? (
                        <ChevronUp size={16} className="text-white/30" />
                    ) : (
                        <ChevronDown size={16} className="text-white/30" />
                    )}
                </div>
            </button>

            {/* Expandable body */}
            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 sm:px-5 pb-4 space-y-3 border-t border-white/[0.04] pt-3">
                            {/* Meals section */}
                            {plan.meals.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[9px] text-emerald-400/60 uppercase tracking-widest font-black">Meals</p>
                                    <AnimatePresence>
                                        {plan.meals.map((m) => (
                                            <MealPill key={m.id} meal={m} onRemove={() => onRemoveMeal(m.id)} />
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}

                            {/* Workouts section */}
                            {plan.workouts.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[9px] text-[#B8FF3C]/60 uppercase tracking-widest font-black">Workouts</p>
                                    <AnimatePresence>
                                        {plan.workouts.map((w) => (
                                            <WorkoutPill key={w.id} workout={w} onRemove={() => onRemoveWorkout(w.id)} />
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}

                            {totalItems === 0 && (
                                <div className="flex flex-col items-center py-6 gap-2">
                                    <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                                        <Sparkles size={16} className="text-white/15" />
                                    </div>
                                    <p className="text-xs text-white/20">No items added yet</p>
                                </div>
                            )}

                            {/* Add buttons */}
                            <div className="flex gap-2 pt-1">
                                <button
                                    onClick={onAddMeal}
                                    className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold
                                               bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400
                                               border border-dashed border-emerald-500/25 hover:border-emerald-500/40
                                               rounded-xl py-2.5 transition-all duration-200"
                                >
                                    <Utensils size={13} />
                                    Add Meal
                                </button>
                                <button
                                    onClick={onAddWorkout}
                                    className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold
                                               bg-[#B8FF3C]/10 hover:bg-[#B8FF3C]/20 text-[#B8FF3C]
                                               border border-dashed border-[#B8FF3C]/25 hover:border-[#B8FF3C]/40
                                               rounded-xl py-2.5 transition-all duration-200"
                                >
                                    <Dumbbell size={13} />
                                    Add Workout
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Modal — Add Meal
   ══════════════════════════════════════════════════════════════════════════════ */
function AddMealModal({
    day,
    onAdd,
    onClose,
}: {
    day: string;
    onAdd: (day: string, meal: Meal) => void;
    onClose: () => void;
}) {
    const [form, setForm] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "", time: "" });

    const handleSubmit = () => {
        if (!form.name.trim()) return;
        onAdd(day, {
            id: uid(),
            name: form.name.trim(),
            calories: Number(form.calories) || 0,
            protein: Number(form.protein) || 0,
            carbs: Number(form.carbs) || 0,
            fat: Number(form.fat) || 0,
            time: form.time,
        });
        onClose();
    };

    return (
        <ModalShell title={`Add Meal — ${day}`} accent="emerald" onClose={onClose}>
            <label className="block space-y-1.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Meal Name *</span>
                <input
                    autoFocus
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Grilled Chicken Salad"
                    className="modal-input"
                />
            </label>

            <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Calories</span>
                    <input
                        type="number"
                        value={form.calories}
                        onChange={(e) => setForm({ ...form, calories: e.target.value })}
                        placeholder="450"
                        className="modal-input"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Time</span>
                    <input
                        type="time"
                        value={form.time}
                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                        className="modal-input"
                    />
                </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Protein (g)</span>
                    <input
                        type="number"
                        value={form.protein}
                        onChange={(e) => setForm({ ...form, protein: e.target.value })}
                        placeholder="35"
                        className="modal-input"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Carbs (g)</span>
                    <input
                        type="number"
                        value={form.carbs}
                        onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                        placeholder="40"
                        className="modal-input"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Fat (g)</span>
                    <input
                        type="number"
                        value={form.fat}
                        onChange={(e) => setForm({ ...form, fat: e.target.value })}
                        placeholder="15"
                        className="modal-input"
                    />
                </label>
            </div>

            <button
                onClick={handleSubmit}
                disabled={!form.name.trim()}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400
                           text-[#0A0A0F] font-bold text-sm py-3 rounded-xl transition-all duration-200
                           disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_24px_rgba(16,185,129,0.25)]"
            >
                <Plus size={16} /> Add Meal
            </button>
        </ModalShell>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Modal — Add Workout
   ══════════════════════════════════════════════════════════════════════════════ */
function AddWorkoutModal({
    day,
    onAdd,
    onClose,
}: {
    day: string;
    onAdd: (day: string, workout: Workout) => void;
    onClose: () => void;
}) {
    const [form, setForm] = useState({ name: "", duration: "", sets: "", reps: "", notes: "" });

    const handleSubmit = () => {
        if (!form.name.trim()) return;
        onAdd(day, {
            id: uid(),
            name: form.name.trim(),
            duration: Number(form.duration) || 0,
            sets: Number(form.sets) || 0,
            reps: Number(form.reps) || 0,
            notes: form.notes,
        });
        onClose();
    };

    return (
        <ModalShell title={`Add Workout — ${day}`} accent="lime" onClose={onClose}>
            <label className="block space-y-1.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Exercise Name *</span>
                <input
                    autoFocus
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Barbell Squat"
                    className="modal-input"
                />
            </label>

            <div className="grid grid-cols-3 gap-3">
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Duration (min)</span>
                    <input
                        type="number"
                        value={form.duration}
                        onChange={(e) => setForm({ ...form, duration: e.target.value })}
                        placeholder="45"
                        className="modal-input"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Sets</span>
                    <input
                        type="number"
                        value={form.sets}
                        onChange={(e) => setForm({ ...form, sets: e.target.value })}
                        placeholder="4"
                        className="modal-input"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Reps</span>
                    <input
                        type="number"
                        value={form.reps}
                        onChange={(e) => setForm({ ...form, reps: e.target.value })}
                        placeholder="12"
                        className="modal-input"
                    />
                </label>
            </div>

            <label className="block space-y-1.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Notes</span>
                <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Focus on controlled eccentric..."
                    rows={2}
                    className="modal-input resize-none"
                />
            </label>

            <button
                onClick={handleSubmit}
                disabled={!form.name.trim()}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-[#B8FF3C] hover:bg-[#d4ff6e]
                           text-[#0A0A0F] font-bold text-sm py-3 rounded-xl transition-all duration-200
                           disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_24px_rgba(184,255,60,0.25)]"
            >
                <Plus size={16} /> Add Workout
            </button>
        </ModalShell>
    );
}

/* ── Shared modal wrapper ─────────────────────────────────────────────────── */
function ModalShell({
    title,
    accent,
    onClose,
    children,
}: {
    title: string;
    accent: "emerald" | "lime";
    onClose: () => void;
    children: React.ReactNode;
}) {
    const accentBar = accent === "emerald" ? "bg-emerald-500" : "bg-[#B8FF3C]";

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.92, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.92, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 26, stiffness: 320 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-[#0D0D14] border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl"
            >
                {/* Accent bar */}
                <div className={`h-1 ${accentBar}`} />

                <div className="p-5 sm:p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-black text-white">{title}</h2>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-lg bg-white/[0.05] text-white/40 hover:text-white flex items-center justify-center transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    {children}
                </div>
            </motion.div>

            {/* Inline styles for modal inputs */}
            <style jsx global>{`
                .modal-input {
                    width: 100%;
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 0.75rem;
                    padding: 0.625rem 0.875rem;
                    font-size: 0.875rem;
                    color: white;
                    outline: none;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .modal-input::placeholder {
                    color: rgba(255,255,255,0.2);
                }
                .modal-input:focus {
                    border-color: rgba(184,255,60,0.3);
                    box-shadow: 0 0 0 2px rgba(184,255,60,0.08);
                }
            `}</style>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   Main Page
   ══════════════════════════════════════════════════════════════════════════════ */
export default function ProgramBuilderPage() {
    const [programName, setProgramName] = useState("");
    const [description, setDescription] = useState("");
    const [week, setWeek] = useState<WeekPlan>(emptyWeek);
    const [modal, setModal] = useState<ModalMode>(null);
    const [saved, setSaved] = useState(false);

    /* ── handlers ────────────────────────────────────────────────────────── */
    const addMeal = (day: string, meal: Meal) => {
        setWeek((prev) => ({
            ...prev,
            [day]: { ...prev[day], meals: [...prev[day].meals, meal] },
        }));
    };

    const addWorkout = (day: string, workout: Workout) => {
        setWeek((prev) => ({
            ...prev,
            [day]: { ...prev[day], workouts: [...prev[day].workouts, workout] },
        }));
    };

    const removeMeal = (day: string, id: string) => {
        setWeek((prev) => ({
            ...prev,
            [day]: { ...prev[day], meals: prev[day].meals.filter((m) => m.id !== id) },
        }));
    };

    const removeWorkout = (day: string, id: string) => {
        setWeek((prev) => ({
            ...prev,
            [day]: { ...prev[day], workouts: prev[day].workouts.filter((w) => w.id !== id) },
        }));
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    /* ── summary stats ───────────────────────────────────────────────────── */
    const totalMeals = DAYS.reduce((a, d) => a + week[d].meals.length, 0);
    const totalWorkouts = DAYS.reduce((a, d) => a + week[d].workouts.length, 0);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ── Header ──────────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        Program Builder
                    </h1>
                    <p className="text-sm text-white/40 mt-1">
                        Design weekly meal and workout plans for your clients
                    </p>
                </div>

                <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-xl transition-all duration-200
                               active:scale-[0.97] flex-shrink-0 self-start sm:self-auto
                               ${
                                   saved
                                       ? "bg-emerald-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.3)]"
                                       : "bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F] hover:shadow-[0_0_24px_rgba(184,255,60,0.25)]"
                               }`}
                >
                    <Save size={16} />
                    {saved ? "Saved ✓" : "Save Program"}
                </button>
            </div>

            {/* ── Program Info Card ───────────────────────────────────────── */}
            <div className="bg-[#13131A] border border-white/[0.06] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-xl bg-[#B8FF3C]/10 flex items-center justify-center text-[#B8FF3C]">
                        <FileText size={16} />
                    </div>
                    <h2 className="font-bold text-white text-sm">Program Details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                        <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                            Program Name
                        </span>
                        <input
                            id="program-name"
                            type="text"
                            value={programName}
                            onChange={(e) => setProgramName(e.target.value)}
                            placeholder="e.g. Summer Shred 8-Week"
                            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3
                                       text-sm text-white placeholder-white/20 focus:outline-none
                                       focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_2px_rgba(184,255,60,0.08)]
                                       transition-all duration-200"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                            Description
                        </span>
                        <input
                            id="program-description"
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="High-protein fat-loss program with daily strength training"
                            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3
                                       text-sm text-white placeholder-white/20 focus:outline-none
                                       focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_2px_rgba(184,255,60,0.08)]
                                       transition-all duration-200"
                        />
                    </label>
                </div>

                {/* Quick stats */}
                <div className="flex gap-3 flex-wrap pt-1">
                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5">
                        <Utensils size={12} className="text-emerald-400" />
                        <span className="text-xs text-emerald-400 font-bold">{totalMeals} meal{totalMeals !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#B8FF3C]/10 border border-[#B8FF3C]/20 rounded-lg px-3 py-1.5">
                        <Dumbbell size={12} className="text-[#B8FF3C]" />
                        <span className="text-xs text-[#B8FF3C] font-bold">{totalWorkouts} workout{totalWorkouts !== 1 ? "s" : ""}</span>
                    </div>
                </div>
            </div>

            {/* ── Weekly View ─────────────────────────────────────────────── */}
            <div className="space-y-3">
                <h2 className="text-sm font-black text-white/50 uppercase tracking-widest">Weekly Schedule</h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {DAYS.map((day) => (
                        <DayCard
                            key={day}
                            day={day}
                            plan={week[day]}
                            onAddMeal={() => setModal({ type: "meal", day })}
                            onAddWorkout={() => setModal({ type: "workout", day })}
                            onRemoveMeal={(id) => removeMeal(day, id)}
                            onRemoveWorkout={(id) => removeWorkout(day, id)}
                        />
                    ))}
                </div>
            </div>

            {/* ── Modals ──────────────────────────────────────────────────── */}
            <AnimatePresence>
                {modal?.type === "meal" && (
                    <AddMealModal
                        key="meal-modal"
                        day={modal.day}
                        onAdd={addMeal}
                        onClose={() => setModal(null)}
                    />
                )}
                {modal?.type === "workout" && (
                    <AddWorkoutModal
                        key="workout-modal"
                        day={modal.day}
                        onAdd={addWorkout}
                        onClose={() => setModal(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
