import { act, fireEvent, screen } from '@testing-library/react-native';

import { useTodosStore } from '@/store/todosStore';
import { useUndoStore } from '@/store/undoStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import { TodoCard } from '../TodoCard';

describe('To-do card', () => {
  beforeEach(() => {
    useUndoStore.getState().dismiss();
    useTodosStore.getState().clearTodos();
    const { addTodo } = useTodosStore.getState();
    addTodo('Water the plants');
    addTodo('Buy milk');
  });

  afterEach(() => {
    useUndoStore.getState().dismiss();
  });

  it('edits a to-do in place', async () => {
    await renderWithTheme(<TodoCard />);
    await fireEvent.press(screen.getByRole('button', { name: 'Buy milk' }));
    const input = screen.getByLabelText('Edit to-do');
    await fireEvent.changeText(input, 'Buy oat milk');
    await fireEvent(input, 'submitEditing');
    expect(useTodosStore.getState().todos[0].title).toBe('Buy oat milk');
    expect(screen.queryByLabelText('Edit to-do')).toBeNull();
  });

  it('deletes with undo', async () => {
    await renderWithTheme(<TodoCard />);
    await fireEvent.press(screen.getByRole('button', { name: 'Delete Buy milk' }));
    expect(screen.queryByText('Buy milk')).toBeNull();
    await act(async () => useUndoStore.getState().undoNow());
    expect(screen.getByText('Buy milk')).toBeTruthy();
  });

  it('moves a to-do with the reorder actions', async () => {
    await renderWithTheme(<TodoCard />);
    await fireEvent(screen.getByLabelText('Reorder Buy milk'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual([
      'Water the plants',
      'Buy milk',
    ]);
  });
});
