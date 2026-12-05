import { createSeedData } from './seed.js';
import type { Habit, HabitLog, WorkoutSession } from './types.js';

type CounterKey = 'habit' | 'habitLog' | 'workout';

function nextCounterValue(ids: readonly string[], prefix: string): number {
  let max = 0;

  for (const id of ids) {
    if (!id.startsWith(prefix)) {
      continue;
    }

    const suffix = Number.parseInt(id.slice(prefix.length), 10);
    if (Number.isInteger(suffix) && suffix > max) {
      max = suffix;
    }
  }

  return max + 1;
}

/**
 * Small in-memory data store with deterministic reset support. Services are the
 * only layer that should mutate it, which keeps resolvers thin.
 */
export class DataStore {
  private habits: Habit[] = [];
  private habitLogs: HabitLog[] = [];
  private workouts: WorkoutSession[] = [];
  private counters: Record<CounterKey, number> = {
    habit: 1,
    habitLog: 1,
    workout: 1,
  };

  constructor() {
    this.reset();
  }

  /** Restores the deterministic seed data. Primarily used by tests. */
  reset(): void {
    const seed = createSeedData();
    this.habits = seed.habits;
    this.habitLogs = seed.habitLogs;
    this.workouts = seed.workouts;
    this.counters = {
      habit: nextCounterValue(
        this.habits.map((habit) => habit.id),
        'habit-',
      ),
      habitLog: nextCounterValue(
        this.habitLogs.map((log) => log.id),
        'habit-log-',
      ),
      workout: nextCounterValue(
        this.workouts.map((workout) => workout.id),
        'workout-',
      ),
    };
  }

  listHabits(activeOnly = false): Habit[] {
    return this.habits
      .filter((habit) => !activeOnly || habit.isActive)
      .map((habit) => ({ ...habit }));
  }

  getHabit(id: string): Habit | undefined {
    const habit = this.habits.find((candidate) => candidate.id === id);
    return habit ? { ...habit } : undefined;
  }

  addHabit(input: Omit<Habit, 'id'>): Habit {
    const habit: Habit = {
      id: `habit-${this.counters.habit}`,
      ...input,
    };
    this.counters.habit += 1;
    this.habits.push(habit);
    return { ...habit };
  }

  listHabitLogs(): HabitLog[] {
    return this.habitLogs.map((log) => ({ ...log }));
  }

  addHabitLog(input: Omit<HabitLog, 'id'>): HabitLog {
    const log: HabitLog = {
      id: `habit-log-${this.counters.habitLog}`,
      ...input,
    };
    this.counters.habitLog += 1;
    this.habitLogs.push(log);
    return { ...log };
  }

  listWorkouts(): WorkoutSession[] {
    return this.workouts.map((workout) => ({ ...workout }));
  }

  addWorkout(input: Omit<WorkoutSession, 'id'>): WorkoutSession {
    const workout: WorkoutSession = {
      id: `workout-${this.counters.workout}`,
      ...input,
    };
    this.counters.workout += 1;
    this.workouts.push(workout);
    return { ...workout };
  }

  deleteWorkout(id: string): WorkoutSession | undefined {
    const index = this.workouts.findIndex((workout) => workout.id === id);

    if (index === -1) {
      return undefined;
    }

    const [removed] = this.workouts.splice(index, 1);
    return removed ? { ...removed } : undefined;
  }
}

/** Shared singleton used by the service layer and GraphQL resolvers. */
export const store = new DataStore();
