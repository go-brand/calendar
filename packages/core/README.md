# @gobrand/calendar-core

**The headless Temporal calendar engine for TypeScript (~4 KB minified and gzipped, plus the Temporal polyfill, `sideEffects: false`).**

Framework-agnostic month, week, and day projections, overlapping event layout, multi-day spanning bars, and DnD-ready time math — built exclusively on the Temporal API.

```bash
pnpm add @gobrand/calendar-core @js-temporal/polyfill
```

> Using native `globalThis.Temporal`? Import from `@gobrand/calendar-core/native` to ship zero polyfill code.

## Quick start

```ts
import { Temporal } from '@js-temporal/polyfill';
import { buildMonthView, createCalendar } from '@gobrand/calendar-core';

type Event = { id: string; title: string; date: Temporal.PlainDate };

const events: Event[] = [
  { id: 'launch', title: 'Launch', date: Temporal.Now.plainDateISO() },
];

const calendar = createCalendar({ views: { month: true } });

const month = buildMonthView({
  calendar,
  items: events,
  getDate: (event) => event.date,
});
```

## What's included

- **Controller & projections** — `createCalendar`, `buildMonthView`, `buildWeekView`, `buildDayView`, `getWeekdays`.
- **Overlap & multi-day layout** — `layoutTimedEvents` (DST-safe `top`, `height`, `column`, `columns`) and `layoutMultiDayEvents` (`startCol`, `span`, `row`, `continuesBefore`, `continuesAfter`).
- **DnD & pointer math** — `getTimePosition`, `snapTimeFromPosition`, `moveEvent`, `resizeEvent` for clean integration with `dnd-kit`, Pragmatic DnD, or native pointer events.
- **Native Temporal export** — `@gobrand/calendar-core/native` uses `globalThis.Temporal` with zero polyfill imports.

[Read the documentation](https://calendar.gobrand.app/docs/core) · [Agent docs (`llms.txt`)](https://calendar.gobrand.app/llms.txt)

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
