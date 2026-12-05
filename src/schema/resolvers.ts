import { store } from '../data/store.js';
import type { HabitLog } from '../data/types.js';
import { notFound } from '../errors.js';
import {
  createHabit,
  listHabitLogs,
  listHabits,
  logHabitProgress,
} from '../services/habitService.js';
import { getDailySummary } from '../services/summaryService.js';
import type {
  AddWorkoutInput,
  CreateHabitInput,
  HabitLogFilter,
  LogHabitProgressInput,
  WorkoutFilter,
} from '../services/types.js';
import { addWorkout, deleteWorkout, listWorkouts } from '../services/workoutService.js';

interface HabitsArgs {
  activeOnly?: boolean | null;
}

interface DailySummaryArgs {
  date: string;
}

interface CreateHabitArgs {
  input: CreateHabitInput;
}

interface LogHabitProgressArgs {
  input: LogHabitProgressInput;
}

interface AddWorkoutArgs {
  input: AddWorkoutInput;
}

interface DeleteWorkoutArgs {
  id: string;
}

export const resolvers = {
  Query: {
    habits: (_parent: unknown, args: HabitsArgs) => listHabits(args.activeOnly),
    habitLogs: (_parent: unknown, args: HabitLogFilter) => listHabitLogs(args),
    workouts: (_parent: unknown, args: WorkoutFilter) => listWorkouts(args),
    dailySummary: (_parent: unknown, args: DailySummaryArgs) => getDailySummary(args.date),
  },
  Mutation: {
    createHabit: (_parent: unknown, args: CreateHabitArgs) => createHabit(args.input),
    logHabitProgress: (_parent: unknown, args: LogHabitProgressArgs) =>
      logHabitProgress(args.input),
    addWorkout: (_parent: unknown, args: AddWorkoutArgs) => addWorkout(args.input),
    deleteWorkout: (_parent: unknown, args: DeleteWorkoutArgs) => deleteWorkout(args.id),
  },
  HabitLog: {
    habit: (log: HabitLog) => {
      const habit = store.getHabit(log.habitId);

      if (habit === undefined) {
        throw notFound(`Habit '${log.habitId}' was not found.`);
      }

      return habit;
    },
  },
};
