import type { Appointment } from '@/features/appointments/types';
import type { Habit } from '@/features/habits/types';
import type { Task } from '@/features/tasks/types';
import type { Todo } from '@/features/todos/types';

import {
  appointmentReminder,
  collectReminders,
  dueReminders,
  eventTime,
  fireTime,
  habitReminders,
  relativeLabel,
  remindersToSchedule,
  taskReminder,
  todoReminder,
} from '../reminderLogic';

const MINUTE = 60_000;
const at = (date: string, time: string) => eventTime(date, time);

function task(overrides: Partial<Task>): Task {
  return {
    id: 't1',
    title: 'Send report',
    date: '2026-12-19',
    time: '15:30',
    priority: 'medium',
    category: 'work',
    reminder: '15m',
    notes: '',
    completed: false,
    completedAt: null,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

function appointment(overrides: Partial<Appointment>): Appointment {
  return {
    id: 'a1',
    title: 'Dentist',
    withWhom: 'Dr Lim',
    type: 'medical',
    date: '2026-12-19',
    startTime: '14:00',
    endTime: '15:00',
    location: 'KL Dental',
    notes: '',
    reminder: '30m',
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe('reminder time maths', () => {
  it('subtracts each offset from the event time', () => {
    const event = at('2026-12-19', '15:30');
    expect(new Date(event).getHours()).toBe(15);
    expect(fireTime(event, 'none')).toBeNull();
    expect(fireTime(event, 'atTime')).toBe(event);
    expect(fireTime(event, '5m')).toBe(event - 5 * MINUTE);
    expect(fireTime(event, '15m')).toBe(event - 15 * MINUTE);
    expect(fireTime(event, '30m')).toBe(event - 30 * MINUTE);
    expect(fireTime(event, '1h')).toBe(event - 60 * MINUTE);
    expect(fireTime(event, '1d')).toBe(at('2026-12-18', '15:30'));
  });
});

describe('building reminders', () => {
  it('makes a task reminder only for open tasks with a time and a reminder', () => {
    const reminder = taskReminder(task({}));
    expect(reminder).toMatchObject({
      key: 'task:t1',
      kind: 'task',
      path: '/task/t1',
      fireAt: at('2026-12-19', '15:15'),
      expiresAt: at('2026-12-19', '16:30'),
      body: 'Task due today at 3:30 pm',
    });
    expect(taskReminder(task({ completed: true }))).toBeNull();
    expect(taskReminder(task({ time: null }))).toBeNull();
    expect(taskReminder(task({ reminder: 'none' }))).toBeNull();
  });

  it('says tomorrow when the reminder fires the day before', () => {
    expect(taskReminder(task({ reminder: '1d' }))?.body).toBe('Task due tomorrow at 3:30 pm');
  });

  it('makes an appointment reminder that lasts until the end time', () => {
    const reminder = appointmentReminder(appointment({}));
    expect(reminder).toMatchObject({
      key: 'appointment:a1',
      fireAt: at('2026-12-19', '13:30'),
      expiresAt: at('2026-12-19', '15:00'),
      body: 'Today, 2:00 pm – 3:00 pm · KL Dental',
    });
    expect(appointmentReminder(appointment({ endTime: null }))?.expiresAt).toBe(
      at('2026-12-19', '15:00'),
    );
  });

  it('changes the key when the time changes, so edits reschedule', () => {
    const before = taskReminder(task({}))!;
    const after = taskReminder(task({ time: '16:00' }))!;
    expect(before.key).toBe(after.key);
    expect(before.fireKey).not.toBe(after.fireKey);
  });
});

describe('due and upcoming', () => {
  const reminders = collectReminders(
    [task({}), task({ id: 't2', title: 'Later', time: '20:00', reminder: 'atTime' })],
    [appointment({ endTime: '16:00' })],
  );

  it('sorts by fire time', () => {
    expect(reminders.map((r) => r.itemId)).toEqual(['a1', 't1', 't2']);
  });

  it('is due from the fire time until it expires, unless dismissed', () => {
    const now = at('2026-12-19', '15:20');
    expect(dueReminders(reminders, now, {}).map((r) => r.itemId)).toEqual(['a1', 't1']);
    const dismissed = { [reminders[0].fireKey]: reminders[0].expiresAt };
    expect(dueReminders(reminders, now, dismissed).map((r) => r.itemId)).toEqual(['t1']);
    expect(dueReminders(reminders, at('2026-12-19', '13:00'), {})).toEqual([]);
  });

  it('schedules only reminders still in the future', () => {
    const now = at('2026-12-19', '15:20');
    expect(remindersToSchedule(reminders, now).map((r) => r.itemId)).toEqual(['t2']);
    expect(remindersToSchedule(reminders, at('2026-12-19', '08:00'), 2)).toHaveLength(2);
  });
});

describe('relativeLabel', () => {
  const reminder = taskReminder(task({ reminder: '1d' }))!;
  const meeting = appointmentReminder(appointment({}))!;

  it('describes how far away the event is', () => {
    expect(relativeLabel(meeting, at('2026-12-19', '13:45'))).toBe('Starts in 15 min');
    expect(relativeLabel(meeting, at('2026-12-19', '14:00'))).toBe('Starts now');
    expect(relativeLabel(meeting, at('2026-12-19', '14:10'))).toBe('Started 10 min ago');
    expect(relativeLabel(reminder, at('2026-12-19', '12:30'))).toBe('Due in 3 hours, 3:30 pm');
    expect(relativeLabel(reminder, at('2026-12-18', '15:30'))).toBe('Due tomorrow at 3:30 pm');
  });
});

describe('habit and to-do reminders', () => {
  const habit: Habit = {
    id: 'h1',
    name: 'Morning walk',
    icon: 'directions-run',
    doneDates: ['2026-12-19', '2026-12-21'],
    reminderTime: '07:00',
    createdAt: 1,
    updatedAt: 1,
  };

  it('reminds on each of the next days the habit is not done yet', () => {
    const reminders = habitReminders(habit, '2026-12-19', 4);
    expect(reminders.map((r) => r.key)).toEqual(['habit:h1:2026-12-20', 'habit:h1:2026-12-22']);
    expect(reminders[0].fireAt).toBe(at('2026-12-20', '07:00'));
    expect(reminders[0].path).toBe('/tasks?view=habits');
    expect(reminders[0].expiresAt).toBe(at('2026-12-20', '10:00'));
  });

  it('skips habits without a reminder time', () => {
    expect(habitReminders({ ...habit, reminderTime: null }, '2026-12-19')).toEqual([]);
    expect(habitReminders({ ...habit, reminderTime: undefined }, '2026-12-19')).toEqual([]);
  });

  it('reminds about an open to-do at its time only', () => {
    const todo: Todo = {
      id: 'd1',
      title: 'Return library book',
      done: false,
      createdAt: 1,
      doneAt: null,
      remindAt: { date: '2026-12-20', time: '17:30' },
    };
    const reminder = todoReminder(todo)!;
    expect(reminder.fireAt).toBe(at('2026-12-20', '17:30'));
    expect(reminder.path).toBe('/todos');
    expect(todoReminder({ ...todo, done: true })).toBeNull();
    expect(todoReminder({ ...todo, remindAt: null })).toBeNull();
  });

  it('collects every kind and labels a passed habit time kindly', () => {
    const all = collectReminders([task({})], [], [habit], [], '2026-12-19');
    expect(all.map((r) => r.kind)).toEqual(['task', ...Array(5).fill('habit')]);
    const first = habitReminders(habit, '2026-12-20', 1)[0];
    expect(relativeLabel(first, at('2026-12-20', '07:20'))).toBe(
      'Daily habit, planned for 7:00 am',
    );
  });
});
