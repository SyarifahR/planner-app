import { MaterialIcons } from '@expo/vector-icons';
import { Fragment, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { noFocusOutline } from '@/lib/web';
import { useTodosStore } from '@/store/todosStore';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { sortTodos } from './todoLogic';
import { TodoRow } from './TodoRow';
import { TODO_MAX_LENGTH } from './types';

export const TODO_PREVIEW_COUNT = 5;

export function TodoCard() {
  const { colors, typography } = useTheme();
  const todos = useTodosStore((s) => s.todos);
  const addTodo = useTodosStore((s) => s.addTodo);
  const toggleTodo = useTodosStore((s) => s.toggleTodo);
  const deleteTodo = useTodosStore((s) => s.deleteTodo);
  const clearCompleted = useTodosStore((s) => s.clearCompleted);
  const [draft, setDraft] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);

  const sorted = useMemo(() => sortTodos(todos), [todos]);
  const doneCount = todos.filter((todo) => todo.done).length;
  const visible = expanded ? sorted : sorted.slice(0, TODO_PREVIEW_COUNT);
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
        <View>
          {visible.map((todo, index) => (
            <Fragment key={todo.id}>
              {index > 0 ? <Divider inset={20 + spacing.lg} /> : null}
              <TodoRow
                todo={todo}
                onToggle={() => toggleTodo(todo.id)}
                onDelete={() => deleteTodo(todo.id)}
              />
            </Fragment>
          ))}
        </View>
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
