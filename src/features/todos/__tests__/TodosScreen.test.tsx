import { fireEvent, screen } from '@testing-library/react-native';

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
