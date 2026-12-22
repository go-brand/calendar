<div align="center">

# Postfast Calendar

**The headless Temporal calendar for TypeScript and React.**<br>
Month, week, and day views without `Date` bugs, CSS lock-in, or event schema lock-in. Bring your own markup, styling, and drag-and-drop library.

[![npm version](https://img.shields.io/npm/v/@gobrand/calendar-core.svg)](https://www.npmjs.com/package/@gobrand/calendar-core)
[![CI](https://github.com/go-brand/calendar/actions/workflows/ci.yml/badge.svg)](https://github.com/go-brand/calendar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

👉 **[Documentation](https://calendar.gobrand.app/docs)** · [First calendar](https://calendar.gobrand.app/docs/first-calendar) · [Core API](https://calendar.gobrand.app/docs/core) · [llms.txt](https://calendar.gobrand.app/llms.txt)

<sub>Built and maintained by the team behind <a href="https://post.fast?ref=calendar"><b>Postfast</b></a>.</sub>

</div>

## Why Postfast Calendar

- **Tiny & tree-shakeable** — ~4 KB core plus ~2 KB for React, minified and gzipped, with `sideEffects: false`. The Temporal polyfill adds ~47 KB; the `/native` entrypoints leave it out.
- **Zero `Date` bugs** — Built exclusively on Temporal with explicit timezones, DST-safe math, and half-open visible ranges.
- **Headless, not bare** — Includes overlapping event collision layout, multi-day spanning bars, pointer time-snapping, and WAI-ARIA keyboard grid navigation.
- **Built for humans and coding agents** — Small, typed API surface with [llms.txt](https://calendar.gobrand.app/llms.txt), full runnable TSX examples in [llms-full.txt](https://calendar.gobrand.app/llms-full.txt), and an installable Agent Skill (`npx skills add go-brand/calendar`).

## Install

```bash
# React
pnpm add @gobrand/react-calendar @js-temporal/polyfill

# Core only (framework-agnostic)
pnpm add @gobrand/calendar-core @js-temporal/polyfill
```

| Package | What it is |
|---|---|
| [`@gobrand/react-calendar`](https://www.npmjs.com/package/@gobrand/react-calendar) | React hooks, provider, and accessible keyboard grid |
| [`@gobrand/calendar-core`](https://www.npmjs.com/package/@gobrand/calendar-core) | Framework-agnostic calendar engine, projections, and layout math |

## Quick start

```tsx
import type { Temporal } from '@js-temporal/polyfill'
import { useCreateCalendar } from '@gobrand/react-calendar'

type Event = {
  id: string
  title: string
  date: Temporal.PlainDate
}

function Calendar({ events }: { events: Event[] }) {
  const calendar = useCreateCalendar({
    views: { month: true },
    items: events,
    getDate: event => event.date,
  })

  return calendar.activeView.weeks.map(week => (
    <div key={week[0].id}>
      {week.map(day => (
        <div key={day.id}>
          {day.date.toString()}: {day.items.length} events
        </div>
      ))}
    </div>
  ))
}
```

Using native `globalThis.Temporal`? Import from `@gobrand/react-calendar/native` or `@gobrand/calendar-core/native` — no polyfill required.

## Start here

- [Documentation](https://calendar.gobrand.app/docs)
- [Build your first React calendar](https://calendar.gobrand.app/docs/first-calendar)
- [Core API & layout helpers](https://calendar.gobrand.app/docs/core)
- [Agent docs (`llms.txt`)](https://calendar.gobrand.app/llms.txt)

Need timezone-safe date math too? Pair it with [tiempo](https://github.com/go-brand/tiempo), date-fns-style functions for the Temporal API.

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

## Contributing

Use pnpm 11.28.10 (pinned in `package.json`; it needs Node 22.13+). Before opening a PR:

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm typecheck && pnpm lint && pnpm format:check
pnpm test && pnpm test:docs && pnpm verify:packages
```
