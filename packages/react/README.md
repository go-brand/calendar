# @gobrand/react-calendar

**The headless Temporal calendar for React (~6 KB minified and gzipped with its core, plus the Temporal polyfill, `sideEffects: false`).**

Build timezone-safe month, week, and day calendars with your own markup, styles, and drag-and-drop library. Full TypeScript inference, WAI-ARIA keyboard navigation, overlap layout math, and an optional zero-polyfill `/native` export.

```bash
pnpm add @gobrand/react-calendar @js-temporal/polyfill
```

> Using native `globalThis.Temporal`? Import from `@gobrand/react-calendar/native` to ship zero polyfill code.

## Quick start

```tsx
import { Temporal } from '@js-temporal/polyfill';
import { useCalendarGrid, useCreateCalendar } from '@gobrand/react-calendar';

type Event = { id: string; title: string; date: Temporal.PlainDate };

function Calendar({ events }: { events: Event[] }) {
  const calendar = useCreateCalendar({
    views: { month: true },
    items: events,
    getDate: (event) => event.date,
  });
  const { getGridProps, getDayCellProps } = useCalendarGrid({ calendar });

  return (
    <section>
      <header>
        <button onClick={calendar.previous}>Prev</button>
        <button onClick={calendar.today}>Today</button>
        <button onClick={calendar.next}>Next</button>
        <h2>{calendar.title()}</h2>
      </header>

      <div {...getGridProps()}>
        {calendar.activeView.weeks.map((week, i) => (
          <div key={i} role="row">
            {week.map((day) => (
              <button key={day.id} {...getDayCellProps(day.date)}>
                {day.date.day} ({day.items.length})
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
```

## What's included

- **Hooks & composition** — `useCreateCalendar`, `CalendarProvider`, `useCalendar`, `useCalendarView` (works cleanly with React Suspense).
- **Accessible keyboard grid** — `useCalendarGrid` provides `role="grid"` / `gridcell`, roving `tabIndex`, and arrow/`Home`/`End`/`PageUp`/`PageDown` navigation.
- **Headless layout & DnD helpers** — Re-exports `layoutTimedEvents`, `layoutMultiDayEvents`, `getTimePosition`, `snapTimeFromPosition`, `moveEvent`, and `resizeEvent` from `@gobrand/calendar-core`.
- **Native Temporal export** — `@gobrand/react-calendar/native` uses `globalThis.Temporal` with zero polyfill imports.

React 18 and 19 supported. [Read the documentation](https://calendar.gobrand.app/docs) · [Agent docs (`llms.txt`)](https://calendar.gobrand.app/llms.txt)

## Sponsors

Postfast Calendar is free and MIT licensed, kept that way by these products:

<table>
  <tr>
    <td align="center" width="33%">
      <a href="https://post.fast?ref=calendar"><img src="https://post.fast/og-image.png" alt="Postfast: modern social media management" width="260"></a><br>
      <a href="https://post.fast?ref=calendar"><b>Postfast</b></a><br>
      <sub>Schedule social media posts from Claude, ChatGPT and Codex.</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://usesupportbox.com?ref=calendar"><img src="https://usesupportbox.com/og.png" alt="Supportbox: one support inbox for all your products" width="260"></a><br>
      <a href="https://usesupportbox.com?ref=calendar"><b>Supportbox</b></a><br>
      <sub>One support inbox for all your products.</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://maccimo.com?ref=calendar"><img src="https://maccimo.com/og/home.png" alt="Maccimo: the best apps for your Mac" width="260"></a><br>
      <a href="https://maccimo.com?ref=calendar"><b>Maccimo</b></a><br>
      <sub>Fast, private, native Mac apps built for Apple Silicon.</sub>
    </td>
  </tr>
</table>

## License

MIT © [Ruben Costa](https://x.com/PonziChad) / [Postfast](https://post.fast?ref=calendar)
