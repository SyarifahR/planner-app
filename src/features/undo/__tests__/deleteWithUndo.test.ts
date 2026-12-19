import { emptyRecordInput } from '@/features/finance/moneyLogic';
import { emptyTaskInput } from '@/features/tasks/taskLogic';
import { useMoneyStore } from '@/store/moneyStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { UNDO_DURATION, useUndoStore } from '@/store/undoStore';

import { deleteRecordWithUndo, deleteTaskWithUndo, deleteTodoWithUndo } from '../deleteWithUndo';

const mockDeleteImage = jest.fn<Promise<void>, [string]>(() => Promise.resolve());

jest.mock('@/features/finance/receipts/receiptStorage', () => ({
  deleteReceiptImage: (ref: string) => mockDeleteImage(ref),
}));

describe('delete with undo', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockDeleteImage.mockClear();
    useUndoStore.getState().dismiss();
    useTasksStore.getState().clearTasks();
    useTodosStore.getState().clearTodos();
    useMoneyStore.getState().clearRecords();
  });

  afterEach(() => {
    useUndoStore.getState().dismiss();
    jest.useRealTimers();
  });

  it('puts a deleted to-do back in the same place', () => {
    const { addTodo } = useTodosStore.getState();
    addTodo('Third');
    addTodo('Second');
    addTodo('First');
    const second = useTodosStore.getState().todos[1];

    deleteTodoWithUndo(second.id);
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual(['First', 'Third']);
    expect(useUndoStore.getState().toast?.message).toBe('Deleted to-do “Second”');

    useUndoStore.getState().undoNow();
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual([
      'First',
      'Second',
      'Third',
    ]);
    expect(useUndoStore.getState().toast).toBeNull();
  });

  it('hides the message after a few seconds', () => {
    const task = useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput('2026-12-19'), title: 'Pay rent' });
    deleteTaskWithUndo(task.id);
    expect(useUndoStore.getState().toast).not.toBeNull();
    jest.advanceTimersByTime(UNDO_DURATION + 10);
    expect(useUndoStore.getState().toast).toBeNull();
    expect(useTasksStore.getState().tasks).toHaveLength(0);
  });

  it('keeps a receipt image until undo is no longer possible', () => {
    const record = useMoneyStore.getState().addRecord({
      ...emptyRecordInput('2026-12-19', 'expense'),
      amount: '12.50',
      receiptRef: 'receipt-1',
    });

    deleteRecordWithUndo(record.id);
    expect(mockDeleteImage).not.toHaveBeenCalled();
    useUndoStore.getState().undoNow();
    expect(useMoneyStore.getState().records).toHaveLength(1);
    expect(mockDeleteImage).not.toHaveBeenCalled();

    deleteRecordWithUndo(record.id);
    jest.advanceTimersByTime(UNDO_DURATION + 10);
    expect(mockDeleteImage).toHaveBeenCalledWith('receipt-1');
  });

  it('finishes the previous delete when another one starts', () => {
    const { addTodo } = useTodosStore.getState();
    const a = addTodo('A');
    const b = addTodo('B');
    deleteTodoWithUndo(a!.id);
    deleteTodoWithUndo(b!.id);
    useUndoStore.getState().undoNow();
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual(['B']);
  });
});
