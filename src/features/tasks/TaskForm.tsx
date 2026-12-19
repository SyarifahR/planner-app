import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { ChipOption, ChipSelect } from '@/components/ChipSelect';
import { DateTimeField } from '@/components/DateTimeField';
import { FormScreen } from '@/components/FormScreen';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { TextField } from '@/components/TextField';
import { REMINDER_OPTIONS, ReminderOffset } from '@/features/reminders/types';
import { confirmAction } from '@/lib/confirm';
import { addDaysToKey, DateKey, todayKey } from '@/lib/dates';
import { spacing } from '@/theme';

import {
  hasErrors,
  TaskInputErrors,
  TITLE_MAX_LENGTH,
  validateTaskInput,
} from './taskLogic';
import { CATEGORY_LABELS, PRIORITY_LABELS, TaskCategory, TaskInput, TaskPriority } from './types';

const PRIORITY_OPTIONS: SegmentOption<TaskPriority>[] = (['low', 'medium', 'high'] as const).map(
  (value) => ({ value, label: PRIORITY_LABELS[value] }),
);

const CATEGORY_OPTIONS: ChipOption<TaskCategory>[] = (['work', 'personal', 'other'] as const).map(
  (value) => ({ value, label: CATEGORY_LABELS[value] }),
);

type TaskFormProps = {
  mode: 'create' | 'edit';
  initial: TaskInput;
  onSubmit: (input: TaskInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

export function TaskForm({ mode, initial, onSubmit, onDelete, onClose }: TaskFormProps) {
  const [input, setInput] = useState<TaskInput>(initial);
  const [errors, setErrors] = useState<TaskInputErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const today = todayKey();
  const quickDates: ChipOption<DateKey>[] = [
    { value: today, label: 'Today' },
    { value: addDaysToKey(today, 1), label: 'Tomorrow' },
  ];

  const update = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => {
    const next = { ...input, [key]: value };
    if (key === 'time' && value === null) {
      next.reminder = 'none';
    }
    setInput(next);
    if (submitted) {
      setErrors(validateTaskInput(next));
    }
  };

  const save = () => {
    const nextErrors = validateTaskInput(input);
    setSubmitted(true);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    onSubmit(input);
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete task?',
      message: `"${input.title.trim() || 'This task'}" will be removed.`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) onDelete?.();
  };

  return (
    <FormScreen
      title={mode === 'create' ? 'New task' : 'Edit task'}
      onClose={onClose}
      onSave={save}
      saveLabel={mode === 'create' ? 'Add task' : 'Save'}
    >
      <TextField
        label="Title"
        placeholder="Send the weekly report"
        value={input.title}
        onChangeText={(text) => update('title', text)}
        error={errors.title}
        maxLength={TITLE_MAX_LENGTH}
        autoFocus={mode === 'create'}
        returnKeyType="done"
      />

      <View style={styles.pair}>
        <DateTimeField
          mode="date"
          label="Date"
          value={input.date}
          onChange={(value) => update('date', value ?? today)}
          error={errors.date}
        />
        <DateTimeField
          mode="time"
          label="Time (optional)"
          placeholder="Any time"
          value={input.time}
          onChange={(value) => update('time', value)}
          error={errors.time}
          clearable
        />
      </View>
      <ChipSelect
        accessibilityLabel="Quick date"
        options={quickDates}
        value={input.date}
        onChange={(value) => update('date', value)}
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Priority
        </AppText>
        <SegmentedControl
          accessibilityLabel="Priority"
          options={PRIORITY_OPTIONS}
          value={input.priority}
          onChange={(value) => update('priority', value)}
        />
      </View>

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Category
        </AppText>
        <ChipSelect
          accessibilityLabel="Category"
          options={CATEGORY_OPTIONS}
          value={input.category}
          onChange={(value) => update('category', value)}
        />
      </View>

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Reminder
        </AppText>
        <ChipSelect<ReminderOffset>
          accessibilityLabel="Reminder"
          options={REMINDER_OPTIONS}
          value={input.reminder}
          onChange={(value) => update('reminder', value)}
          disabled={!input.time}
        />
        {!input.time ? (
          <AppText variant="caption" color="textSecondary">
            Add a time to set a reminder.
          </AppText>
        ) : null}
      </View>

      <TextField
        label="Notes"
        placeholder="Details, links or a checklist"
        value={input.notes}
        onChangeText={(text) => update('notes', text)}
        multiline
        minLines={3}
      />

      {mode === 'edit' && onDelete ? (
        <TextButton
          label="Delete task"
          icon="delete-outline"
          tone="error"
          onPress={remove}
          style={styles.delete}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  pair: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  delete: {
    alignSelf: 'flex-start',
  },
});
