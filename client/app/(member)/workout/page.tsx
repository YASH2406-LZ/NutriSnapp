'use client';

import { useState, useEffect } from 'react';
import { workoutApi, WorkoutPlanDocument, WorkoutDayDoc, ExerciseDoc } from '@/lib/workoutApi';
import WorkoutCard from '@/components/workouts/WorkoutCard';
import DaySection from '@/components/workouts/DaySection';
import ExerciseBrowser from '@/components/workouts/ExerciseBrowser';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { Plus, ArrowLeft, Loader2, RefreshCcw, Save, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WorkoutsPage() {
    // --- Recommended Templates --- //
    const RECOMMENDED_WORKOUTS: Partial<WorkoutPlanDocument>[] = [
        {
            title: "Push Pull Legs",
            weeks: 4,
            notes: "A classic 3-day split focusing on push, pull, and leg muscles.",
            days: [
                { day: 1, title: "Push", exercises: [{ name: "barbell bench press", sets: 3, reps: "8-12", rest_s: 90 }, { name: "dumbbell lateral raise", sets: 3, reps: "10-15", rest_s: 60 }] },
                { day: 2, title: "Pull", exercises: [{ name: "pull-up", sets: 3, reps: "8-12", rest_s: 90 }, { name: "dumbbell alternate bicep curl", sets: 3, reps: "10-12", rest_s: 60 }] },
                { day: 3, title: "Legs", exercises: [{ name: "barbell squat", sets: 3, reps: "8-10", rest_s: 120 }, { name: "leg extension", sets: 3, reps: "12-15", rest_s: 60 }] }
            ]
        },
        {
            title: "Full Body Beginners",
            weeks: 4,
            notes: "Great for beginners to hit all major muscle groups 3 times a week.",
            days: [
                { day: 1, title: "Full Body A", exercises: [{ name: "barbell squat", sets: 3, reps: "8-10", rest_s: 90 }, { name: "barbell bench press", sets: 3, reps: "8-10", rest_s: 90 }] },
                { day: 2, title: "Full Body B", exercises: [{ name: "dumbbell goblet squat", sets: 3, reps: "10-12", rest_s: 90 }, { name: "cable lat pulldown", sets: 3, reps: "10-12", rest_s: 90 }] }
            ]
        },
        {
            title: "Upper / Lower Split",
            weeks: 4,
            notes: "4-day split alternating between upper body and lower body workouts.",
            days: [
                { day: 1, title: "Upper Body", exercises: [{ name: "barbell bench press", sets: 3, reps: "8-10", rest_s: 90 }, { name: "barbell row", sets: 3, reps: "8-10", rest_s: 90 }] },
                { day: 2, title: "Lower Body", exercises: [{ name: "barbell squat", sets: 3, reps: "8-10", rest_s: 90 }, { name: "romanian deadlift", sets: 3, reps: "8-10", rest_s: 90 }] }
            ]
        }
    ];

    // --- View State --- //
    const [view, setView] = useState<'list' | 'detail'>('list');
    const [selectedWorkout, setSelectedWorkout] = useState<WorkoutPlanDocument | null>(null);

    // --- Data State --- //
    const [workouts, setWorkouts] = useState<WorkoutPlanDocument[]>([]);

    // --- UI State --- //
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDeletingWorkout, setIsDeletingWorkout] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // --- Modal State --- //
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [newWorkoutName, setNewWorkoutName] = useState('');

    const [browserModalOpen, setBrowserModalOpen] = useState(false);
    const [activeDayIndexForExercise, setActiveDayIndexForExercise] = useState<number | null>(null);

    // Toast equivalent
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // --- Data Fetching --- //
    const loadWorkouts = async () => {
        try {
            setLoading(true);
            setError(null);
            const plans = await workoutApi.fetchWorkouts();
            setWorkouts(plans || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load workouts.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (view === 'list') {
            loadWorkouts();
        }
    }, [view]);

    const loadWorkoutDetails = (workout: WorkoutPlanDocument) => {
        // Since the entire plan is returned in the list response, we don't need another fetch!
        setSelectedWorkout(JSON.parse(JSON.stringify(workout))); // Deep copy for editing
        setView('detail');
    };

    // --- Global Save --- //
    const saveWorkoutPlan = async () => {
        if (!selectedWorkout) return;
        try {
            setIsSaving(true);
            const updated = await workoutApi.updateWorkout(selectedWorkout._id, {
                title: selectedWorkout.title,
                days: selectedWorkout.days,
                notes: selectedWorkout.notes
            });
            setSelectedWorkout(updated);
            showToast('Workout plan saved successfully!');
        } catch (err) {
            showToast('Failed to save workout plan', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // --- List Handlers --- //
    const handleCreateWorkout = async () => {
        if (!newWorkoutName.trim()) return;
        try {
            await workoutApi.createWorkout({ 
                title: newWorkoutName,
                days: [],
                weeks: 4
            });
            showToast('Workout created successfully!');
            setCreateModalOpen(false);
            setNewWorkoutName('');
            loadWorkouts();
        } catch (err) {
            showToast('Failed to create workout', 'error');
        }
    };

    const handleUseTemplate = async (template: Partial<WorkoutPlanDocument>) => {
        try {
            await workoutApi.createWorkout(template);
            showToast('Template added to your workouts!');
            loadWorkouts();
        } catch (err) {
            showToast('Failed to add template', 'error');
        }
    };

    const handleDeleteWorkout = async (id: string) => {
        if (!confirm('Are you sure you want to delete this workout?')) return;
        try {
            setIsDeletingWorkout(id);
            await workoutApi.deleteWorkout(id);
            setWorkouts(w => w.filter(wk => wk._id !== id));
            showToast('Workout deleted');
        } catch (err) {
            showToast('Failed to delete workout', 'error');
        } finally {
            setIsDeletingWorkout(null);
        }
    };

    // --- Detail Handlers (Local State) --- //
    // Changes are local until "Save" is clicked
    const handleAddDay = () => {
        if (!selectedWorkout) return;
        const newDay: WorkoutDayDoc = {
            day: selectedWorkout.days.length + 1,
            title: `Day ${selectedWorkout.days.length + 1}`,
            exercises: []
        };
        setSelectedWorkout({
            ...selectedWorkout,
            days: [...selectedWorkout.days, newDay]
        });
    };

    const handleDeleteDay = (dayIndex: number) => {
        if (!selectedWorkout) return;
        const newDays = [...selectedWorkout.days];
        newDays.splice(dayIndex, 1);
        setSelectedWorkout({
            ...selectedWorkout,
            days: newDays
        });
    };

    const openExerciseBrowser = (dayIndex: number) => {
        setActiveDayIndexForExercise(dayIndex);
        setBrowserModalOpen(true);
    };

    const handleAddExerciseToDay = (exerciseName: string) => {
        if (!selectedWorkout || activeDayIndexForExercise === null) return;
        
        const newExercise: ExerciseDoc = {
            name: exerciseName,
            sets: 3,
            reps: "8-12",
            rest_s: 60
        };

        const newDays = [...selectedWorkout.days];
        newDays[activeDayIndexForExercise].exercises.push(newExercise);

        setSelectedWorkout({
            ...selectedWorkout,
            days: newDays
        });
        
        setBrowserModalOpen(false);
        showToast(`Added ${exerciseName}`);
    };

    const handleRemoveExercise = (dayIndex: number, exerciseIndex: number) => {
        if (!selectedWorkout) return;
        const newDays = [...selectedWorkout.days];
        newDays[dayIndex].exercises.splice(exerciseIndex, 1);
        setSelectedWorkout({
            ...selectedWorkout,
            days: newDays
        });
    };

    // --- Views --- //
    const renderList = () => (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex flex-col gap-6"
        >
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 uppercase tracking-wider">Your <span className="text-[#B8FF3C] neon-text">Workouts</span></h1>
                    <p className="text-slate-400 mt-2">Manage your training regimens.</p>
                </div>
                <Button onClick={() => setCreateModalOpen(true)} className="shadow-[0_0_15px_rgba(184,255,60,0.3)]">
                    <Plus size={18} className="mr-2" /> New Workout
                </Button>
            </div>

            {error ? (
                <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-center flex flex-col items-center">
                    <p>{error}</p>
                    <Button variant="outline" className="mt-4 border-red-500 text-red-400 hover:bg-red-500/10" onClick={loadWorkouts}>
                        <RefreshCcw size={16} className="mr-2" /> Retry
                    </Button>
                </div>
            ) : loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-[180px] rounded-2xl bg-slate-800/50 animate-pulse border border-slate-700/50" />
                    ))}
                </div>
            ) : workouts.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
                    <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6 border border-cyan-500/20">
                        <Plus size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-200">No workouts found</h3>
                    <p className="text-slate-500 max-w-md mt-2">Create your first workout program to start tracking your gains.</p>
                    <Button className="mt-6" onClick={() => setCreateModalOpen(true)}>Create Workout</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workouts.map(workout => (
                        <WorkoutCard
                            key={workout._id}
                            id={workout._id}
                            name={workout.title}
                            date={workout.createdAt}
                            onView={() => loadWorkoutDetails(workout)}
                            onDelete={handleDeleteWorkout}
                            isDeleting={isDeletingWorkout === workout._id}
                        />
                    ))}
                </div>
            )}

            <div className="mt-16">
                <h2 className="text-2xl font-bold text-slate-100 uppercase tracking-wider mb-6">Recommended <span className="text-cyan-400 neon-text">Templates</span></h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {RECOMMENDED_WORKOUTS.map(template => (
                        <div key={template.title} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-cyan-500/50 transition-colors shadow-lg">
                            <div>
                                <h3 className="text-xl font-bold text-slate-200">{template.title}</h3>
                                <p className="text-slate-400 mt-2 text-sm">{template.notes}</p>
                                <div className="mt-4 flex gap-2 flex-wrap">
                                    {template?.days?.map((d, i) => (
                                        <span key={i} className="text-xs px-2 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">{d.title}</span>
                                    ))}
                                </div>
                            </div>
                            <Button className="mt-6 w-full" variant="outline" onClick={() => handleUseTemplate(template)}>
                                Add to My Workouts
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );

    const renderDetail = () => (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col gap-6"
        >
            <div className="flex justify-between items-center">
                <div className="flex gap-4 items-center">
                    <Button variant="ghost" className="px-3" onClick={() => setView('list')}>
                        <ArrowLeft size={20} />
                    </Button>
                    <div>
                        <input 
                            className="bg-transparent text-2xl font-bold text-slate-100 hover:bg-slate-800 focus:bg-slate-900 px-2 rounded-lg border border-transparent focus:border-cyan-500 outline-none transition-colors"
                            value={selectedWorkout?.title || ''}
                            onChange={(e) => selectedWorkout && setSelectedWorkout({...selectedWorkout, title: e.target.value})}
                        />
                        <p className="text-slate-400 text-sm pl-2">Created {new Date(selectedWorkout?.createdAt || '').toLocaleDateString()}</p>
                    </div>
                </div>
                
                <Button onClick={saveWorkoutPlan} loading={isSaving} className="shadow-[0_0_15px_rgba(184,255,60,0.3)]">
                    <Save size={18} className="mr-2" /> Save Changes
                </Button>
            </div>

            <div className="flex justify-between items-center mt-4">
                <h2 className="text-lg font-semibold text-cyan-400 uppercase tracking-widest text-sm">Training Days</h2>
                <Button variant="outline" size="sm" onClick={handleAddDay} className="border-slate-700 hover:border-cyan-500 hover:text-cyan-400">
                    <Plus size={16} className="mr-2" /> Add Day
                </Button>
            </div>

            {(selectedWorkout?.days.length === 0) ? (
                <div className="py-16 text-center text-slate-500 glass-panel rounded-2xl border-dashed border-slate-700 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                        <Calendar size={24} className="text-slate-400" />
                    </div>
                    <p>No days configured. Add a training day to start building your routine.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-6">
                    {selectedWorkout?.days.map((day, idx) => (
                        <DaySection
                            key={idx}
                            dayIndex={idx}
                            title={day.title}
                            exercises={day.exercises}
                            onAddExercise={openExerciseBrowser}
                            onRemoveExercise={handleRemoveExercise}
                            onDeleteDay={handleDeleteDay}
                        />
                    ))}
                </div>
            )}
        </motion.div>
    );

    return (
        <div className="min-h-screen bg-[#0A0A0F] pt-24 pb-12 px-4 sm:px-6 lg:px-8 custom-scrollbar">
            <div className="max-w-6xl mx-auto">
                <AnimatePresence mode="wait">
                    {view === 'list' ? renderList() : renderDetail()}
                </AnimatePresence>
            </div>

            {/* --- Modals --- */}
            <Modal open={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create New Workout">
                <div className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Workout Name</label>
                        <input
                            type="text"
                            value={newWorkoutName}
                            onChange={e => setNewWorkoutName(e.target.value)}
                            placeholder="e.g. Push Pull Legs"
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-[#B8FF3C] focus:ring-1 focus:ring-[#B8FF3C] transition-colors"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkout()}
                        />
                    </div>
                    <Button fullWidth onClick={handleCreateWorkout} disabled={!newWorkoutName.trim()}>
                        Create
                    </Button>
                </div>
            </Modal>

            <Modal open={browserModalOpen} onClose={() => setBrowserModalOpen(false)} title="Select Exercise" size="lg">
                <ExerciseBrowser onSelect={handleAddExerciseToDay} />
            </Modal>

            {/* --- Toasty --- */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-2xl glass-panel text-white font-medium z-50 ${toast.type === 'error' ? 'border-red-500/50 bg-red-500/10' : 'border-[#B8FF3C]/50 bg-[#B8FF3C]/10 text-[#B8FF3C]'
                            }`}
                    >
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
