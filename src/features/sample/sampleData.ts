import type { Appointment, AppointmentType } from '@/features/appointments/types';
import type {
  MoneyCategory,
  MoneyKind,
  MoneyRecord,
  PaymentMethod,
} from '@/features/finance/types';
import type { Habit } from '@/features/habits/types';
import type { ReminderOffset } from '@/features/reminders/types';
import type { Task, TaskCategory, TaskPriority } from '@/features/tasks/types';
import type { Todo } from '@/features/todos/types';
import { addDaysToKey, DateKey, TimeKey, todayKey } from '@/lib/dates';

export const SAMPLE_PREFIX = 'sample-';

export type SampleData = {
  tasks: Task[];
  todos: Todo[];
  appointments: Appointment[];
  habits: Habit[];
  records: MoneyRecord[];
};

export function isSampleId(id: string): boolean {
  return id.startsWith(SAMPLE_PREFIX);
}

type TaskSeed = [
  string,
  number,
  TimeKey | null,
  TaskPriority,
  TaskCategory,
  ReminderOffset,
  boolean,
  string,
];
type AppointmentSeed = [
  string,
  string,
  AppointmentType,
  number,
  TimeKey,
  TimeKey | null,
  string,
  ReminderOffset,
  string,
];
type RecordSeed = [MoneyKind, number, MoneyCategory, number, string, PaymentMethod, string];

const TASKS: TaskSeed[] = [
  [
    'Send project proposal to Aina',
    0,
    '10:00',
    'high',
    'work',
    '30m',
    false,
    'Attach the timeline and cost sheet.',
  ],
  ['Review pull requests', 0, '14:30', 'medium', 'work', '15m', false, ''],
  ['Pay electricity bill', 0, null, 'high', 'personal', 'none', false, 'TNB account ends 4821.'],
  ['Book car service', 0, '09:00', 'low', 'personal', 'none', true, ''],
  [
    'Update portfolio case study',
    -2,
    '20:00',
    'medium',
    'work',
    'none',
    false,
    'Add screenshots from the planner app.',
  ],
  ['Call bank about card', -1, null, 'medium', 'other', 'none', false, ''],
  ['Team stand-up notes', 1, '09:30', 'medium', 'work', '5m', false, ''],
  [
    'Buy birthday gift for Mak',
    2,
    null,
    'high',
    'personal',
    '1d',
    false,
    'She likes orchids and batik scarves.',
  ],
  ['Renew road tax', 4, '11:00', 'medium', 'other', '1h', false, ''],
  ['Prepare client invoice', 6, '16:00', 'high', 'work', '1h', false, 'Invoice #2026-014.'],
  ['Clean up photo backup', -5, null, 'low', 'personal', 'none', true, ''],
];

const TODOS: [string, boolean, [number, TimeKey]?][] = [
  ['Buy milk and bread', false],
  ['Return library book', false, [1, '17:30']],
  ['Water the plants', false],
  ['Reply to Hana’s message', false],
  ['Charge power bank', false],
  ['Print boarding pass', false],
  ['Fold laundry', true],
];

const APPOINTMENTS: AppointmentSeed[] = [
  [
    'Design review',
    'Nadia (client)',
    'client',
    0,
    '15:00',
    '16:00',
    'Google Meet',
    '15m',
    'Bring the new home screen mock-ups.',
  ],
  ['Dinner with friends', 'Lina, Farah', 'friend', 0, '20:00', '22:00', 'Kampung Baru', '1h', ''],
  [
    'Dental check-up',
    'Dr. Tan',
    'medical',
    1,
    '10:30',
    '11:00',
    'Klinik Pergigian Bangsar',
    '1d',
    'Ask about the cleaning.',
  ],
  ['Family lunch', 'Mak & Abah', 'family', 3, '13:00', '15:00', 'Shah Alam', '1h', ''],
  [
    'Project kickoff',
    'Syahid (client)',
    'client',
    5,
    '09:00',
    '10:30',
    'Level 12, KL Sentral',
    '30m',
    '',
  ],
  ['Yoga class', 'Studio Lotus', 'other', -2, '07:00', '08:00', 'Mont Kiara', 'none', ''],
];

const HABITS: [string, Habit['icon'], number[], TimeKey?][] = [
  ['Drink 8 glasses of water', 'water-drop', [0, 1, 2, 3, 4, 5, 6, 7, 8]],
  ['Morning walk', 'directions-run', [1, 2, 4, 5, 6], '07:00'],
  ['Read 20 pages', 'menu-book', [0, 1, 2, 3, 6, 7], '21:30'],
  ['Pray on time', 'mosque', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]],
  ['Practise Japanese', 'language', [3, 5]],
];

const RECORDS: RecordSeed[] = [
  ['expense', 1250, 'food', 0, 'Kedai Kopi Sri Melaka', 'cash', 'Nasi lemak and teh tarik'],
  ['expense', 4580, 'groceries', 0, 'Jaya Grocer', 'card', ''],
  ['expense', 820, 'transport', 1, 'Grab', 'ewallet', 'To office'],
  ['expense', 2390, 'food', 1, 'Village Park', 'ewallet', 'Lunch with team'],
  ['expense', 15600, 'bills', 2, 'TNB', 'transfer', 'Electricity'],
  ['expense', 8990, 'shopping', 3, 'Uniqlo', 'card', ''],
  ['expense', 3500, 'health', 4, 'Guardian', 'card', 'Vitamins'],
  ['expense', 1800, 'entertainment', 5, 'GSC Mid Valley', 'ewallet', 'Movie night'],
  ['expense', 12000, 'education', 7, 'Udemy', 'card', 'React Native course'],
  ['expense', 650, 'transport', 8, 'Touch ’n Go', 'ewallet', 'Toll'],
  ['expense', 25000, 'family', 10, 'Mak', 'transfer', 'Monthly allowance'],
  ['expense', 9900, 'bills', 12, 'Unifi', 'transfer', 'Home internet'],
  ['expense', 3240, 'groceries', 15, 'Mydin', 'cash', ''],
  ['expense', 1590, 'food', 20, 'Starbucks', 'card', ''],
  ['expense', 4200, 'shopping', 33, 'Shopee', 'ewallet', 'Phone case and cable'],
  ['expense', 7800, 'groceries', 40, 'Lotus’s', 'card', ''],
  ['income', 520000, 'salary', 18, 'Company payroll', 'transfer', 'December salary'],
  ['income', 120000, 'freelance', 6, 'Studio Nadia', 'transfer', 'Landing page project'],
  ['income', 5000, 'gift', 9, 'Abah', 'cash', ''],
  ['income', 2390, 'refund', 14, 'Shopee', 'ewallet', 'Returned item'],
  ['income', 500000, 'salary', 49, 'Company payroll', 'transfer', 'November salary'],
];

export function buildSampleData(now: Date = new Date()): SampleData {
  const today: DateKey = todayKey(now);
  const stamp = now.getTime();
  const day = (offset: number) => addDaysToKey(today, offset);

  const tasks = TASKS.map(
    ([title, offset, time, priority, category, reminder, completed, notes], index): Task => ({
      id: `${SAMPLE_PREFIX}task-${index}`,
      title,
      date: day(offset),
      time,
      priority,
      category,
      reminder,
      notes,
      completed,
      completedAt: completed ? stamp - 3_600_000 : null,
      createdAt: stamp - index * 60_000,
      updatedAt: stamp - index * 60_000,
    }),
  );

  const todos = TODOS.map(([title, done, remind], index): Todo => ({
    id: `${SAMPLE_PREFIX}todo-${index}`,
    title,
    done,
    remindAt: remind ? { date: day(remind[0]), time: remind[1] } : null,
    createdAt: stamp - index * 60_000,
    doneAt: done ? stamp - 1_800_000 : null,
  }));

  const appointments = APPOINTMENTS.map(
    (
      [title, withWhom, type, offset, startTime, endTime, location, reminder, notes],
      index,
    ): Appointment => ({
      id: `${SAMPLE_PREFIX}appointment-${index}`,
      title,
      withWhom,
      type,
      date: day(offset),
      startTime,
      endTime,
      location,
      notes,
      reminder,
      createdAt: stamp - index * 60_000,
      updatedAt: stamp - index * 60_000,
    }),
  );

  const habits = HABITS.map(([name, icon, daysAgo, reminderTime], index): Habit => ({
    id: `${SAMPLE_PREFIX}habit-${index}`,
    name,
    icon,
    reminderTime: reminderTime ?? null,
    doneDates: daysAgo.map((offset) => day(-offset)).sort(),
    createdAt: stamp - 30 * 86_400_000,
    updatedAt: stamp,
  }));

  const records = RECORDS.map(
    ([kind, amountCents, category, daysAgo, merchant, payment, note], index): MoneyRecord => ({
      id: `${SAMPLE_PREFIX}record-${index}`,
      kind,
      amountCents,
      category,
      date: day(-daysAgo),
      merchant,
      payment,
      note,
      receiptRef: null,
      receiptText: null,
      createdAt: stamp - daysAgo * 86_400_000,
      updatedAt: stamp - daysAgo * 86_400_000,
    }),
  );

  return { tasks, todos, appointments, habits, records };
}

export function mergeSample<T extends { id: string }>(
  current: T[],
  sample: T[],
  atStart = false,
): T[] {
  const own = current.filter((item) => !isSampleId(item.id));
  return atStart ? [...sample, ...own] : [...own, ...sample];
}

export function withoutSample<T extends { id: string }>(current: T[]): T[] {
  return current.filter((item) => !isSampleId(item.id));
}
