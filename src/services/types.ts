import type { Habit, WorkoutSession, WorkoutType } from '../data/types.js';

export interface CreateHabitInput {
  title: string;
  targetPerDay: number;
  unit: string;
  isActive?: boolean | null;
}

export interface LogHabitProgressInput {
  habitId: string;
  date: string;
  amount: number;
  note?: string | null;
}

export interface AddWorkoutInput {
  date: string;
  type: WorkoutType;
  durationMinutes: number;
  calories?: number | null;
  notes?: string | null;
}

export interface HabitLogFilter {
  from?: string | null;
  to?: string | null;
  habitId?: string | null;
}

export interface WorkoutFilter {
  type?: WorkoutType | null;
  limit?: number | null;
  offset?: number | null;
}

export interface HabitDayProgress {
  habit: Habit;
  amount: number;
  targetPerDay: number;
  completed: boolean;
}

export interface DailySummary {
  date: string;
  habits: HabitDayProgress[];
  workouts: WorkoutSession[];
  completedHabitCount: number;
  totalHabitCount: number;
  /** Fraction between 0 and 1. */
  habitCompletionRate: number;
  totalWorkoutMinutes: number;
  totalCalories: number;
}
