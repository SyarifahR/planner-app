import { fireEvent, screen } from '@testing-library/react-native';

import { emptyAppointmentInput } from '@/features/appointments/appointmentLogic';
import { emptyTaskInput } from '@/features/tasks/taskLogic';
import { addDaysToKey, toDateKey, todayKey, toTimeKey } from '@/lib/dates';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useRemindersStore } from '@/store/remindersStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import TodayScreen from '@/../app/(tabs)/index';

const mockPush = jest.fn();
const mockNavigate = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    navigate: (...args: unknown[]) => mockNavigate(...args),
  },
}));

describe('Today screen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockNavigate.mockClear();
    useTasksStore.getState().clearTasks();
    useTodosStore.getState().clearTodos();
    useAppointmentsStore.getState().clearAppointments();
    useHabitsStore.getState().clearHabits();
    useRemindersStore.getState().clearReminderState();
  });

  it('shows a due reminder and hides it when dismissed', async () => {
    const soon = new Date(Date.now() + 5 * 60_000);
    useTasksStore.getState().addTask({
      ...emptyTaskInput(toDateKey(soon)),
      title: 'Call the bank',
      time: toTimeKey(soon),
      reminder: '15m',
    });

    await renderWithTheme(<TodayScreen />);
    expect(
      screen.getByRole('button', { name: /^Reminder: Call the bank, Due in \d+ min/ }),
    ).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Dismiss reminder for Call the bank' }),
    );
    expect(screen.queryByRole('button', { name: /^Reminder: Call the bank/ })).toBeNull();
    expect(Object.keys(useRemindersStore.getState().dismissed)).toHaveLength(1);
  });

  it('ticks a habit off for today', async () => {
    useHabitsStore.getState().addHabit({ name: 'Stretch', icon: 'self-improvement' });
    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('0 of 1 · Manage')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Stretch' }));
    expect(screen.getByText('1 of 1 · Manage')).toBeTruthy();
    expect(useHabitsStore.getState().habits[0].doneDates).toEqual([todayKey()]);
  });

  it('shows the next appointment in Up next and opens it', async () => {
    const tomorrow = addDaysToKey(todayKey(), 1);
    const appointment = useAppointmentsStore.getState().addAppointment({
      ...emptyAppointmentInput(tomorrow),
      title: 'Site visit',
      withWhom: 'Acme',
      location: 'Bangsar',
    });

    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('Site visit')).toBeTruthy();
    expect(screen.getByText('With Acme · Bangsar')).toBeTruthy();
    expect(screen.getByText('Tomorrow')).toBeTruthy();
    expect(screen.getByText('9:00 am')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /^Appointment: Site visit/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/appointment/[id]',
      params: { id: appointment.id },
    });
  });

  it('shows a calm message when nothing is coming up', async () => {
    await renderWithTheme(<TodayScreen />);
    expect(
      screen.getByText('Nothing coming up. Tap + to plan a task or appointment.'),
    ).toBeTruthy();
  });

  it('counts tasks in the tiles, flags overdue ones and ticks a task off', async () => {
    const today = todayKey();
    useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(today), title: 'Team standup', time: '09:00' });
    useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(addDaysToKey(today, -2)), title: 'Submit claim' });

    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('0/1')).toBeTruthy();
    expect(screen.getByText('1 overdue task')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Team standup as done' }));
    expect(screen.getByText('1/1')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: '1 overdue task. Open tasks' }));
    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/tasks', params: { view: 'tasks' } });
  });

  it('opens a task from Up next', async () => {
    const task = useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(todayKey()), title: 'Call bank' });
    await renderWithTheme(<TodayScreen />);
    await fireEvent.press(screen.getByRole('button', { name: /^Task: Call bank/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/task/[id]', params: { id: task.id } });
  });

  it('opens the other tabs from the tiles', async () => {
    await renderWithTheme(<TodayScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Spent today: RM 0.00. Open money' }));
    expect(mockNavigate).toHaveBeenCalledWith('/money');
    await fireEvent.press(screen.getByRole('button', { name: '0 open to-dos. Open to-do list' }));
    expect(mockNavigate).toHaveBeenCalledWith('/todos');
  });

  it('opens settings from the header', async () => {
    await renderWithTheme(<TodayScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Settings' }));
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });
});
