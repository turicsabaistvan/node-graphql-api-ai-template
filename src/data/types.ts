export interface Habit {
  id: string;
  title: string;
  targetPerDay: number;
  unit: string;
  isActive: boolean;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  amount: number;
  note: string | null;
}

export const WORKOUT_TYPES = [
  'RUNNING',
  'CYCLING',
  'STRENGTH',
  'YOGA',
  'SWIMMING',
  'OTHER',
] as const;

export type WorkoutType = (typeof WORKOUT_TYPES)[number];

export interface WorkoutSession {
  id: string;
  date: string;
  type: WorkoutType;
  durationMinutes: number;
  calories: number;
  notes: string | null;
}
