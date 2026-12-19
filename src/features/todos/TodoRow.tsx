import { MaterialIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Checkbox } from '@/components/Checkbox';
import { noFocusOutline } from '@/lib/web';
import { hitSlopFor, iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { isReminderInFuture, todoReminderLabel } from './todoLogic';
import { Todo, TODO_MAX_LENGTH } from './types';

type TodoRowProps = {
  todo: Todo;
  editing: boolean;
  handle?: ReactNode;
  onToggle: () => void;
  onDelete: () => void;
  onStartEdit: () => void;
  onRename: (title: string) => void;
  onCancelEdit: () => void;
  onReminder?: () => void;
};

export function TodoRow({
  todo,
  editing,
  handle,
  onToggle,
  onDelete,
  onStartEdit,
  onRename,
  onCancelEdit,
  onReminder,
}: TodoRowProps) {
  const { colors } = useTheme();
  const remindAt = todo.done ? null : (todo.remindAt ?? null);
  const upcoming = remindAt ? isReminderInFuture(remindAt) : false;
  const reminderText = remindAt ? todoReminderLabel(remindAt) : null;
  return (
    <View style={styles.row}>
      <Checkbox
        checked={todo.done}
        onToggle={onToggle}
        accessibilityLabel={`Mark ${todo.title} as ${todo.done ? 'not done' : 'done'}`}
      />
      {editing ? (
        <TodoEditor initial={todo.title} onSave={onRename} onCancel={onCancelEdit} />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={reminderText ? `${todo.title}, reminder ${reminderText}` : todo.title}
          accessibilityHint="Edit this to-do"
          accessibilityActions={[{ name: 'delete', label: 'Delete' }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'delete') onDelete();
          }}
          onPress={onStartEdit}
          style={({ pressed }) => [styles.title, pressed && styles.pressed]}
        >
          <AppText
            style={todo.done && styles.done}
            color={todo.done ? 'textSecondary' : 'textPrimary'}
          >
            {todo.title}
          </AppText>
          {reminderText ? (
            <View style={styles.reminder}>
              <MaterialIcons
                name={upcoming ? 'alarm' : 'alarm-off'}
                size={iconSize.meta}
                color={upcoming ? colors.primary : colors.textSecondary}
              />
              <AppText variant="caption" color={upcoming ? 'primary' : 'textSecondary'}>
                {reminderText}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      )}
      {editing || todo.done || !onReminder ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            remindAt ? `Change reminder for ${todo.title}` : `Set reminder for ${todo.title}`
          }
          onPress={onReminder}
          hitSlop={hitSlopFor(iconSize.list)}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <MaterialIcons
            name={remindAt ? 'alarm-on' : 'alarm-add'}
            size={iconSize.list}
            color={remindAt ? colors.primary : colors.textSecondary}
          />
        </Pressable>
      )}
      {editing ? null : handle}
    </View>
  );
}

type TodoEditorProps = {
  initial: string;
  onSave: (title: string) => void;
  onCancel: () => void;
};

function TodoEditor({ initial, onSave, onCancel }: TodoEditorProps) {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState(initial);
  const save = () => (draft.trim() ? onSave(draft) : onCancel());

  return (
    <TextInput
      value={draft}
      onChangeText={setDraft}
      onSubmitEditing={save}
      onBlur={save}
      onKeyPress={(event) => {
        if (event.nativeEvent.key === 'Escape') onCancel();
      }}
      autoFocus
      selectTextOnFocus
      returnKeyType="done"
      submitBehavior="blurAndSubmit"
      maxLength={TODO_MAX_LENGTH}
      accessibilityLabel="Edit to-do"
      maxFontSizeMultiplier={typography.body.maxFontSizeMultiplier}
      style={[
        styles.input,
        typography.body.style,
        noFocusOutline,
        {
          color: colors.textPrimary,
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.primary,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xs,
  },
  title: {
    flex: 1,
    minHeight: sizes.rowMin - spacing.md,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  done: {
    textDecorationLine: 'line-through',
  },
  input: {
    flex: 1,
    minHeight: sizes.rowMin - spacing.md,
    borderRadius: radius.control,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
  },
});
