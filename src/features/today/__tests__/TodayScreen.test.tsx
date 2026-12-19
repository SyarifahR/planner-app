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

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

describe('Today screen', () => {
  beforeEach(() => {
    mockPush.mockClear();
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
    expect(screen.getByText('0 of 1 done')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Stretch as done today' }));
    expect(screen.getByText('1 of 1 done')).toBeTruthy();
    expect(useHabitsStore.getState().habits[0].doneDates).toEqual([todayKey()]);
  });

  it('shows the next appointment and opens it', async () => {
    const tomorrow = addDaysToKey(todayKey(), 1);
    const appointment = useAppointmentsStore.getState().addAppointment({
      ...emptyAppointmentInput(tomorrow),
      title: 'Site visit',
      withWhom: 'Acme',
      location: 'Bangsar',
    });

    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('Site visit')).toBeTruthy();
    expect(screen.getByText('With Acme · Client')).toBeTruthy();
    expect(screen.getByText('Tomorrow · 9:00 am – 10:00 am')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /^Next: Site visit/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/appointment/[id]',
      params: { id: appointment.id },
    });
  });

  it('shows an empty state with no upcoming appointments', async () => {
    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('No upcoming appointments')).toBeTruthy();
  });

  it("shows today's tasks and overdue tasks, and ticks a task off", async () => {
    const today = todayKey();
    useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(today), title: 'Team standup', time: '09:00' });
    useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(addDaysToKey(today, -2)), title: 'Submit claim' });

    await renderWithTheme(<TodayScreen />);
    expect(screen.getByText('Team standup')).toBeTruthy();
    expect(screen.getByText('Overdue')).toBeTruthy();
    expect(screen.getByText('0 of 1 done')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Team standup as done' }));
    expect(screen.getByText('1 of 1 done')).toBeTruthy();
  });

  it('opens a task for editing', async () => {
    const task = useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(todayKey()), title: 'Call bank' });
    await renderWithTheme(<TodayScreen />);
    await fireEvent.press(screen.getByRole('button', { name: /^Call bank/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/task/[id]', params: { id: task.id } });
  });

  it('adds a to-do from the inline field', async () => {
    await renderWithTheme(<TodayScreen />);
    const input = screen.getAllByLabelText('New to-do')[0];
    await fireEvent.changeText(input, 'Buy groceries');
    await fireEvent(input, 'submitEditing');
    expect(screen.getByText('Buy groceries')).toBeTruthy();
    expect(useTodosStore.getState().todos).toHaveLength(1);
  });
});
