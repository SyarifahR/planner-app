import { emptyTaskInput } from '@/features/tasks/taskLogic';

import { emptyAppointmentInput } from '@/features/appointments/appointmentLogic';

import { useAppointmentsStore } from '../appointmentsStore';
import { useTasksStore } from '../tasksStore';
import { useTodosStore } from '../todosStore';

describe('tasksStore', () => {
  beforeEach(() => useTasksStore.getState().clearTasks());

  it('adds, edits, completes and deletes a task', () => {
    const task = useTasksStore
      .getState()
      .addTask({ ...emptyTaskInput('2026-12-19'), title: ' Pay bills ', time: '10:00' });
    expect(task.title).toBe('Pay bills');
    expect(useTasksStore.getState().tasks).toHaveLength(1);

    useTasksStore
      .getState()
      .updateTask(task.id, { ...emptyTaskInput('2026-12-20'), title: 'Pay all bills' });
    expect(useTasksStore.getState().tasks[0]).toMatchObject({
      title: 'Pay all bills',
      date: '2026-12-20',
      time: null,
    });

    useTasksStore.getState().toggleTask(task.id);
    expect(useTasksStore.getState().tasks[0].completed).toBe(true);
    expect(useTasksStore.getState().tasks[0].completedAt).not.toBeNull();

    useTasksStore.getState().toggleTask(task.id);
    expect(useTasksStore.getState().tasks[0].completedAt).toBeNull();

    useTasksStore.getState().deleteTask(task.id);
    expect(useTasksStore.getState().tasks).toHaveLength(0);
  });
});

describe('todosStore', () => {
  beforeEach(() => useTodosStore.getState().clearTodos());

  it('ignores empty to-dos', () => {
    expect(useTodosStore.getState().addTodo('  ')).toBeNull();
    expect(useTodosStore.getState().todos).toHaveLength(0);
  });

  it('adds, renames, ticks and clears done to-dos', () => {
    const milk = useTodosStore.getState().addTodo('Buy milk');
    const bread = useTodosStore.getState().addTodo('Buy bread');
    expect(milk && bread).toBeTruthy();

    useTodosStore.getState().renameTodo(milk!.id, 'Buy oat milk');
    useTodosStore.getState().toggleTodo(milk!.id);
    const updated = useTodosStore.getState().todos.find((t) => t.id === milk!.id);
    expect(updated).toMatchObject({ title: 'Buy oat milk', done: true });

    useTodosStore.getState().clearCompleted();
    expect(useTodosStore.getState().todos.map((t) => t.title)).toEqual(['Buy bread']);
  });
});

describe('appointmentsStore', () => {
  beforeEach(() => useAppointmentsStore.getState().clearAppointments());

  it('adds, edits and deletes an appointment', () => {
    const item = useAppointmentsStore
      .getState()
      .addAppointment({ ...emptyAppointmentInput('2026-12-22'), title: ' Dentist ' });
    expect(item.title).toBe('Dentist');

    useAppointmentsStore.getState().updateAppointment(item.id, {
      ...emptyAppointmentInput('2026-12-23'),
      title: 'Dentist',
      type: 'medical',
      endTime: null,
    });
    expect(useAppointmentsStore.getState().appointments[0]).toMatchObject({
      date: '2026-12-23',
      type: 'medical',
      endTime: null,
    });

    useAppointmentsStore.getState().deleteAppointment(item.id);
    expect(useAppointmentsStore.getState().appointments).toHaveLength(0);
  });
});
