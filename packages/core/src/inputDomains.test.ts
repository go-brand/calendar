import { Temporal } from '@js-temporal/polyfill';
import { describe, expect, it } from 'vitest';
import {
  buildDayView,
  buildMonthView,
  buildWeekView,
  createCalendar,
  getTimePosition,
  getWeekdays,
  layoutMultiDayEvents,
  layoutTimedEvents,
  snapTimeFromPosition,
} from './index';

const july10 = Temporal.PlainDate.from('2026-07-10');
const standup = Temporal.ZonedDateTime.from('2026-07-10T09:00[Europe/Madrid]');
const views = { month: true, week: true, day: true } as const;
const timeZone = 'Europe/Madrid';

// Values people reach for instead of a PlainDate.
const notDates = [
  ['Temporal.ZonedDateTime', standup],
  ['Temporal.PlainDateTime', standup.toPlainDateTime()],
  ['Temporal.Instant', standup.toInstant()],
  ['String', '2026-07-10'],
  ['Date', new Date('2026-07-10T09:00:00Z')],
] as const;

describe('calendar date inputs', () => {
  it('rejects a ZonedDateTime date instead of storing it', () => {
    // @ts-expect-error The calendar date is a PlainDate.
    expect(() => createCalendar({ views, timeZone, date: standup })).toThrow(
      'date must be a Temporal.PlainDate, got Temporal.ZonedDateTime',
    );
  });

  it('rejects every non-PlainDate date with a TypeError', () => {
    for (const [type, value] of notDates) {
      expect(() => createCalendar({ views, timeZone, date: value as never })).toThrow(TypeError);
      expect(() => createCalendar({ views, timeZone, date: value as never })).toThrow(
        `got ${type}`,
      );
    }
  });

  it('rejects a string in setDate and keeps the current date', () => {
    const calendar = createCalendar({ views, timeZone, date: july10 });
    // @ts-expect-error setDate takes a PlainDate.
    expect(() => calendar.setDate('2026-08-01')).toThrow(
      'setDate argument must be a Temporal.PlainDate, got String',
    );
    expect(calendar.date.toString()).toBe('2026-07-10');
  });
});

describe('item accessors', () => {
  const calendar = createCalendar({ views, timeZone, date: july10 });
  const events = [{ title: 'Standup', start: standup }];

  it('rejects getDate returning the event start instead of dropping the event', () => {
    expect(() =>
      // @ts-expect-error getDate must return a PlainDate; use start.toPlainDate().
      buildMonthView({
        calendar,
        items: events,
        getDate: (event) => event.start,
      }),
    ).toThrow('getDate result must be a Temporal.PlainDate, got Temporal.ZonedDateTime');
  });

  it('rejects every non-PlainDate getDate result', () => {
    for (const [type, value] of notDates) {
      const build = () =>
        buildWeekView({ calendar, items: [value], getDate: (item) => item as never });
      expect(build).toThrow(TypeError);
      expect(build).toThrow(`got ${type}`);
    }
  });

  it('rejects a getStart result that is not a ZonedDateTime', () => {
    for (const [type, value] of [
      ['Temporal.PlainTime', standup.toPlainTime()],
      ['Temporal.Instant', standup.toInstant()],
      ['String', '09:00'],
    ] as const) {
      const build = () =>
        buildDayView({
          calendar,
          items: events,
          getDate: (event) => event.start.toPlainDate(),
          getStart: () => value as never,
        });
      expect(build).toThrow(`getStart result must be a Temporal.ZonedDateTime, got ${type}`);
    }
  });

  it('places the event when both accessors return the right types', () => {
    const day = buildDayView({
      calendar,
      items: events,
      getDate: (event) => event.start.toPlainDate(),
      getStart: (event) => event.start,
    });
    expect(day.items).toEqual(events);
    expect(day.timeSlots.find((slot) => slot.hour === 9)?.items).toEqual(events);
  });
});

describe('timed view config', () => {
  it('rejects string times and durations', () => {
    // @ts-expect-error dayStart is a PlainTime.
    expect(() => createCalendar({ views: { week: { dayStart: '08:00' } } })).toThrow(
      'week dayStart must be a Temporal.PlainTime, got String',
    );
    // @ts-expect-error dayEnd is a PlainTime.
    expect(() => createCalendar({ views: { day: { dayEnd: '18:00' } } })).toThrow(
      'day dayEnd must be a Temporal.PlainTime, got String',
    );
    // @ts-expect-error slotDuration is a Duration.
    expect(() => createCalendar({ views: { week: { slotDuration: 'PT30M' } } })).toThrow(
      'week slotDuration must be a Temporal.Duration, got String',
    );
  });

  it('rejects slots longer than a day, which would wrap into shorter ones', () => {
    for (const duration of ['PT25H', 'P1DT1H', 'P1W', 'P1M']) {
      const slotDuration = Temporal.Duration.from(duration);
      expect(() => createCalendar({ views: { day: { slotDuration } } })).toThrow(
        `day slotDuration must be 24 hours or less, got ${duration}`,
      );
    }
  });

  it('rejects slots shorter than a second, which would freeze the page, and keeps short ones', () => {
    for (const duration of ['PT0.000000001S', 'PT0.999S']) {
      const slotDuration = Temporal.Duration.from(duration);
      expect(() => createCalendar({ views: { week: { slotDuration } } })).toThrow(
        `week slotDuration must be 1 second or more, got ${duration}`,
      );
    }
    const slotDuration = Temporal.Duration.from('PT30S');
    const calendar = createCalendar({ views: { day: { slotDuration } }, timeZone, date: july10 });
    expect(buildDayView({ calendar }).timeSlots).toHaveLength(2880);
  });

  it('accepts one slot for the whole day', () => {
    for (const duration of ['PT24H', 'P1D']) {
      const slotDuration = Temporal.Duration.from(duration);
      const calendar = createCalendar({ views: { day: { slotDuration } }, timeZone, date: july10 });
      expect(buildDayView({ calendar }).timeSlots).toHaveLength(1);
    }
  });
});

describe('timeZone', () => {
  it('rejects an unknown time zone at creation, not at the first visibleRange read', () => {
    for (const unknown of ['Europe/Madird', '']) {
      expect(() => createCalendar({ views, date: july10, timeZone: unknown })).toThrow(
        `timeZone must be an IANA time zone such as "Europe/Madrid" or "UTC", got "${unknown}"`,
      );
    }
  });
});

describe('layout inputs', () => {
  const end = standup.add({ hours: 1 });
  const timed = { date: july10, getStart: () => standup, getEnd: () => end };
  const week = { start: july10, end: july10.add({ days: 6 }) };

  it('rejects multi-day accessors returning event times instead of miscounting the span', () => {
    const plain = { ...week, getStart: () => july10, getEnd: () => july10 };
    expect(() => layoutMultiDayEvents([1], { ...plain, getStart: () => standup as never })).toThrow(
      'getStart result must be a Temporal.PlainDate, got Temporal.ZonedDateTime',
    );
    expect(() => layoutMultiDayEvents([1], { ...plain, getEnd: () => standup as never })).toThrow(
      'getEnd result must be a Temporal.PlainDate, got Temporal.ZonedDateTime',
    );
    expect(() => layoutMultiDayEvents([1], { ...plain, start: standup as never })).toThrow(
      'start must be a Temporal.PlainDate, got Temporal.ZonedDateTime',
    );
    expect(() => layoutMultiDayEvents([1], { ...plain, end: '2026-07-16' as never })).toThrow(
      'end must be a Temporal.PlainDate, got String',
    );
  });

  it('names the wrong timed layout input', () => {
    const plainDateTime = standup.toPlainDateTime() as never;
    expect(() => layoutTimedEvents([1], { ...timed, getStart: () => plainDateTime })).toThrow(
      'getStart result must be a Temporal.ZonedDateTime, got Temporal.PlainDateTime',
    );
    expect(() =>
      layoutTimedEvents([1, 2], {
        ...timed,
        getStart: (item) => (item === 1 ? standup : plainDateTime),
      }),
    ).toThrow('getStart result must be a Temporal.ZonedDateTime, got Temporal.PlainDateTime');
    expect(() => layoutTimedEvents([1], { ...timed, getEnd: () => plainDateTime })).toThrow(
      'getEnd result must be a Temporal.ZonedDateTime, got Temporal.PlainDateTime',
    );
    expect(() => layoutTimedEvents([1], { ...timed, date: standup as never })).toThrow(
      'date must be a Temporal.PlainDate, got Temporal.ZonedDateTime',
    );
    expect(() => layoutTimedEvents([1], { ...timed, dayStart: '08:00' as never })).toThrow(
      'dayStart must be a Temporal.PlainTime, got String',
    );
  });

  it('rejects an unknown time zone even when every event is far from the date', () => {
    const date = july10.add({ years: 1 });
    expect(() => layoutTimedEvents([1], { ...timed, date, timeZone: 'Europe/Madird' })).toThrow(
      'timeZone must be an IANA time zone such as "Europe/Madrid" or "UTC", got "Europe/Madird"',
    );
  });

  it('names the wrong time position input', () => {
    expect(() => getTimePosition(standup.toInstant() as never)).toThrow(
      'time must be a Temporal.PlainTime, got Temporal.Instant',
    );
    expect(() => getTimePosition(standup, { dayEnd: '18:00' as never })).toThrow(
      'dayEnd must be a Temporal.PlainTime, got String',
    );
    expect(() => snapTimeFromPosition(0.5, { slotDuration: 'PT30M' as never })).toThrow(
      'slotDuration must be a Temporal.Duration, got String',
    );
  });

  it('rejects the NaN ratio of an element with no height', () => {
    expect(() => snapTimeFromPosition(0 / 0)).toThrow('ratio must be a number, got NaN');
  });
});

describe('weekStartsOn', () => {
  it('rejects 0 for Sunday, which is the Date convention, not Temporal', () => {
    // @ts-expect-error Temporal weekdays run 1 (Monday) through 7 (Sunday).
    expect(() => createCalendar({ views, timeZone, weekStartsOn: 0 })).toThrow(
      'weekStartsOn must be 1 (Monday) through 7 (Sunday), got 0',
    );
    // @ts-expect-error Temporal weekdays run 1 (Monday) through 7 (Sunday).
    expect(() => getWeekdays(0)).toThrow(RangeError);
  });

  it('rejects values past Sunday', () => {
    // @ts-expect-error Temporal weekdays run 1 (Monday) through 7 (Sunday).
    expect(() => getWeekdays(8)).toThrow('got 8');
  });
});

describe.runIf('Temporal' in globalThis)('native Temporal values', () => {
  it('accepts a native PlainDate, since the check reads the Temporal type tag', () => {
    const native = (globalThis as unknown as { Temporal: typeof Temporal }).Temporal;
    const calendar = createCalendar({ views, timeZone, date: native.PlainDate.from('2026-07-10') });
    calendar.setDate(native.PlainDate.from('2026-07-11'));
    expect(calendar.date.toString()).toBe('2026-07-11');
  });
});
