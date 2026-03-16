'use client';

import { useState, useEffect } from 'react';
import { workoutApi, ExerciseDBItem } from '@/lib/workoutApi';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Search, Loader2 } from 'lucide-react';

interface ExerciseBrowserProps {
    onSelect: (exerciseName: string) => void;
}

export default function ExerciseBrowser({ onSelect }: ExerciseBrowserProps) {
    const [exercises, setExercises] = useState<ExerciseDBItem[]>([]);
    const [bodyParts, setBodyParts] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBodyPart, setSelectedBodyPart] = useState<string>('');
    const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

    // Initial load: Body parts and default exercises
    useEffect(() => {
        async function loadInitial() {
            try {
                const bps = await workoutApi.fetchBodyParts();
                setBodyParts(bps);
            } catch (err) {
                console.error("Failed to fetch body parts", err);
            }
        }
        loadInitial();
    }, []);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Fetch Exercises dynamically
    useEffect(() => {
        async function loadExercises() {
            try {
                setLoading(true);
                let exList: ExerciseDBItem[] = [];
                
                if (debouncedQuery) {
                    exList = await workoutApi.searchExercises(debouncedQuery, 50);
                    // Filter by body part locally if both are used
                    if (selectedBodyPart) {
                        exList = exList.filter(ex => ex.bodyPart === selectedBodyPart);
                    }
                } else if (selectedBodyPart) {
                    exList = await workoutApi.fetchExercisesByBodyPart(selectedBodyPart, 50);
                } else {
                    exList = await workoutApi.fetchExercises(50, 0); // Load default 50
                }
                
                setExercises(exList);
            } catch (err) {
                console.error("Failed to fetch exercises", err);
            } finally {
                setLoading(false);
            }
        }
        loadExercises();
    }, [debouncedQuery, selectedBodyPart]);

    const filteredExercises = exercises; // Already filtered by API + local

    return (
        <div className="flex flex-col h-[60vh] max-h-[600px]">
            <div className="flex flex-col gap-4 mb-4 flex-shrink-0">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search exercises by name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    <select
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-[#B8FF3C] min-w-[140px] capitalize"
                        value={selectedBodyPart}
                        onChange={(e) => setSelectedBodyPart(e.target.value)}
                    >
                        <option value="">All Body Parts</option>
                        {bodyParts.map(bp => (
                            <option key={bp} value={bp}>{bp}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3 custom-scrollbar">
                {loading ? (
                    <div className="flex items-center justify-center h-full text-cyan-500 flex-col gap-2">
                        <Loader2 size={32} className="animate-spin" />
                        <span className="text-sm text-slate-400">Loading exercise database...</span>
                    </div>
                ) : filteredExercises.length === 0 ? (
                    <div className="text-center text-slate-500 py-10">No exercises found. Try changing filters.</div>
                ) : (
                    filteredExercises.map(ex => (
                        <Card
                            key={ex.id}
                            variant="default"
                            padding="sm"
                            className="flex justify-between items-center bg-slate-900/50 hover:bg-slate-800 transition-colors cursor-pointer group border border-transparent hover:border-cyan-500/30"
                            onClick={() => onSelect(ex.name)}
                        >
                            <div className="flex gap-4 items-center">
                                {ex.gifUrl && (
                                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/10 hidden sm:block flex-shrink-0">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={ex.gifUrl} alt={ex.name} className="w-full h-full object-cover mix-blend-screen opacity-80" />
                                    </div>
                                )}
                                <div>
                                    <h4 className="font-semibold text-slate-200 group-hover:text-cyan-400 transition-colors capitalize">{ex.name}</h4>
                                    <div className="text-xs text-slate-500 mt-1 flex gap-2 capitalize">
                                        <span className="bg-white/5 px-2 rounded-md border border-white/10">{ex.bodyPart}</span>
                                        <span className="bg-cyan-500/10 text-cyan-400 px-2 rounded-md border border-cyan-500/20">{ex.equipment}</span>
                                    </div>
                                </div>
                            </div>
                            <Button size="sm" variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                Add
                            </Button>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
