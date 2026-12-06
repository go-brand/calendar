import { expect, it } from 'vitest';
import * as entry from './index';
import * as native from './native';

const reviewedExports = [
  'buildDayView',
  'buildMonthView',
  'buildWeekView',
  'createCalendar',
  'getTimePosition',
  'getWeekdays',
  'layoutMultiDayEvents',
  'layoutTimedEvents',
  'moveEvent',
  'resizeEvent',
  'snapTimeFromPosition',
];

const changed =
  'Public runtime exports changed. Every export is API that users depend on until the next major version. Fix: if the change is intended, update this list and document the export.';

it('exports exactly the reviewed runtime API', () => {
  expect(Object.keys(entry).sort(), changed).toEqual(reviewedExports);
});

it('exports the same runtime API from /native', () => {
  expect(Object.keys(native).sort(), changed).toEqual(reviewedExports);
});
