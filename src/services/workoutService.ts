import { store } from '../data/store.js';
import { WORKOUT_TYPES, type WorkoutSession, type WorkoutType } from '../data/types.js';
import { badUserInput, notFound } from '../errors.js';
import {
  assertIsoDate,
  assertNonNegativeInteger,
  assertPositiveInteger,
  normalizeOptionalString,
} from '../validation.js';
import { sortWorkouts } from './sorting.js';
import type { AddWorkoutInput, WorkoutFilter } from './types.js';

const DEFAULT_LIMIT = 50;

function assertWorkoutType(value: unknown): WorkoutType {
  if (typeof value !== 'string' || !WORKOUT_TYPES.includes(value as WorkoutType)) {
    throw badUserInput(`type must be one of: ${WORKOUT_TYPES.join(', ')}.`);
  }

  return value as WorkoutType;
}

export function listWorkouts(filter: WorkoutFilter = {}): WorkoutSession[] {
  const limit =
    filter.limit == null ? DEFAULT_LIMIT : assertNonNegativeInteger(filter.limit, 'limit');
  const offset = filter.offset == null ? 0 : assertNonNegativeInteger(filter.offset, 'offset');
  const type = filter.type == null ? null : assertWorkoutType(filter.type);

  return sortWorkouts(store.listWorkouts())
    .filter((workout) => type === null || workout.type === type)
    .slice(offset, offset + limit);
}

export function addWorkout(input: AddWorkoutInput): WorkoutSession {
  const date = assertIsoDate(input.date, 'date');
  const type = assertWorkoutType(input.type);
  const durationMinutes = assertPositiveInteger(input.durationMinutes, 'durationMinutes');
  const calories =
    input.calories == null ? 0 : assertNonNegativeInteger(input.calories, 'calories');
  const notes = normalizeOptionalString(input.notes, 'notes');

  return store.addWorkout({
    date,
    type,
    durationMinutes,
    calories,
    notes,
  });
}

export function deleteWorkout(id: string): WorkoutSession {
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw badUserInput('id must be a non-empty string.');
  }

  const deleted = store.deleteWorkout(id);

  if (deleted === undefined) {
    throw notFound(`Workout '${id}' was not found.`);
  }

  return deleted;
}
