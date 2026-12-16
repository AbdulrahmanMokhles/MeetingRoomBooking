/** Date/time helpers that deliberately avoid UTC conversion. */

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

/** Formats a `Date` as `YYYY-MM-DD` using the local calendar day. */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Validates a `YYYY-MM-DD` value and ensures it is a real calendar day. */
export function isValidDateInput(value: string | null | undefined): value is string {
  if (!value || !DATE_INPUT_PATTERN.test(value)) {
    return false;
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/** Formats `YYYY-MM-DD` as a readable label such as `Monday, 14 December 2026`. */
export function formatDateLabel(value: string): string {
  if (!isValidDateInput(value)) {
    return value;
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));

  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(year, month - 1, day));
}

/** Extracts `HH:mm` from an ISO local date-time string. */
export function formatTime(value: string): string {
  const dateTimeMatch = /T(\d{2}:\d{2})/.exec(value);
  if (dateTimeMatch) {
    return dateTimeMatch[1];
  }

  const timeMatch = TIME_PATTERN.exec(value);
  return timeMatch ? timeMatch[0] : value;
}

/** Converts `HH:mm` to minutes since midnight, or `null` when invalid. */
export function minutesFromTime(value: string): number | null {
  const match = TIME_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

/** Converts minutes since midnight to `HH:mm`. */
export function toTimeValue(minutes: number): string {
  const clamped = Math.max(0, Math.min(Math.round(minutes), 23 * 60 + 59));
  return `${pad(Math.floor(clamped / 60))}:${pad(clamped % 60)}`;
}

/** Returns a human-readable duration such as `1 h 30 min`. */
export function durationLabel(start: string, end: string): string {
  const startMinutes = minutesFromTime(formatTime(start));
  const endMinutes = minutesFromTime(formatTime(end));

  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes) {
    return '';
  }

  const total = endMinutes - startMinutes;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}
