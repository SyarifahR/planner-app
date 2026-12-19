import { router, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/AppText';
import { FormScreen } from '@/components/FormScreen';
import { TaskForm } from '@/features/tasks/TaskForm';
import { emptyTaskInput, taskToInput } from '@/features/tasks/taskLogic';
import { isDateKey, todayKey } from '@/lib/dates';
import { useTasksStore } from '@/store/tasksStore';

export default function TaskScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const isNew = id === 'new';
  const task = useTasksStore((s) => (isNew ? undefined : s.tasks.find((item) => item.id === id)));
  const addTask = useTasksStore((s) => s.addTask);
  const updateTask = useTasksStore((s) => s.updateTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!isNew && !task) {
    return (
      <FormScreen title="Task not found" onClose={close}>
        <AppText color="textSecondary">This task was deleted or no longer exists.</AppText>
      </FormScreen>
    );
  }

  const initial = task
    ? taskToInput(task)
    : emptyTaskInput(date && isDateKey(date) ? date : todayKey());

  return (
    <TaskForm
      mode={isNew ? 'create' : 'edit'}
      initial={initial}
      onClose={close}
      onSubmit={(input) => {
        if (task) {
          updateTask(task.id, input);
        } else {
          addTask(input);
        }
        close();
      }}
      onDelete={
        task
          ? () => {
              deleteTask(task.id);
              close();
            }
          : undefined
      }
    />
  );
}
