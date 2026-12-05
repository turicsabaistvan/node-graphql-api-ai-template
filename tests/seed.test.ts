import { describe, expect, it } from 'vitest';
import { SEED_HABITS, SEED_HABIT_LOGS, SEED_WORKOUTS, createSeedData } from '../src/data/seed.js';
import { WORKOUT_TYPES } from '../src/data/types.js';
import { isIsoDate } from '../src/validation.js';

describe('deterministic seed data', () => {
  it('ships the documented habits, including an inactive one', () => {
    expect(SEED_HABITS).toHaveLength(4);
    expect(SEED_HABITS.map((habit) => habit.title)).toEqual([
      'Drink water',
      'Read',
      'Meditate',
      'Journal',
    ]);
    expect(SEED_HABITS.filter((habit) => habit.isActive)).toHaveLength(3);
    expect(SEED_HABITS.find((habit) => habit.id === 'habit-4')?.isActive).toBe(false);
  });

  it('ships habit logs and workouts across several fixed days', () => {
    expect(SEED_HABIT_LOGS.length).toBeGreaterThan(0);
    expect(SEED_WORKOUTS.length).toBeGreaterThan(0);

    const logDates = new Set(SEED_HABIT_LOGS.map((log) => log.date));
    const workoutDates = new Set(SEED_WORKOUTS.map((workout) => workout.date));

    expect(logDates.size).toBeGreaterThanOrEqual(4);
    expect(workoutDates.size).toBeGreaterThanOrEqual(5);
  });

  it('links every habit log to an existing habit', () => {
    const habitIds = new Set(SEED_HABITS.map((habit) => habit.id));

    for (const log of SEED_HABIT_LOGS) {
      expect(habitIds.has(log.habitId)).toBe(true);
      expect(log.amount).toBeGreaterThanOrEqual(0);
    }
  });

  it('uses valid ISO dates and known workout types', () => {
    for (const log of SEED_HABIT_LOGS) {
      expect(isIsoDate(log.date)).toBe(true);
    }

    for (const workout of SEED_WORKOUTS) {
      expect(isIsoDate(workout.date)).toBe(true);
      expect(WORKOUT_TYPES).toContain(workout.type);
      expect(workout.durationMinutes).toBeGreaterThan(0);
      expect(workout.calories).toBeGreaterThanOrEqual(0);
    }
  });

  it('returns fresh deep copies that can diverge without leaking between calls', () => {
    const first = createSeedData();
    const second = createSeedData();
    const habit = first.habits[0];

    expect(habit).toBeDefined();
    if (habit) {
      habit.title = 'Changed';
    }

    expect(second).toEqual(createSeedData());
    expect(second.habits[0]?.title).toBe('Drink water');
  });
});
