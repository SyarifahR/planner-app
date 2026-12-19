import { fireEvent, screen } from '@testing-library/react-native';

import { addDaysToKey, todayKey } from '@/lib/dates';
import { useTodosStore } from '@/store/todosStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import TodosScreen from '@/../app/(tabs)/todos';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

describe('To-do screen', () => {
  beforeEach(() => {
    useTodosStore.getState().clearTodos();
  });

  it('adds a to-do from the inline field and counts it', async () => {
    await renderWithTheme(<TodosScreen />);
    expect(screen.getByText('Quick things to do, no date needed')).toBeTruthy();
    const input = screen.getAllByLabelText('New to-do')[0];
    await fireEvent.changeText(input, 'Buy groceries');
    await fireEvent(input, 'submitEditing');
    expect(screen.getByText('Buy groceries')).toBeTruthy();
    expect(screen.getByText('1 open')).toBeTruthy();
  });

  it('shows every to-do without a show-all button', async () => {
    const add = useTodosStore.getState().addTodo;
    ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'].forEach((title) => add(title));
    await renderWithTheme(<TodosScreen />);
    expect(screen.getByText('Seven')).toBeTruthy();
    expect(screen.queryByText(/^Show all/)).toBeNull();
  });
});

describe('To-do reminders', () => {
  beforeEach(() => {
    useTodosStore.getState().clearTodos();
  });

  it('sets and removes a reminder from the alarm button', async () => {
    useTodosStore.getState().addTodo('Return library book');
    await renderWithTheme(<TodosScreen />);

    await fireEvent.press(
      screen.getByRole('button', { name: 'Set reminder for Return library book' }),
    );
    expect(screen.getByText('Remind me')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Tomorrow morning' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Set reminder' }));

    const tomorrow = addDaysToKey(todayKey(), 1);
    expect(useTodosStore.getState().todos[0].remindAt).toEqual({ date: tomorrow, time: '09:00' });
    expect(screen.getByText('Tomorrow, 9:00 am')).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Change reminder for Return library book' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Remove' }));
    expect(useTodosStore.getState().todos[0].remindAt).toBeNull();
  });
});
