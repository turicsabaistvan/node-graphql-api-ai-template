import { store } from '../data/store.js';
import type { Habit, HabitLog } from '../data/types.js';
import { badUserInput, notFound } from '../errors.js';
import {
  assertIsoDate,
  assertNonEmptyString,
  assertNonNegativeNumber,
  assertPositiveInteger,
  normalizeOptionalString,
} from '../validation.js';
import { sortHabitLogs } from './sorting.js';
import type { CreateHabitInput, HabitLogFilter, LogHabitProgressInput } from './types.js';

export function listHabits(activeOnly?: boolean | null): Habit[] {
  return store.listHabits(activeOnly === true);
}

export function createHabit(input: CreateHabitInput): Habit {
  const title = assertNonEmptyString(input.title, 'title');
  const targetPerDay = assertPositiveInteger(input.targetPerDay, 'targetPerDay');
  const unit = assertNonEmptyString(input.unit, 'unit');

  if (
    input.isActive !== undefined &&
    input.isActive !== null &&
    typeof input.isActive !== 'boolean'
  ) {
    throw badUserInput('isActive must be a boolean.');
  }

  return store.addHabit({
    title,
    targetPerDay,
    unit,
    isActive: input.isActive ?? true,
  });
}

export function listHabitLogs(filter: HabitLogFilter = {}): HabitLog[] {
  const from = filter.from == null ? null : assertIsoDate(filter.from, 'from');
  const to = filter.to == null ? null : assertIsoDate(filter.to, 'to');

  if (from !== null && to !== null && from > to) {
    throw badUserInput('from must be on or before to.');
  }

  const habitId = filter.habitId == null ? null : String(filter.habitId);

  if (habitId !== null && store.getHabit(habitId) === undefined) {
    throw notFound(`Habit '${habitId}' was not found.`);
  }

  const logs = store.listHabitLogs().filter((log) => {
    if (from !== null && log.date < from) {
      return false;
    }

    if (to !== null && log.date > to) {
      return false;
    }

    if (habitId !== null && log.habitId !== habitId) {
      return false;
    }

    return true;
  });

  return sortHabitLogs(logs);
}

export function logHabitProgress(input: LogHabitProgressInput): HabitLog {
  const habitId = String(input.habitId);

  if (store.getHabit(habitId) === undefined) {
    throw notFound(`Habit '${habitId}' was not found.`);
  }

  const date = assertIsoDate(input.date, 'date');
  const amount = assertNonNegativeNumber(input.amount, 'amount');
  const note = normalizeOptionalString(input.note, 'note');

  return store.addHabitLog({
    habitId,
    date,
    amount,
    note,
  });
}
