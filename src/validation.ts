import { badUserInput } from './errors.js';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Validates a strict `YYYY-MM-DD` calendar date. */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearPart, monthPart, dayPart] = value.split('-');
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function assertIsoDate(value: unknown, field: string): string {
  if (typeof value !== 'string' || !isIsoDate(value)) {
    throw badUserInput(`${field} must be a valid date in YYYY-MM-DD format.`);
  }

  return value;
}

export function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw badUserInput(`${field} must be a non-empty string.`);
  }

  return value.trim();
}

export function assertPositiveInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw badUserInput(`${field} must be a positive integer.`);
  }

  return value;
}

export function assertNonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw badUserInput(`${field} must be a non-negative integer.`);
  }

  return value;
}

export function assertNonNegativeNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw badUserInput(`${field} must be a non-negative number.`);
  }

  return value;
}

export function normalizeOptionalString(value: unknown, field: string): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== 'string') {
    throw badUserInput(`${field} must be a string.`);
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
