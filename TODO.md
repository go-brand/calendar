# Calendar TODO

### Agenda (list) grouping
**Priority: LOW**
- An agenda view still filters and groups events by date by hand (`Temporal.PlainDate.compare()`).
- Month, week, and day projections already group items by `getDate`; only a flat list across `visibleRange` is missing.
- Found in: PostAgendaView.tsx:25-40
