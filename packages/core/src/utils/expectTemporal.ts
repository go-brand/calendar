import { Temporal } from '../temporal';
import type { Weekday } from '../types';

type TemporalType = 'PlainDate' | 'PlainTime' | 'ZonedDateTime' | 'Duration';

function toStringTag(value: unknown): string {
  return Object.prototype.toString.call(value).slice(8, -1);
}

export function expectTemporal(value: unknown, type: TemporalType, name: string) {
  const actual = toStringTag(value);
  if (actual !== `Temporal.${type}`) {
    throw new TypeError(`${name} must be a Temporal.${type}, got ${actual}`);
  }
}

export function expectTimeZone(value: string) {
  try {
    Temporal.Now.zonedDateTimeISO(value);
  } catch {
    throw new RangeError(
      `timeZone must be an IANA time zone such as "Europe/Madrid" or "UTC", got "${String(value)}"`,
    );
  }
}

export function expectWeekday(value: unknown): asserts value is Weekday {
  if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 7) {
    throw new RangeError(
      `weekStartsOn must be 1 (Monday) through 7 (Sunday), got ${String(value)}`,
    );
  }
}
