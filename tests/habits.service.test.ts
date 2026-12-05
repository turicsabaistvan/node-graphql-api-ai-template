import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../src/data/store.js';
import {
  createHabit,
  listHabitLogs,
  listHabits,
  logHabitProgress,
} from '../src/services/habitService.js';
import { getDailySummary } from '../src/services/summaryService.js';
import { expectGraphQLError } from './helpers.js';

beforeEach(() => {
  store.reset();
});

describe('habit service', () => {
  it('lists all seeded habits and filters to active ones', () => {
    expect(listHabits()).toHaveLength(4);
    expect(listHabits(true)).toHaveLength(3);
    expect(listHabits(true).every((habit) => habit.isActive)).toBe(true);
  });

  it('creates a habit with a trimmed title and the next deterministic id', () => {
    const habit = createHabit({
      title: '  Stretch  ',
      targetPerDay: 10,
      unit: '  minutes ',
    });

    expect(habit).toEqual({
      id: 'habit-5',
      title: 'Stretch',
      targetPerDay: 10,
      unit: 'minutes',
      isActive: true,
    });
    expect(listHabits()).toHaveLength(5);
  });

  it('honours an explicit inactive flag when creating a habit', () => {
    const habit = createHabit({
      title: 'Cold shower',
      targetPerDay: 1,
      unit: 'session',
      isActive: false,
    });

    expect(habit.isActive).toBe(false);
    expect(listHabits(true)).toHaveLength(3);
  });

  it('rejects blank titles, blank units, and non-positive targets', () => {
    expectGraphQLError(
      () => createHabit({ title: '   ', targetPerDay: 5, unit: 'minutes' }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => createHabit({ title: 'Run', targetPerDay: 5, unit: '   ' }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => createHabit({ title: 'Run', targetPerDay: 0, unit: 'minutes' }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => createHabit({ title: 'Run', targetPerDay: 1.5, unit: 'minutes' }),
      'BAD_USER_INPUT',
    );
  });

  it('logs progress, trims notes, and emits the next deterministic id', () => {
    const log = logHabitProgress({
      habitId: 'habit-2',
      date: '2024-01-06',
      amount: 20,
      note: '  Chapter four  ',
    });

    expect(log).toEqual({
      id: 'habit-log-15',
      habitId: 'habit-2',
      date: '2024-01-06',
      amount: 20,
      note: 'Chapter four',
    });
    expect(listHabitLogs({ habitId: 'habit-2', from: '2024-01-06' })).toHaveLength(1);
  });

  it('rejects logs for unknown habits, invalid dates, and negative amounts', () => {
    expectGraphQLError(
      () => logHabitProgress({ habitId: 'habit-999', date: '2024-01-06', amount: 1 }),
      'NOT_FOUND',
    );
    expectGraphQLError(
      () => logHabitProgress({ habitId: 'habit-1', date: '2024-02-31', amount: 1 }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => logHabitProgress({ habitId: 'habit-1', date: '2024-01-06', amount: -1 }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => logHabitProgress({ habitId: 'habit-1', date: '01/06/2024', amount: 1 }),
      'BAD_USER_INPUT',
    );
  });

  it('filters habit logs by inclusive date range and habit id', () => {
    const singleDay = listHabitLogs({ from: '2024-01-02', to: '2024-01-02' });
    expect(singleDay.map((log) => log.id)).toEqual(['habit-log-5', 'habit-log-6', 'habit-log-7']);

    const habitOne = listHabitLogs({ habitId: 'habit-1' });
    expect(habitOne.map((log) => log.id)).toEqual([
      'habit-log-8',
      'habit-log-12',
      'habit-log-5',
      'habit-log-1',
    ]);
  });

  it('rejects inverted date ranges and unknown habit filters', () => {
    expectGraphQLError(
      () => listHabitLogs({ from: '2024-01-05', to: '2024-01-01' }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(() => listHabitLogs({ habitId: 'habit-42' }), 'NOT_FOUND');
    expectGraphQLError(() => listHabitLogs({ from: 'not-a-date' }), 'BAD_USER_INPUT');
  });
});

describe('daily summary service', () => {
  it('calculates progress and workout totals for a seeded day', () => {
    const summary = getDailySummary('2024-01-02');

    expect(summary.date).toBe('2024-01-02');
    expect(summary.totalHabitCount).toBe(3);
    expect(summary.completedHabitCount).toBe(2);
    expect(summary.habitCompletionRate).toBeCloseTo(2 / 3);
    expect(summary.habits.map((entry) => [entry.habit.id, entry.amount, entry.completed])).toEqual([
      ['habit-1', 8, true],
      ['habit-2', 15, false],
      ['habit-3', 10, true],
    ]);
    expect(summary.workouts.map((workout) => workout.id)).toEqual(['workout-3']);
    expect(summary.totalWorkoutMinutes).toBe(60);
    expect(summary.totalCalories).toBe(180);
  });

  it('sums multiple logs for the same habit and date', () => {
    const summary = getDailySummary('2024-01-03');
    const water = summary.habits.find((entry) => entry.habit.id === 'habit-1');

    expect(water?.amount).toBe(8);
    expect(water?.completed).toBe(true);
    expect(summary.totalHabitCount).toBe(4);
    expect(summary.completedHabitCount).toBe(3);
    expect(summary.habitCompletionRate).toBe(0.75);
    expect(summary.totalWorkoutMinutes).toBe(65);
    expect(summary.totalCalories).toBe(660);
  });

  it('includes an inactive habit only when it has a log that day', () => {
    const withJournal = getDailySummary('2024-01-01');
    const journal = withJournal.habits.find((entry) => entry.habit.id === 'habit-4');

    expect(journal?.amount).toBe(1);
    expect(journal?.completed).toBe(true);
    expect(withJournal.totalHabitCount).toBe(4);

    const withoutJournal = getDailySummary('2024-01-02');
    expect(withoutJournal.habits.some((entry) => entry.habit.id === 'habit-4')).toBe(false);
  });

  it('returns zeroed progress for a day without data', () => {
    const summary = getDailySummary('2024-02-01');

    expect(summary.totalHabitCount).toBe(3);
    expect(summary.completedHabitCount).toBe(0);
    expect(summary.habitCompletionRate).toBe(0);
    expect(summary.habits.every((entry) => entry.amount === 0 && !entry.completed)).toBe(true);
    expect(summary.workouts).toEqual([]);
    expect(summary.totalWorkoutMinutes).toBe(0);
    expect(summary.totalCalories).toBe(0);
  });

  it('validates the requested date', () => {
    expectGraphQLError(() => getDailySummary('2024-13-01'), 'BAD_USER_INPUT');
    expectGraphQLError(() => getDailySummary('yesterday'), 'BAD_USER_INPUT');
  });
});
