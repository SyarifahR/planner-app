import { fireEvent, screen } from '@testing-library/react-native';
import { format } from 'date-fns';

import { emptyAppointmentInput } from '@/features/appointments/appointmentLogic';
import { emptyTaskInput } from '@/features/tasks/taskLogic';
import { addDaysToKey, fromDateKey, todayKey } from '@/lib/dates';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useTasksStore } from '@/store/tasksStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import CalendarScreen from '@/../app/(tabs)/calendar';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

const dayLabel = (date: string) => format(fromDateKey(date), 'EEEE, d MMMM yyyy');

describe('Calendar screen', () => {
  const today = todayKey();
  const tomorrow = addDaysToKey(today, 1);

  beforeEach(() => {
    mockPush.mockClear();
    useTasksStore.getState().clearTasks();
    useAppointmentsStore.getState().clearAppointments();
    useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput(today), title: 'Send report', time: '16:00' });
    useAppointmentsStore.getState().addAppointment({
      ...emptyAppointmentInput(today),
      title: 'Client call',
      startTime: '09:00',
    });
    useAppointmentsStore
      .getState()
      .addAppointment({ ...emptyAppointmentInput(tomorrow), title: 'Dentist', type: 'medical' });
  });

  it("shows today's agenda in time order", async () => {
    await renderWithTheme(<CalendarScreen />);
    const titles = screen
      .getAllByText(/^(Client call|Send report)$/)
      .map((node) => node.props.children);
    expect(titles).toEqual(['Client call', 'Send report']);
  });

  it('shows another day when it is picked and adds on that day', async () => {
    await renderWithTheme(<CalendarScreen />);
    await fireEvent.press(
      screen.getByRole('button', { name: new RegExp(`^${dayLabel(tomorrow)}`) }),
    );
    expect(screen.getByText('Dentist')).toBeTruthy();
    expect(screen.queryByText('Client call')).toBeNull();

    const shortLabel = format(fromDateKey(tomorrow), 'd MMM');
    await fireEvent.press(screen.getByRole('button', { name: `Add on ${shortLabel}` }));
    await fireEvent.press(screen.getByRole('button', { name: `Appointment on ${shortLabel}` }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/appointment/[id]',
      params: { id: 'new', date: tomorrow },
    });
  });

  it('switches to the week view', async () => {
    await renderWithTheme(<CalendarScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Week' }));
    expect(screen.getByRole('button', { name: 'Next week' })).toBeTruthy();
    expect(screen.getByText('Client call')).toBeTruthy();
  });

  it('shows the year and opens a month from it', async () => {
    await renderWithTheme(<CalendarScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Year' }));
    expect(screen.getByRole('button', { name: 'Next year' })).toBeTruthy();
    const thisMonth = format(fromDateKey(today), 'MMMM yyyy');
    await fireEvent.press(
      screen.getByRole('button', { name: new RegExp(`^${thisMonth}, this month`) }),
    );
    expect(screen.getByRole('button', { name: 'Next month' })).toBeTruthy();
    expect(screen.getByText('Client call')).toBeTruthy();
  });
});
