// lib/workoutApi.ts

// --- Types ---
export interface ExerciseDoc {
  name: string;
  sets: number;
  reps: string;
  rest_s: number;
}

export interface WorkoutDayDoc {
  day: number;
  title: string;
  exercises: ExerciseDoc[];
}

export interface WorkoutPlanDocument {
  _id: string; // MongoDB ObjectId as string
  title: string;
  weeks: number;
  days: WorkoutDayDoc[];
  notes: string;
  createdAt: string;
}

export interface ExerciseDBItem {
  bodyPart: string;
  equipment: string;
  gifUrl: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles?: string[];
  instructions?: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// --- API Wrapper ---
export const workoutApi = {
  // ── Workouts ──────────────────────────────────────────────────────
  fetchWorkouts: async (): Promise<WorkoutPlanDocument[]> => {
    const res = await fetch('/api/workouts');
    const json: ApiResponse<WorkoutPlanDocument[]> = await res.json();
    if (!json.success || !json.data) throw new Error(json.error || 'Failed to fetch workouts');
    return json.data;
  },

  createWorkout: async (data: Partial<WorkoutPlanDocument>): Promise<WorkoutPlanDocument> => {
    const res = await fetch('/api/workouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json: ApiResponse<WorkoutPlanDocument> = await res.json();
    if (!json.success || !json.data) throw new Error(json.error || 'Failed to create workout');
    return json.data;
  },

  updateWorkout: async (id: string, data: Partial<WorkoutPlanDocument>): Promise<WorkoutPlanDocument> => {
    const res = await fetch(`/api/workouts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json: ApiResponse<WorkoutPlanDocument> = await res.json();
    if (!json.success || !json.data) throw new Error(json.error || 'Failed to update workout');
    return json.data;
  },

  deleteWorkout: async (id: string): Promise<void> => {
    const res = await fetch(`/api/workouts/${id}`, { method: 'DELETE' });
    const json: ApiResponse<any> = await res.json();
    if (!json.success) throw new Error(json.error || 'Failed to delete workout');
  },

  // ── Exercises ─────────────────────────────────────────────────────
  // We use RapidAPI ExerciseDB through our proxy
  fetchExercises: async (limit = 10, offset = 0): Promise<ExerciseDBItem[]> => {
    const res = await fetch(`/api/exercisedb?path=exercises?limit=${limit}&offset=${offset}`);
    if (!res.ok) throw new Error('Failed to fetch exercises');
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  fetchBodyParts: async (): Promise<string[]> => {
    const res = await fetch('/api/exercisedb?path=exercises/bodyPartList');
    if (!res.ok) throw new Error('Failed to fetch body parts');
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  fetchExercisesByBodyPart: async (bodyPart: string, limit = 50): Promise<ExerciseDBItem[]> => {
    const res = await fetch(`/api/exercisedb?path=exercises/bodyPart/${encodeURIComponent(bodyPart)}?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch exercises by body part');
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  searchExercises: async (query: string, limit = 50): Promise<ExerciseDBItem[]> => {
    const res = await fetch(`/api/exercisedb?path=exercises/name/${encodeURIComponent(query)}?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to search exercises');
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },
};
