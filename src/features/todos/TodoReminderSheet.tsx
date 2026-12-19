import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { ChipSelect } from '@/components/ChipSelect';
import { DateTimeField } from '@/components/DateTimeField';
import { todayKey } from '@/lib/dates';
import { useTodosStore } from '@/store/todosStore';
import { cardSurface, layout, radius, spacing, useTheme } from '@/theme';

import {
  defaultTodoReminder,
  isReminderInFuture,
  reminderPresets,
  todoReminderKey,
} from './todoLogic';
import type { Todo, TodoReminder } from './types';

type TodoReminderSheetProps = {
  todo: Todo | null;
  onClose: () => void;
};

export function TodoReminderSheet({ todo, onClose }: TodoReminderSheetProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={todo !== null} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
          onPress={onClose}
        />
        {todo ? (
          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              cardSurface(colors, isDark),
              { marginBottom: insets.bottom + layout.screenPadding },
            ]}
          >
            <ReminderEditor key={todo.id} todo={todo} onClose={onClose} />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function ReminderEditor({ todo, onClose }: { todo: Todo; onClose: () => void }) {
  const setTodoReminder = useTodosStore((s) => s.setTodoReminder);
  const [draft, setDraft] = useState<TodoReminder>(todo.remindAt ?? defaultTodoReminder());
  const [error, setError] = useState<string | undefined>();
  const presets = reminderPresets();
  const options = presets.map((preset) => ({
    value: todoReminderKey(preset.value),
    label: preset.label,
  }));

  const change = (next: TodoReminder) => {
    setDraft(next);
    setError(undefined);
  };

  const save = () => {
    if (!isReminderInFuture(draft)) {
      setError('Pick a time later than now.');
      return;
    }
    setTodoReminder(todo.id, draft);
    onClose();
  };

  const remove = () => {
    setTodoReminder(todo.id, null);
    onClose();
  };

  return (
    <>
      <View style={styles.heading}>
        <AppText variant="h3" accessibilityRole="header">
          Remind me
        </AppText>
        <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
          {todo.title}
        </AppText>
      </View>
      <ChipSelect
        accessibilityLabel="Quick reminder times"
        options={options}
        value={todoReminderKey(draft)}
        onChange={(key) => {
          const preset = presets.find((item) => todoReminderKey(item.value) === key);
          if (preset) change(preset.value);
        }}
      />
      <View style={styles.pair}>
        <DateTimeField
          mode="date"
          label="Date"
          value={draft.date}
          onChange={(value) => change({ ...draft, date: value ?? todayKey() })}
        />
        <DateTimeField
          mode="time"
          label="Time"
          value={draft.time}
          onChange={(value) => change({ ...draft, time: value ?? draft.time })}
        />
      </View>
      {error ? (
        <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        {todo.remindAt ? (
          <TextButton label="Remove" icon="alarm-off" tone="error" onPress={remove} />
        ) : (
          <TextButton label="Cancel" tone="textSecondary" onPress={onClose} />
        )}
        <PrimaryButton label="Set reminder" icon="alarm-on" onPress={save} style={styles.save} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  sheet: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    borderRadius: radius.card,
    padding: layout.cardPadding,
    gap: spacing.md,
  },
  heading: {
    gap: spacing.xxs,
  },
  pair: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  save: {
    flex: 1,
  },
});
