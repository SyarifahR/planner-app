import { MaterialIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { ReorderableList } from '@/components/ReorderableList';
import { SwipeableRow } from '@/components/SwipeableRow';
import { deleteTodoWithUndo } from '@/features/undo/deleteWithUndo';
import { noFocusOutline } from '@/lib/web';
import { useTodosStore } from '@/store/todosStore';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { sortTodos } from './todoLogic';
import { TodoReminderSheet } from './TodoReminderSheet';
import { TodoRow } from './TodoRow';
import { TODO_MAX_LENGTH } from './types';

export const TODO_PREVIEW_COUNT = 5;

type TodoCardProps = {
  previewCount?: number;
};

export function TodoCard({ previewCount = TODO_PREVIEW_COUNT }: TodoCardProps) {
  const { colors, typography } = useTheme();
  const todos = useTodosStore((s) => s.todos);
  const addTodo = useTodosStore((s) => s.addTodo);
  const toggleTodo = useTodosStore((s) => s.toggleTodo);
  const renameTodo = useTodosStore((s) => s.renameTodo);
  const reorderTodos = useTodosStore((s) => s.reorderTodos);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reminderId, setReminderId] = useState<string | null>(null);
  const clearCompleted = useTodosStore((s) => s.clearCompleted);
  const [draft, setDraft] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);

  const sorted = useMemo(() => sortTodos(todos), [todos]);
  const doneCount = todos.filter((todo) => todo.done).length;
  const openCount = todos.length - doneCount;
  const visible = expanded ? sorted : sorted.slice(0, previewCount);
  const hiddenCount = sorted.length - visible.length;

  const submit = () => {
    if (addTodo(draft)) {
      setDraft('');
    }
  };

  return (
    <Card style={styles.card}>
      <View
        style={[
          styles.addRow,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: focused ? colors.primary : 'transparent',
          },
        ]}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={submit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Add a to-do"
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="New to-do"
          returnKeyType="done"
          submitBehavior="submit"
          maxLength={TODO_MAX_LENGTH}
          maxFontSizeMultiplier={typography.body.maxFontSizeMultiplier}
          style={[
            styles.input,
            typography.body.style,
            noFocusOutline,
            { color: colors.textPrimary },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add to-do"
          onPress={submit}
          style={[styles.addButton, { backgroundColor: colors.primary }]}
        >
          <MaterialIcons name="add" size={iconSize.list} color={colors.textOnPrimary} />
        </Pressable>
      </View>

      {visible.length === 0 ? (
        <AppText variant="bodySmall" color="textSecondary" style={styles.empty}>
          Jot down quick things to do. No date needed.
        </AppText>
      ) : (
        <ReorderableList
          items={visible}
          keyOf={(todo) => todo.id}
          labelOf={(todo) => todo.title}
          onReorder={reorderTodos}
          renderDivider={() => <Divider inset={20 + spacing.lg} />}
          renderItem={(todo, { handle }) => (
            <SwipeableRow
              label={todo.title}
              onEdit={() => setEditingId(todo.id)}
              onDelete={() => deleteTodoWithUndo(todo.id)}
            >
              <TodoRow
                todo={todo}
                editing={editingId === todo.id}
                handle={!todo.done && openCount > 1 ? handle : null}
                onToggle={() => toggleTodo(todo.id)}
                onDelete={() => deleteTodoWithUndo(todo.id)}
                onStartEdit={() => setEditingId(todo.id)}
                onRename={(title) => {
                  renameTodo(todo.id, title);
                  setEditingId(null);
                }}
                onCancelEdit={() => setEditingId(null)}
                onReminder={() => setReminderId(todo.id)}
              />
            </SwipeableRow>
          )}
        />
      )}

      {hiddenCount > 0 || expanded || doneCount > 0 ? (
        <View style={styles.footer}>
          {hiddenCount > 0 || expanded ? (
            <TextButton
              label={expanded ? 'Show less' : `Show all (${sorted.length})`}
              icon={expanded ? 'expand-less' : 'expand-more'}
              onPress={() => setExpanded((value) => !value)}
            />
          ) : (
            <View />
          )}
          {doneCount > 0 ? (
            <TextButton
              label={`Clear done (${doneCount})`}
              tone="textSecondary"
              onPress={clearCompleted}
            />
          ) : null}
        </View>
      ) : null}
      <TodoReminderSheet
        todo={todos.find((todo) => todo.id === reminderId) ?? null}
        onClose={() => setReminderId(null)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.control,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    minHeight: sizes.control,
    borderWidth: 1.5,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: sizes.control - 3,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: radius.control - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    paddingVertical: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.sm,
  },
});
