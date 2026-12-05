import type { Habit, HabitLog, WorkoutSession } from './types.js';

/**
 * Deterministic seed fixtures. Dates are intentionally fixed so that queries,
 * mutations, and tests produce identical results on every run and machine.
 */
export const SEED_HABITS: readonly Habit[] = [
  {
    id: 'habit-1',
    title: 'Drink water',
    targetPerDay: 8,
    unit: 'glasses',
    isActive: true,
  },
  {
    id: 'habit-2',
    title: 'Read',
    targetPerDay: 30,
    unit: 'minutes',
    isActive: true,
  },
  {
    id: 'habit-3',
    title: 'Meditate',
    targetPerDay: 10,
    unit: 'minutes',
    isActive: true,
  },
  {
    id: 'habit-4',
    title: 'Journal',
    targetPerDay: 1,
    unit: 'entry',
    isActive: false,
  },
];

export const SEED_HABIT_LOGS: readonly HabitLog[] = [
  {
    id: 'habit-log-1',
    habitId: 'habit-1',
    date: '2024-01-01',
    amount: 8,
    note: 'Started the year hydrated',
  },
  {
    id: 'habit-log-2',
    habitId: 'habit-2',
    date: '2024-01-01',
    amount: 30,
    note: null,
  },
  {
    id: 'habit-log-3',
    habitId: 'habit-3',
    date: '2024-01-01',
    amount: 10,
    note: 'Morning session',
  },
  {
    id: 'habit-log-4',
    habitId: 'habit-4',
    date: '2024-01-01',
    amount: 1,
    note: 'Gratitude entry',
  },
  {
    id: 'habit-log-5',
    habitId: 'habit-1',
    date: '2024-01-02',
    amount: 8,
    note: null,
  },
  {
    id: 'habit-log-6',
    habitId: 'habit-2',
    date: '2024-01-02',
    amount: 15,
    note: 'Halfway through chapter three',
  },
  {
    id: 'habit-log-7',
    habitId: 'habit-3',
    date: '2024-01-02',
    amount: 10,
    note: 'Evening session',
  },
  {
    id: 'habit-log-8',
    habitId: 'habit-1',
    date: '2024-01-03',
    amount: 6,
    note: null,
  },
  {
    id: 'habit-log-9',
    habitId: 'habit-2',
    date: '2024-01-03',
    amount: 35,
    note: null,
  },
  {
    id: 'habit-log-10',
    habitId: 'habit-3',
    date: '2024-01-03',
    amount: 5,
    note: 'Short session',
  },
  {
    id: 'habit-log-11',
    habitId: 'habit-4',
    date: '2024-01-03',
    amount: 1,
    note: null,
  },
  {
    id: 'habit-log-12',
    habitId: 'habit-1',
    date: '2024-01-03',
    amount: 2,
    note: 'Afternoon top-up',
  },
  {
    id: 'habit-log-13',
    habitId: 'habit-2',
    date: '2024-01-04',
    amount: 30,
    note: null,
  },
  {
    id: 'habit-log-14',
    habitId: 'habit-3',
    date: '2024-01-04',
    amount: 10,
    note: null,
  },
];

export const SEED_WORKOUTS: readonly WorkoutSession[] = [
  {
    id: 'workout-1',
    date: '2024-01-01',
    type: 'RUNNING',
    durationMinutes: 30,
    calories: 300,
    notes: 'Easy pace',
  },
  {
    id: 'workout-2',
    date: '2024-01-01',
    type: 'STRENGTH',
    durationMinutes: 45,
    calories: 350,
    notes: 'Upper body',
  },
  {
    id: 'workout-3',
    date: '2024-01-02',
    type: 'YOGA',
    durationMinutes: 60,
    calories: 180,
    notes: 'Hip-focused flow',
  },
  {
    id: 'workout-4',
    date: '2024-01-03',
    type: 'RUNNING',
    durationMinutes: 25,
    calories: 260,
    notes: null,
  },
  {
    id: 'workout-5',
    date: '2024-01-03',
    type: 'CYCLING',
    durationMinutes: 40,
    calories: 400,
    notes: 'Indoor trainer',
  },
  {
    id: 'workout-6',
    date: '2024-01-04',
    type: 'STRENGTH',
    durationMinutes: 50,
    calories: 380,
    notes: 'Lower body',
  },
  {
    id: 'workout-7',
    date: '2024-01-04',
    type: 'SWIMMING',
    durationMinutes: 35,
    calories: 320,
    notes: null,
  },
  {
    id: 'workout-8',
    date: '2024-01-05',
    type: 'RUNNING',
    durationMinutes: 20,
    calories: 210,
    notes: 'Recovery jog',
  },
];

export interface SeedData {
  habits: Habit[];
  habitLogs: HabitLog[];
  workouts: WorkoutSession[];
}

/** Returns a fresh, mutable copy of the seed fixtures. */
export function createSeedData(): SeedData {
  return {
    habits: SEED_HABITS.map((habit) => ({ ...habit })),
    habitLogs: SEED_HABIT_LOGS.map((log) => ({ ...log })),
    workouts: SEED_WORKOUTS.map((workout) => ({ ...workout })),
  };
}
