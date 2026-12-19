import { fireEvent, screen } from '@testing-library/react-native';

import { addDaysToKey, todayKey } from '@/lib/dates';
import { useTasksStore } from '@/store/tasksStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import TasksScreen from '@/../app/(tabs)/tasks';

import { emptyTaskInput } from '../taskLogic';

const mockPush = jest.fn();
const mockSetParams = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    setParams: (...args: unknown[]) => mockSetParams(...args),
  },
  useLocalSearchParams: () => ({}),
}));

describe('Tasks screen', () => {
  const today = todayKey();

  beforeEach(() => {
    mockPush.mockClear();
    mockSetParams.mockClear();
    useTasksStore.getState().clearTasks();
  });

  it('shows an empty state with no tasks', async () => {
    await renderWithTheme(<TasksScreen />);
    expect(screen.getByText('No tasks yet')).toBeTruthy();
  });

  it('groups overdue, today and upcoming tasks, and ticks one off', async () => {
    const add = useTasksStore.getState().addTask;
    add({ ...emptyTaskInput(addDaysToKey(today, -2)), title: 'Submit claim' });
    add({ ...emptyTaskInput(today), title: 'Team standup', time: '09:00' });
    add({ ...emptyTaskInput(addDaysToKey(today, 1)), title: 'Pay bills' });

    await renderWithTheme(<TasksScreen />);
    expect(screen.getByText('Overdue')).toBeTruthy();
    expect(screen.getByText('Upcoming')).toBeTruthy();
    expect(screen.getByText('Tomorrow')).toBeTruthy();
    expect(screen.getByText('Pay bills')).toBeTruthy();
    expect(screen.getByText('0 of 1 done')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Team standup as done' }));
    expect(screen.getByText('1 of 1 done')).toBeTruthy();
  });

  it('keeps completed tasks folded until asked', async () => {
    const task = useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(addDaysToKey(today, -1)), title: 'Old report' });
    useTasksStore.getState().toggleTask(task.id);

    await renderWithTheme(<TasksScreen />);
    expect(screen.queryByText('Old report')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Show 1 completed tasks' }));
    expect(screen.getByText('Old report')).toBeTruthy();
  });

  it('switches to habits', async () => {
    await renderWithTheme(<TasksScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Habits' }));
    expect(mockSetParams).toHaveBeenCalledWith({ view: 'habits' });
  });
});
