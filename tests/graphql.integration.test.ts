import { graphql } from 'graphql';
import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../src/data/store.js';
import { schema } from '../src/schema/index.js';

interface HabitNode {
  id: string;
  title: string;
  targetPerDay: number;
  unit: string;
  isActive: boolean;
}

interface HabitLogNode {
  id: string;
  habitId: string;
  date: string;
  amount: number;
  note: string | null;
  habit: { id: string; title: string };
}

interface WorkoutNode {
  id: string;
  date: string;
  type: string;
  durationMinutes: number;
  calories: number;
  notes: string | null;
}

interface DailySummaryNode {
  date: string;
  completedHabitCount: number;
  totalHabitCount: number;
  habitCompletionRate: number;
  totalWorkoutMinutes: number;
  totalCalories: number;
  habits: Array<{
    amount: number;
    targetPerDay: number;
    completed: boolean;
    habit: { id: string; title: string };
  }>;
  workouts: WorkoutNode[];
}

async function run<T>(source: string, variableValues?: Record<string, unknown>) {
  const result = await graphql({ schema, source, variableValues });

  return {
    data: result.data as unknown as T | undefined,
    errors: result.errors,
  };
}

beforeEach(() => {
  store.reset();
});

describe('GraphQL queries', () => {
  it('returns seeded habits and filters active ones', async () => {
    const all = await run<{ habits: HabitNode[] }>(
      `query {
        habits {
          id
          title
          targetPerDay
          unit
          isActive
        }
      }`,
    );
    expect(all.errors).toBeUndefined();
    expect(all.data?.habits).toHaveLength(4);

    const active = await run<{ habits: HabitNode[] }>(
      `query ActiveHabits($activeOnly: Boolean) {
        habits(activeOnly: $activeOnly) {
          id
          isActive
        }
      }`,
      { activeOnly: true },
    );
    expect(active.errors).toBeUndefined();
    expect(active.data?.habits).toHaveLength(3);
    expect(active.data?.habits.every((habit) => habit.isActive)).toBe(true);
  });

  it('filters habit logs by date range and habit id', async () => {
    const { data, errors } = await run<{ habitLogs: HabitLogNode[] }>(
      `query Logs($from: String, $to: String, $habitId: ID) {
        habitLogs(from: $from, to: $to, habitId: $habitId) {
          id
          habitId
          date
          amount
          note
          habit {
            id
            title
          }
        }
      }`,
      { from: '2024-01-02', to: '2024-01-03', habitId: 'habit-1' },
    );

    expect(errors).toBeUndefined();
    expect(data?.habitLogs.map((log) => log.id)).toEqual([
      'habit-log-8',
      'habit-log-12',
      'habit-log-5',
    ]);
    expect(data?.habitLogs.every((log) => log.habit.id === 'habit-1')).toBe(true);
    expect(data?.habitLogs[0]?.habit.title).toBe('Drink water');
  });

  it('filters and paginates workouts', async () => {
    const { data, errors } = await run<{ workouts: WorkoutNode[] }>(
      `query Workouts($type: WorkoutType, $limit: Int, $offset: Int) {
        workouts(type: $type, limit: $limit, offset: $offset) {
          id
          date
          type
          durationMinutes
          calories
        }
      }`,
      { type: 'RUNNING', limit: 2, offset: 1 },
    );

    expect(errors).toBeUndefined();
    expect(data?.workouts.map((workout) => workout.id)).toEqual(['workout-4', 'workout-1']);
    expect(data?.workouts.every((workout) => workout.type === 'RUNNING')).toBe(true);
  });

  it('calculates a daily summary from seeded data', async () => {
    const { data, errors } = await run<{ dailySummary: DailySummaryNode }>(
      `query Summary($date: String!) {
        dailySummary(date: $date) {
          date
          completedHabitCount
          totalHabitCount
          habitCompletionRate
          totalWorkoutMinutes
          totalCalories
          habits {
            amount
            targetPerDay
            completed
            habit {
              id
              title
            }
          }
          workouts {
            id
            type
            durationMinutes
            calories
          }
        }
      }`,
      { date: '2024-01-02' },
    );

    expect(errors).toBeUndefined();
    expect(data?.dailySummary.date).toBe('2024-01-02');
    expect(data?.dailySummary.totalHabitCount).toBe(3);
    expect(data?.dailySummary.completedHabitCount).toBe(2);
    expect(data?.dailySummary.habitCompletionRate).toBeCloseTo(2 / 3);
    expect(data?.dailySummary.totalWorkoutMinutes).toBe(60);
    expect(data?.dailySummary.totalCalories).toBe(180);
    expect(data?.dailySummary.habits.map((entry) => entry.habit.id)).toEqual([
      'habit-1',
      'habit-2',
      'habit-3',
    ]);
    expect(data?.dailySummary.workouts.map((workout) => workout.id)).toEqual(['workout-3']);
  });
});

describe('GraphQL mutations', () => {
  it('creates a habit', async () => {
    const { data, errors } = await run<{ createHabit: HabitNode }>(
      `mutation CreateHabit($input: CreateHabitInput!) {
        createHabit(input: $input) {
          id
          title
          targetPerDay
          unit
          isActive
        }
      }`,
      { input: { title: 'Stretch', targetPerDay: 10, unit: 'minutes' } },
    );

    expect(errors).toBeUndefined();
    expect(data?.createHabit).toEqual({
      id: 'habit-5',
      title: 'Stretch',
      targetPerDay: 10,
      unit: 'minutes',
      isActive: true,
    });
    expect(store.listHabits()).toHaveLength(5);
  });

  it('logs habit progress and resolves the related habit', async () => {
    const { data, errors } = await run<{ logHabitProgress: HabitLogNode }>(
      `mutation LogProgress($input: LogHabitProgressInput!) {
        logHabitProgress(input: $input) {
          id
          habitId
          date
          amount
          note
          habit {
            id
            title
          }
        }
      }`,
      {
        input: {
          habitId: 'habit-3',
          date: '2024-01-06',
          amount: 10,
          note: 'Evening meditation',
        },
      },
    );

    expect(errors).toBeUndefined();
    expect(data?.logHabitProgress.id).toBe('habit-log-15');
    expect(data?.logHabitProgress.amount).toBe(10);
    expect(data?.logHabitProgress.habit.title).toBe('Meditate');
  });

  it('adds a workout and applies input defaults', async () => {
    const { data, errors } = await run<{ addWorkout: WorkoutNode }>(
      `mutation AddWorkout($input: AddWorkoutInput!) {
        addWorkout(input: $input) {
          id
          date
          type
          durationMinutes
          calories
          notes
        }
      }`,
      { input: { date: '2024-01-06', type: 'YOGA', durationMinutes: 30 } },
    );

    expect(errors).toBeUndefined();
    expect(data?.addWorkout).toEqual({
      id: 'workout-9',
      date: '2024-01-06',
      type: 'YOGA',
      durationMinutes: 30,
      calories: 0,
      notes: null,
    });
  });

  it('deletes a workout and then reports NOT_FOUND', async () => {
    const deleted = await run<{ deleteWorkout: WorkoutNode }>(
      `mutation DeleteWorkout($id: ID!) {
        deleteWorkout(id: $id) {
          id
          type
        }
      }`,
      { id: 'workout-8' },
    );

    expect(deleted.errors).toBeUndefined();
    expect(deleted.data?.deleteWorkout.id).toBe('workout-8');

    const missing = await run<{ deleteWorkout: WorkoutNode }>(
      `mutation DeleteWorkout($id: ID!) {
        deleteWorkout(id: $id) {
          id
        }
      }`,
      { id: 'workout-8' },
    );

    expect(missing.data).toBeNull();
    expect(missing.errors?.[0]?.extensions?.code).toBe('NOT_FOUND');
    expect(missing.errors?.[0]?.message).toContain('workout-8');
  });
});

describe('GraphQL error handling', () => {
  it('returns BAD_USER_INPUT for invalid habit input', async () => {
    const { data, errors } = await run<{ createHabit: HabitNode }>(
      `mutation CreateHabit($input: CreateHabitInput!) {
        createHabit(input: $input) {
          id
        }
      }`,
      { input: { title: '   ', targetPerDay: 0, unit: 'minutes' } },
    );

    expect(data).toBeNull();
    expect(errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    expect(errors?.[0]?.message).toContain('title');
  });

  it('returns NOT_FOUND when logging progress for a missing habit', async () => {
    const { data, errors } = await run<{ logHabitProgress: HabitLogNode }>(
      `mutation LogProgress($input: LogHabitProgressInput!) {
        logHabitProgress(input: $input) {
          id
        }
      }`,
      { input: { habitId: 'habit-404', date: '2024-01-06', amount: 1 } },
    );

    expect(data).toBeNull();
    expect(errors?.[0]?.extensions?.code).toBe('NOT_FOUND');
  });

  it('returns BAD_USER_INPUT for invalid dates and pagination', async () => {
    const invalidDate = await run<{ dailySummary: DailySummaryNode }>(
      `query Summary($date: String!) {
        dailySummary(date: $date) {
          date
        }
      }`,
      { date: '2024-02-31' },
    );
    expect(invalidDate.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');

    const invalidPagination = await run<{ workouts: WorkoutNode[] }>(
      `query Workouts($limit: Int) {
        workouts(limit: $limit) {
          id
        }
      }`,
      { limit: -5 },
    );
    expect(invalidPagination.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
  });
});
