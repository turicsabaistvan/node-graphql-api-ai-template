import { store } from '../data/store.js';
import { assertIsoDate } from '../validation.js';
import { sortWorkouts } from './sorting.js';
import type { DailySummary, HabitDayProgress } from './types.js';

/**
 * Builds a snapshot for one day.
 *
 * A habit appears when it is active or has at least one log on the requested
 * date. Multiple logs for the same habit and date are summed, which makes the
 * summary resilient to incremental progress logging.
 */
export function getDailySummary(date: string): DailySummary {
  const day = assertIsoDate(date, 'date');
  const logs = store.listHabitLogs().filter((log) => log.date === day);
  const habitIdsWithLogs = new Set(logs.map((log) => log.habitId));

  const habits = store
    .listHabits()
    .filter((habit) => habit.isActive || habitIdsWithLogs.has(habit.id));

  const progress: HabitDayProgress[] = habits.map((habit) => {
    const amount = logs
      .filter((log) => log.habitId === habit.id)
      .reduce((total, log) => total + log.amount, 0);

    return {
      habit,
      amount,
      targetPerDay: habit.targetPerDay,
      completed: amount >= habit.targetPerDay,
    };
  });

  const workouts = sortWorkouts(store.listWorkouts().filter((workout) => workout.date === day));
  const completedHabitCount = progress.filter((entry) => entry.completed).length;
  const totalHabitCount = progress.length;

  return {
    date: day,
    habits: progress,
    workouts,
    completedHabitCount,
    totalHabitCount,
    habitCompletionRate: totalHabitCount === 0 ? 0 : completedHabitCount / totalHabitCount,
    totalWorkoutMinutes: workouts.reduce((total, workout) => total + workout.durationMinutes, 0),
    totalCalories: workouts.reduce((total, workout) => total + workout.calories, 0),
  };
}
