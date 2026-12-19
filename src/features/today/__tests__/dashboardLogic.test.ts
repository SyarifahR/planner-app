import type { Appointment } from '@/features/appointments/types';
import type { Task } from '@/features/tasks/types';

import { compactRM, countToday, upNext, whenLabel } from '../dashboardLogic';

const NOW = new Date(2026, 11, 19, 14, 0);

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
    startTime: '09:00',
    endTime: '10:00',
    location: '',
    notes: '',
    reminder: 'none',
    createdAt: seq,
    updatedAt: seq,
    ...overrides,
  };
}

describe('upNext', () => {
  it('lists what is left today in time order, then later days', () => {
    const items = upNext(
      [
        task({ title: 'Untimed today' }),
        task({ title: 'Review', time: '16:00' }),
        task({ title: 'Morning task', time: '08:00' }),
        task({ title: 'Done', time: '15:00', completed: true }),
        task({ title: 'Old', date: '2026-12-18' }),
        task({ title: 'Next week', date: '2026-12-26', time: '09:00' }),
      ],
      [
        appointment({ title: 'Over', startTime: '09:00', endTime: '10:00' }),
        appointment({ title: 'Ongoing', startTime: '13:30', endTime: '14:30' }),
        appointment({ title: 'Dinner', startTime: '20:00', endTime: '22:00' }),
        appointment({ title: 'Dentist', date: '2026-12-20', startTime: '10:30' }),
      ],
      NOW,
    );
    const titles = items.map((item) =>
      item.kind === 'task' ? item.task.title : item.appointment.title,
    );
    expect(titles).toEqual([
      'Morning task',
      'Ongoing',
      'Review',
      'Dinner',
      'Untimed today',
      'Dentist',
      'Next week',
    ]);
    expect(countToday(items, '2026-12-19')).toBe(5);
  });
});

describe('whenLabel', () => {
  it('describes today, now, tomorrow and later days', () => {
    const [ongoing] = upNext([], [appointment({ startTime: '13:30', endTime: '14:30' })], NOW);
    expect(whenLabel(ongoing, NOW)).toEqual({
      primary: 'Now',
      secondary: '1:30 pm',
      now: true,
      late: false,
    });

    const [missed] = upNext([task({ time: '09:00' })], [], NOW);
    expect(whenLabel(missed, NOW)).toMatchObject({
      primary: '9:00 am',
      secondary: 'Late',
      late: true,
    });

    const [later] = upNext([task({ time: '16:00' })], [], NOW);
    expect(whenLabel(later, NOW).primary).toBe('4:00 pm');

    const [anytime] = upNext([task({})], [], NOW);
    expect(whenLabel(anytime, NOW).primary).toBe('Any time');

    const [tomorrow] = upNext([], [appointment({ date: '2026-12-20', startTime: '10:30' })], NOW);
    expect(whenLabel(tomorrow, NOW)).toEqual({
      primary: 'Tomorrow',
      secondary: '10:30 am',
      now: false,
      late: false,
    });

    const [later2] = upNext([task({ date: '2026-12-26' })], [], NOW);
    expect(whenLabel(later2, NOW)).toEqual({
      primary: 'Sat 26 Dec',
      secondary: null,
      now: false,
      late: false,
    });
  });
});

describe('compactRM', () => {
  it('keeps small amounts exact and shortens large ones', () => {
    expect(compactRM(0)).toBe('RM 0.00');
    expect(compactRM(4250)).toBe('RM 42.50');
    expect(compactRM(12_345)).toBe('RM 123');
    expect(compactRM(100_000)).toBe('RM 1k');
    expect(compactRM(254_000)).toBe('RM 2.5k');
  });
});
