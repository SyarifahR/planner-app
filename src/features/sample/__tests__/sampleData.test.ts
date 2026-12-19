import { addDaysToKey } from '@/lib/dates';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useMoneyStore } from '@/store/moneyStore';
import { countSampleItems, loadSampleData, removeSampleData } from '@/store/sampleData';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';

import { currentStreak } from '../../habits/habitLogic';
import { validateRecordInput, recordToInput } from '../../finance/moneyLogic';
import { buildSampleData, isSampleId, mergeSample, withoutSample } from '../sampleData';

const NOW = new Date(2026, 11, 19, 9, 0);

describe('buildSampleData', () => {
  const data = buildSampleData(NOW);

  it('covers every part of the app', () => {
    expect(data.tasks.length).toBeGreaterThan(5);
    expect(data.todos.length).toBeGreaterThan(3);
    expect(data.appointments.length).toBeGreaterThan(3);
    expect(data.habits.length).toBeGreaterThan(2);
    expect(data.records.some((record) => record.kind === 'income')).toBe(true);
    expect(data.records.some((record) => record.kind === 'expense')).toBe(true);
  });

  it('places items around today', () => {
    const dates = data.tasks.map((task) => task.date);
    expect(dates).toContain('2026-12-19');
    expect(dates).toContain(addDaysToKey('2026-12-19', -1));
    expect(dates).toContain(addDaysToKey('2026-12-19', 2));
  });

  it('gives habits a streak', () => {
    expect(currentStreak(data.habits[0].doneDates, '2026-12-19')).toBeGreaterThan(5);
  });

  it('makes valid money records', () => {
    data.records.forEach((record) => {
      expect(validateRecordInput(recordToInput(record))).toEqual({});
    });
  });

  it('marks every item as sample data', () => {
    const all = [
      ...data.tasks,
      ...data.todos,
      ...data.appointments,
      ...data.habits,
      ...data.records,
    ];
    expect(all.every((item) => isSampleId(item.id))).toBe(true);
    expect(new Set(all.map((item) => item.id)).size).toBe(all.length);
  });
});

describe('mergeSample and withoutSample', () => {
  const own = [{ id: 'mine' }];
  const sample = [{ id: 'sample-1' }];

  it('replaces old sample items and keeps your own', () => {
    expect(mergeSample([...own, { id: 'sample-old' }], sample)).toEqual([
      { id: 'mine' },
      { id: 'sample-1' },
    ]);
    expect(mergeSample(own, sample, true)).toEqual([{ id: 'sample-1' }, { id: 'mine' }]);
    expect(withoutSample([...own, ...sample])).toEqual(own);
  });
});

describe('loadSampleData', () => {
  beforeEach(() => {
    useTasksStore.setState({ tasks: [] });
    useTodosStore.setState({ todos: [] });
    useAppointmentsStore.setState({ appointments: [] });
    useHabitsStore.setState({ habits: [] });
    useMoneyStore.setState({ records: [] });
  });

  it('adds sample data once and removes it again', () => {
    useTodosStore.getState().addTodo('My own to-do');
    loadSampleData(NOW);
    const count = countSampleItems();
    expect(count).toBeGreaterThan(20);
    loadSampleData(NOW);
    expect(countSampleItems()).toBe(count);
    removeSampleData();
    expect(countSampleItems()).toBe(0);
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual(['My own to-do']);
  });
});
