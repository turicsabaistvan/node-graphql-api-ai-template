import type { HabitLog, WorkoutSession } from '../data/types.js';

function numericSuffix(id: string): number {
  const suffix = id.slice(id.lastIndexOf('-') + 1);
  const parsed = Number.parseInt(suffix, 10);
  return Number.isInteger(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

/** Stable id ordering that treats `thing-2` as smaller than `thing-10`. */
export function compareIds(left: string, right: string): number {
  const leftSuffix = numericSuffix(left);
  const rightSuffix = numericSuffix(right);

  if (leftSuffix !== rightSuffix) {
    return leftSuffix - rightSuffix;
  }

  return left.localeCompare(right);
}

/** Newest date first, then stable ascending id. */
export function compareByDateDescThenId(
  left: { date: string; id: string },
  right: { date: string; id: string },
): number {
  if (left.date !== right.date) {
    return left.date < right.date ? 1 : -1;
  }

  return compareIds(left.id, right.id);
}

export function sortHabitLogs(logs: HabitLog[]): HabitLog[] {
  return [...logs].sort(compareByDateDescThenId);
}

export function sortWorkouts(workouts: WorkoutSession[]): WorkoutSession[] {
  return [...workouts].sort(compareByDateDescThenId);
}
