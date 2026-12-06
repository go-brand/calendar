import * as core from '@gobrand/calendar-core';
import { expect, it } from 'vitest';
import * as entry from './index';
import * as native from './native';

const reviewedReactExports = [
  'CalendarProvider',
  'useCalendar',
  'useCalendarGrid',
  'useCalendarView',
  'useCreateCalendar',
];

const changed =
  'Public runtime exports changed. Every export is API that users depend on until the next major version. Fix: if the change is intended, update this list and document the export.';

const expected = [...Object.keys(core), ...reviewedReactExports].sort();

it('exports the core API plus exactly the reviewed React API', () => {
  expect(Object.keys(entry).sort(), changed).toEqual(expected);
});

it('exports the same runtime API from /native', () => {
  expect(Object.keys(native).sort(), changed).toEqual(expected);
});
