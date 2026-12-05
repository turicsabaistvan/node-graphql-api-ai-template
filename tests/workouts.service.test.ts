import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../src/data/store.js';
import type { WorkoutType } from '../src/data/types.js';
import { addWorkout, deleteWorkout, listWorkouts } from '../src/services/workoutService.js';
import { expectGraphQLError } from './helpers.js';

beforeEach(() => {
  store.reset();
});

describe('workout service', () => {
  it('lists workouts newest first with stable id tie-breaking', () => {
    const workouts = listWorkouts();

    expect(workouts).toHaveLength(8);
    expect(workouts.map((workout) => workout.id)).toEqual([
      'workout-8',
      'workout-6',
      'workout-7',
      'workout-4',
      'workout-5',
      'workout-3',
      'workout-1',
      'workout-2',
    ]);
  });

  it('filters by workout type', () => {
    const running = listWorkouts({ type: 'RUNNING' });

    expect(running.map((workout) => workout.id)).toEqual(['workout-8', 'workout-4', 'workout-1']);
    expect(running.every((workout) => workout.type === 'RUNNING')).toBe(true);
  });

  it('applies limit and offset after sorting', () => {
    const page = listWorkouts({ limit: 2, offset: 1 });

    expect(page.map((workout) => workout.id)).toEqual(['workout-6', 'workout-7']);
    expect(listWorkouts({ limit: 0 })).toEqual([]);
  });

  it('rejects negative pagination values and unknown types', () => {
    expectGraphQLError(() => listWorkouts({ limit: -1 }), 'BAD_USER_INPUT');
    expectGraphQLError(() => listWorkouts({ offset: -1 }), 'BAD_USER_INPUT');
    expectGraphQLError(() => listWorkouts({ type: 'KARATE' as WorkoutType }), 'BAD_USER_INPUT');
  });

  it('adds a workout with defaults and the next deterministic id', () => {
    const workout = addWorkout({
      date: '2024-01-06',
      type: 'STRENGTH',
      durationMinutes: 40,
      notes: '  Full body  ',
    });

    expect(workout).toEqual({
      id: 'workout-9',
      date: '2024-01-06',
      type: 'STRENGTH',
      durationMinutes: 40,
      calories: 0,
      notes: 'Full body',
    });
    expect(listWorkouts({ limit: 1 })[0]?.id).toBe('workout-9');
  });

  it('validates workout input', () => {
    expectGraphQLError(
      () => addWorkout({ date: '2024-02-30', type: 'RUNNING', durationMinutes: 20 }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => addWorkout({ date: '2024-01-06', type: 'RUNNING', durationMinutes: 0 }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () =>
        addWorkout({
          date: '2024-01-06',
          type: 'RUNNING',
          durationMinutes: 20,
          calories: -10,
        }),
      'BAD_USER_INPUT',
    );
    expectGraphQLError(
      () => addWorkout({ date: '2024-01-06', type: 'KARATE' as WorkoutType, durationMinutes: 20 }),
      'BAD_USER_INPUT',
    );
  });

  it('deletes a workout and reports missing ids as NOT_FOUND', () => {
    const deleted = deleteWorkout('workout-8');

    expect(deleted.id).toBe('workout-8');
    expect(listWorkouts().some((workout) => workout.id === 'workout-8')).toBe(false);
    expectGraphQLError(() => deleteWorkout('workout-8'), 'NOT_FOUND');
    expectGraphQLError(() => deleteWorkout(''), 'BAD_USER_INPUT');
  });
});
