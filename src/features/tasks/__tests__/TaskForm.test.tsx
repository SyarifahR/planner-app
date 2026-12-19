import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithTheme } from '@/test/renderWithTheme';

import { TaskForm } from '../TaskForm';
import { emptyTaskInput } from '../taskLogic';

jest.mock('@/lib/confirm', () => ({
  confirmAction: jest.fn(() => Promise.resolve(true)),
}));

describe('TaskForm', () => {
  it('shows an error and does not save without a title', async () => {
    const onSubmit = jest.fn();
    await renderWithTheme(
      <TaskForm
        mode="create"
        initial={emptyTaskInput('2026-12-19')}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByText('Enter a title.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('saves the entered task', async () => {
    const onSubmit = jest.fn();
    await renderWithTheme(
      <TaskForm
        mode="create"
        initial={emptyTaskInput('2026-12-19')}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />,
    );
    await fireEvent.changeText(screen.getByLabelText('Title'), 'Prepare proposal');
    await fireEvent.press(screen.getByRole('radio', { name: 'High' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Work' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add task' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Prepare proposal', priority: 'high', category: 'work' }),
    );
  });

  it('keeps reminders off until a time is set', async () => {
    await renderWithTheme(
      <TaskForm
        mode="create"
        initial={emptyTaskInput('2026-12-19')}
        onSubmit={jest.fn()}
        onClose={jest.fn()}
      />,
    );
    expect(screen.getByText('Add a time to set a reminder.')).toBeTruthy();
    expect(screen.getByRole('radio', { name: '15 min before' })).toBeDisabled();
  });

  it('deletes after confirming in edit mode', async () => {
    const onDelete = jest.fn();
    await renderWithTheme(
      <TaskForm
        mode="edit"
        initial={{ ...emptyTaskInput('2026-12-19'), title: 'Old task' }}
        onSubmit={jest.fn()}
        onDelete={onDelete}
        onClose={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Delete task' }));
    expect(onDelete).toHaveBeenCalled();
  });
});
