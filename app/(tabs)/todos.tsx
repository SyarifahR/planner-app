import { useState } from 'react';

import { Screen } from '@/components/Screen';
import { HeaderActions } from '@/features/shell/HeaderActions';
import { QuickAddTodo } from '@/features/todos/QuickAddTodo';
import { TodoCard } from '@/features/todos/TodoCard';
import { useTodosStore } from '@/store/todosStore';

export default function TodosScreen() {
  const todos = useTodosStore((s) => s.todos);
  const [adding, setAdding] = useState(false);
  const done = todos.filter((todo) => todo.done).length;
  const open = todos.length - done;

  const subtitle =
    todos.length === 0
      ? 'Quick things to do, no date needed'
      : `${open} open${done > 0 ? ` · ${done} done` : ''}`;

  return (
    <>
      <Screen
        title="To-do"
        subtitle={subtitle}
        headerRight={<HeaderActions />}
        fab={{ accessibilityLabel: 'Add to-do', onPress: () => setAdding(true) }}
      >
        <TodoCard previewCount={Number.POSITIVE_INFINITY} />
      </Screen>
      <QuickAddTodo visible={adding} onClose={() => setAdding(false)} />
    </>
  );
}
