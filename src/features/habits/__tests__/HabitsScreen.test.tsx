import { fireEvent, screen } from '@testing-library/react-native';
import { format } from 'date-fns';

import { addDaysToKey, fromDateKey, todayKey } from '@/lib/dates';
import { useHabitsStore } from '@/store/habitsStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import TasksScreen from '@/../app/(tabs)/tasks';

import { HabitForm } from '../HabitForm';
import { emptyHabitInput } from '../habitLogic';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args), setParams: jest.fn() },
  useLocalSearchParams: () => ({ view: 'habits' }),
}));

const HabitsScreen = TasksScreen;

const dayName = (date: string) => format(fromDateKey(date), 'EEEE d MMMM');

describe('Habits screen', () => {
  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);

  beforeEach(() => {
    mockPush.mockClear();
    useHabitsStore.getState().clearHabits();
  });

  it('shows an empty state with no habits', async () => {
    await renderWithTheme(<HabitsScreen />);
    expect(screen.getByText('Start a habit')).toBeTruthy();
  });

  it('ticks days in the 7-day strip and updates the streak', async () => {
    const habit = useHabitsStore.getState().addHabit({ name: 'Read', icon: 'menu-book' });
    useHabitsStore.getState().toggleHabit(habit.id, yesterday);

    await renderWithTheme(<HabitsScreen />);
    expect(screen.getByText('1-day streak')).toBeTruthy();
    expect(screen.getByText('0 of 1 habits done today')).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('checkbox', { name: `Read on ${dayName(today)}, today` }),
    );
    expect(screen.getByText('2-day streak')).toBeTruthy();
    expect(screen.getByText('All 1 habits done today')).toBeTruthy();
    expect(useHabitsStore.getState().habits[0].doneDates).toEqual([yesterday, today]);
  });

  it('opens a habit to edit', async () => {
    const habit = useHabitsStore.getState().addHabit({ name: 'Walk', icon: 'directions-run' });
    await renderWithTheme(<HabitsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: /^Walk,/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/habit/[id]', params: { id: habit.id } });
  });
});

describe('HabitForm', () => {
  it('needs a name, then saves the name and icon', async () => {
    const onSubmit = jest.fn();
    await renderWithTheme(
      <HabitForm
        mode="create"
        initial={emptyHabitInput()}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Add habit' }));
    expect(screen.getByText('Enter a habit name.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Habit'), 'Drink water');
    await fireEvent.press(screen.getByRole('radio', { name: 'Water' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add habit' }));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Drink water',
      icon: 'water-drop',
      reminderTime: null,
    });
  });
});
