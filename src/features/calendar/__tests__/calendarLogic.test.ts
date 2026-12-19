import type { Appointment } from '@/features/appointments/types';
import type { Task } from '@/features/tasks/types';

import {
  agendaForDate,
  buildDayMarkers,
  countInRange,
  formatWeekRange,
  monthGrid,
  pickMonth,
  shiftMonth,
  shiftWeek,
  shiftYear,
  summaryLabel,
  weekAsDays,
  weekDates,
  weekdayLabels,
  yearMonths,
} from '../calendarLogic';

let seq = 0;

function task(overrides: Partial<Task>): Task {
  seq += 1;
  return {
    id: `t${seq}`,
    title: `Task ${seq}`,
    date: '2026-12-19',
    time: null,
    priority: 'medium',
    category: 'work',
    reminder: 'none',
    notes: '',
    completed: false,
    completedAt: null,
    createdAt: seq,
    updatedAt: seq,
    ...overrides,
  };
}

function appointment(overrides: Partial<Appointment>): Appointment {
  seq += 1;
  return {
    id: `a${seq}`,
    title: `Appointment ${seq}`,
    withWhom: '',
    type: 'client',
    date: '2026-12-19',
    startTime: '10:00',
    endTime: null,
    location: '',
    notes: '',
    reminder: 'none',
    createdAt: seq,
    updatedAt: seq,
    ...overrides,
  };
}

describe('month grid', () => {
  it('starts on Monday and covers whole weeks', () => {
    const weeks = monthGrid('2026-12-19');
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0][0]).toEqual({ date: '2026-11-30', day: 30, inMonth: false });
    expect(weeks[0][1]).toEqual({ date: '2026-12-01', day: 1, inMonth: true });
    expect(weeks[4][6]).toEqual({ date: '2027-01-03', day: 3, inMonth: false });
  });

  it('uses six rows when the month needs them', () => {
    expect(monthGrid('2026-08-10')).toHaveLength(6);
  });

  it('labels weekdays from Monday', () => {
    expect(weekdayLabels()).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
  });
});

describe('moving between periods', () => {
  it('keeps the day when it can and clamps at month end', () => {
    expect(shiftMonth('2026-12-19', 1)).toBe('2027-01-19');
    expect(shiftMonth('2026-01-31', 1)).toBe('2026-02-28');
    expect(shiftWeek('2026-12-30', 1)).toBe('2027-01-06');
  });

  it('lists the week from Monday to Sunday', () => {
    expect(weekDates('2026-12-19')).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ]);
  });

  it('formats week ranges across months and years', () => {
    expect(formatWeekRange('2026-12-19')).toBe('14 – 20 Dec 2026');
    expect(formatWeekRange('2026-12-01')).toBe('30 Nov – 6 Dec 2026');
    expect(formatWeekRange('2026-12-30')).toBe('28 Dec 2026 – 3 Jan 2027');
  });
});

describe('day markers', () => {
  it('counts tasks, open tasks and appointments per day', () => {
    const markers = buildDayMarkers(
      [
        task({ date: '2026-12-19' }),
        task({ date: '2026-12-19', completed: true }),
        task({ date: '2026-12-20', completed: true }),
      ],
      [appointment({ date: '2026-12-19' }), appointment({ date: '2026-12-21' })],
    );
    expect(markers.get('2026-12-19')).toEqual({ appointments: 1, tasks: 2, openTasks: 1 });
    expect(markers.get('2026-12-20')).toEqual({ appointments: 0, tasks: 1, openTasks: 0 });
    expect(markers.get('2026-12-21')).toEqual({ appointments: 1, tasks: 0, openTasks: 0 });
    expect(markers.has('2026-12-22')).toBe(false);
  });
});

describe('agendaForDate', () => {
  it('merges appointments and tasks in time order, with untimed tasks last', () => {
    const items = agendaForDate(
      [
        task({ title: 'any-low', priority: 'low' }),
        task({ title: 'task-14', time: '14:00' }),
        task({ title: 'any-high', priority: 'high' }),
        task({ title: 'task-9', time: '09:00' }),
        task({ title: 'other-day', date: '2026-12-20', time: '08:00' }),
      ],
      [
        appointment({ title: 'appt-14', startTime: '14:00' }),
        appointment({ title: 'appt-11', startTime: '11:00' }),
      ],
      '2026-12-19',
    );
    const titles = items.map((item) =>
      item.kind === 'task' ? item.task.title : item.appointment.title,
    );
    expect(titles).toEqual(['task-9', 'appt-11', 'appt-14', 'task-14', 'any-high', 'any-low']);
  });
});

describe('summaries', () => {
  it('counts items in a range', () => {
    const counts = countInRange(
      [task({ date: '2026-12-19' }), task({ date: '2027-01-02' })],
      [appointment({ date: '2026-12-31' })],
      (date) => date.startsWith('2026-12'),
    );
    expect(counts).toEqual({ tasks: 1, appointments: 1 });
  });

  it('writes a short summary', () => {
    expect(summaryLabel({ tasks: 0, appointments: 0 })).toBe('Nothing planned');
    expect(summaryLabel({ tasks: 1, appointments: 0 })).toBe('1 task');
    expect(summaryLabel({ tasks: 3, appointments: 2 })).toBe('2 appointments · 3 tasks');
  });
});

describe('year view helpers', () => {
  it('lists the first day of every month in the year', () => {
    const months = yearMonths('2026-12-19');
    expect(months).toHaveLength(12);
    expect(months[0]).toBe('2026-01-01');
    expect(months[11]).toBe('2026-12-01');
  });

  it('moves by whole years and keeps the day', () => {
    expect(shiftYear('2026-12-19', 1)).toBe('2027-12-19');
    expect(shiftYear('2028-02-29', 1)).toBe('2029-02-28');
  });

  it('keeps the selected day when picking its own month', () => {
    expect(pickMonth('2026-12-19', '2026-12-01')).toBe('2026-12-19');
    expect(pickMonth('2026-12-19', '2026-03-01')).toBe('2026-03-01');
  });

  it('builds the week as calendar days', () => {
    const days = weekAsDays('2026-12-19');
    expect(days.map((day) => day.day)).toEqual([14, 15, 16, 17, 18, 19, 20]);
    expect(days.every((day) => day.inMonth)).toBe(true);
  });
});
