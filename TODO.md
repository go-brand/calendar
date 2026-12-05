# Calendar TODO

## Open

### Agenda (list) grouping
**Priority: LOW**
- An agenda view still filters and groups events by date by hand (`Temporal.PlainDate.compare()`).
- Month, week, and day projections already group items by `getDate`; only a flat list across `visibleRange` is missing.
- Found in: PostAgendaView.tsx:25-40

## Resolved in v1

- Grouping events by date for month, week, and day: projections place each item on its `getDate` day (`day.items`).
- Sharing view config types: `CalendarViews`, `ViewConfig`, `TimedViewConfig`, `NonEmptyCalendarViews`, and `ConfiguredView` are exported.
- Today detection: every projected day has `isToday`, computed in the calendar timezone.
- Formatting: left to Temporal on purpose (`toLocaleString`); the one-liners are in the Layout and utilities docs.

## Notes
- UTC-to-Timezone conversion is intentionally NOT part of this library (handled in data layer)
- UI components are intentionally NOT provided (zero abstractions philosophy - users build their own UI)
