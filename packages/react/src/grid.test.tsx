import { Temporal } from '@js-temporal/polyfill';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPortal } from 'react-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  buildMonthView,
  CalendarProvider,
  useCalendarGrid,
  useCalendarView,
  useCreateCalendar,
} from './index';

function MonthGridHarness({
  initialDate = Temporal.PlainDate.from('2026-07-15'),
  onSelectDate,
}: {
  initialDate?: Temporal.PlainDate;
  onSelectDate?: (date: Temporal.PlainDate) => void;
}) {
  const calendar = useCreateCalendar({
    views: { month: true },
    defaultDate: initialDate,
    timeZone: 'UTC',
    weekStartsOn: 1,
  });
  const month = useCalendarView({ view: 'month', calendar });
  const { focusedDate, getGridProps, getDayCellProps } = useCalendarGrid({
    calendar,
    selectedDate: initialDate,
    onSelectDate,
  });

  return (
    <div>
      <div data-testid="title">{calendar.title('en-US')}</div>
      <div data-testid="focused">{focusedDate.toString()}</div>
      <div {...getGridProps()}>
        {month.weeks.map((week, rowIndex) => (
          <div key={rowIndex} role="row">
            {week.map((day) => (
              <button key={day.id} type="button" {...getDayCellProps(day.date)}>
                {day.date.day}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SwitchableGridHarness({ onChipClick }: { onChipClick?: () => void }) {
  const calendar = useCreateCalendar({
    views: { month: true, week: true },
    defaultDate: Temporal.PlainDate.from('2026-07-15'),
    timeZone: 'UTC',
    weekStartsOn: 1,
  });
  const month = useCalendarView({ view: 'month', calendar });
  const week = useCalendarView({ view: 'week', calendar });
  const { getGridProps, getDayCellProps } = useCalendarGrid({ calendar });
  const rows = calendar.view === 'week' ? [week.days] : month.weeks;

  return (
    <div>
      <button type="button" onClick={() => calendar.next()}>
        Next
      </button>
      <button type="button" onClick={() => calendar.previous()}>
        Previous
      </button>
      <button type="button" onClick={() => calendar.setView('week')}>
        Week
      </button>
      <div {...getGridProps()}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} role="row">
            {row.map((day) => (
              <div key={day.id} {...getDayCellProps(day.date)}>
                {day.date.day}
                {day.date.toString() === '2026-07-15' && (
                  <>
                    <button type="button" onClick={onChipClick}>
                      chip
                    </button>
                    {createPortal(<input aria-label="note" />, document.body)}
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function tabStops() {
  return Array.from(document.querySelectorAll('[role="gridcell"][tabindex="0"]'), (cell) =>
    cell.getAttribute('data-date'),
  );
}

function cellFor(date: string) {
  return document.querySelector(`[data-date="${date}"]`) as HTMLElement;
}

describe('useCalendarGrid', () => {
  it('keeps a visible day tabbable after next and previous', () => {
    render(<SwitchableGridHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(tabStops()).toEqual(['2026-08-15']);

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(tabStops()).toEqual(['2026-07-15']);
  });

  it('keeps a visible day tabbable after a view change', () => {
    render(<SwitchableGridHarness />);
    const grid = screen.getByRole('grid');

    for (let press = 0; press < 13; press += 1) {
      fireEvent.keyDown(grid, { key: 'ArrowRight' });
    }
    expect(tabStops()).toEqual(['2026-07-28']);

    fireEvent.click(screen.getByRole('button', { name: 'Week' }));
    expect(tabStops()).toEqual(['2026-07-15']);
  });

  it('keeps focus on an overflow day and pages from it', () => {
    render(<SwitchableGridHarness />);

    fireEvent.click(cellFor('2026-08-01'));
    expect(tabStops()).toEqual(['2026-08-01']);

    fireEvent.keyDown(cellFor('2026-08-01'), { key: 'PageDown' });
    expect(tabStops()).toEqual(['2026-09-01']);
    expect(document.activeElement).toBe(cellFor('2026-09-01'));
  });

  it('leaves Enter to a button inside a day cell', async () => {
    const user = userEvent.setup();
    const onChipClick = vi.fn();
    render(<SwitchableGridHarness onChipClick={onChipClick} />);

    act(() => screen.getByRole('button', { name: 'chip' }).focus());
    await user.keyboard('{Enter}');
    expect(onChipClick).toHaveBeenCalledTimes(1);
  });

  it('leaves typing to an input portaled out of a day cell', async () => {
    const user = userEvent.setup();
    render(<SwitchableGridHarness />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'note' });

    await user.type(input, 'a b');
    expect(input.value).toBe('a b');
  });

  it('sets WAI-ARIA grid attributes and roving tabIndex', () => {
    render(<MonthGridHarness />);
    const grid = screen.getByRole('grid', { name: 'July 2026' });
    expect(grid).toBeTruthy();

    const activeCell = grid.querySelector('[data-date="2026-07-15"]') as HTMLElement;
    const otherCell = grid.querySelector('[data-date="2026-07-16"]') as HTMLElement;
    expect(activeCell.getAttribute('role')).toBe('gridcell');
    expect(activeCell.getAttribute('tabindex')).toBe('0');
    expect(activeCell.getAttribute('aria-selected')).toBe('true');
    expect(otherCell.getAttribute('tabindex')).toBe('-1');
    expect(otherCell.getAttribute('aria-selected')).toBe('false');
  });

  it('navigates days, weeks, row boundaries, and months with keyboard', () => {
    const onSelectDate = vi.fn();
    render(<MonthGridHarness onSelectDate={onSelectDate} />);
    const grid = screen.getByRole('grid');

    fireEvent.keyDown(grid, { key: 'ArrowRight' });
    expect(screen.getByTestId('focused').textContent).toBe('2026-07-16');

    fireEvent.keyDown(grid, { key: 'ArrowDown' });
    expect(screen.getByTestId('focused').textContent).toBe('2026-07-23');

    fireEvent.keyDown(grid, { key: 'Home' });
    expect(screen.getByTestId('focused').textContent).toBe('2026-07-20');

    fireEvent.keyDown(grid, { key: 'End' });
    expect(screen.getByTestId('focused').textContent).toBe('2026-07-26');

    fireEvent.keyDown(grid, { key: 'PageDown' });
    expect(screen.getByTestId('focused').textContent).toBe('2026-08-26');
    expect(screen.getByTestId('title').textContent).toBe('August 2026');

    fireEvent.keyDown(grid, { key: 'PageUp', shiftKey: true });
    expect(screen.getByTestId('focused').textContent).toBe('2025-08-26');
    expect(screen.getByTestId('title').textContent).toBe('August 2025');

    fireEvent.keyDown(grid, { key: 'Enter' });
    expect(onSelectDate).toHaveBeenCalledWith(Temporal.PlainDate.from('2025-08-26'));
  });

  it('works with CalendarProvider without passing calendar explicitly', () => {
    function InnerGrid() {
      const { getGridProps } = useCalendarGrid();
      return <div {...getGridProps()} />;
    }

    function ProviderHarness() {
      const calendar = useCreateCalendar({
        views: { month: true },
        defaultDate: Temporal.PlainDate.from('2026-07-15'),
        timeZone: 'UTC',
      });
      return (
        <CalendarProvider calendar={calendar}>
          <InnerGrid />
        </CalendarProvider>
      );
    }

    render(<ProviderHarness />);
    expect(screen.getByRole('grid')).toBeTruthy();
  });

  it('allows item-bearing useCreateCalendar result to be passed directly to buildMonthView', () => {
    function InteropHarness() {
      const calendar = useCreateCalendar({
        views: { month: true },
        defaultDate: Temporal.PlainDate.from('2026-07-15'),
        timeZone: 'UTC',
        items: [{ id: '1', date: Temporal.PlainDate.from('2026-07-15') }],
        getDate: (item) => item.date,
      });
      const month = buildMonthView({ calendar });
      return <div data-testid="weeks">{month.weeks.length}</div>;
    }

    render(<InteropHarness />);
    expect(Number(screen.getByTestId('weeks').textContent)).toBeGreaterThanOrEqual(4);
  });
});
