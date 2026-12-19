import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DateTimeField } from '@/components/DateTimeField';
import { TextButton } from '@/components/Buttons';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { confirmAction } from '@/lib/confirm';
import { spacing } from '@/theme';

import { HabitIconPicker } from './HabitIconPicker';
import { HABIT_NAME_MAX_LENGTH, HabitInputErrors, validateHabitInput } from './habitLogic';
import type { HabitInput } from './types';

type HabitFormProps = {
  mode: 'create' | 'edit';
  initial: HabitInput;
  stats?: string;
  onSubmit: (input: HabitInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

export function HabitForm({ mode, initial, stats, onSubmit, onDelete, onClose }: HabitFormProps) {
  const [input, setInput] = useState<HabitInput>(initial);
  const [errors, setErrors] = useState<HabitInputErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const update = <K extends keyof HabitInput>(key: K, value: HabitInput[K]) => {
    const next = { ...input, [key]: value };
    setInput(next);
    if (submitted) setErrors(validateHabitInput(next));
  };

  const save = () => {
    const nextErrors = validateHabitInput(input);
    setSubmitted(true);
    setErrors(nextErrors);
    if (nextErrors.name) return;
    onSubmit(input);
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete habit?',
      message: `"${input.name.trim() || 'This habit'}" and its streak history will be removed.`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) onDelete?.();
  };

  return (
    <FormScreen
      title={mode === 'create' ? 'New habit' : 'Edit habit'}
      onClose={onClose}
      onSave={save}
      saveLabel={mode === 'create' ? 'Add habit' : 'Save'}
    >
      <TextField
        label="Habit"
        placeholder="Drink 8 glasses of water"
        value={input.name}
        onChangeText={(text) => update('name', text)}
        error={errors.name}
        maxLength={HABIT_NAME_MAX_LENGTH}
        autoFocus={mode === 'create'}
        returnKeyType="done"
        onSubmitEditing={save}
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Icon
        </AppText>
        <HabitIconPicker value={input.icon} onChange={(icon) => update('icon', icon)} />
      </View>

      <View style={styles.field}>
        <DateTimeField
          mode="time"
          label="Daily reminder"
          placeholder="No reminder"
          value={input.reminderTime ?? null}
          onChange={(value) => update('reminderTime', value)}
          clearable
        />
        <AppText variant="caption" color="textSecondary">
          {input.reminderTime
            ? 'You get a notification at this time on days you haven’t ticked it yet.'
            : 'Pick a time to get a daily nudge.'}
        </AppText>
      </View>

      {stats ? (
        <AppText variant="bodySmall" color="textSecondary">
          {stats}
        </AppText>
      ) : null}

      {mode === 'edit' && onDelete ? (
        <TextButton
          label="Delete habit"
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
  field: {
    gap: spacing.xs,
  },
  delete: {
    alignSelf: 'flex-start',
  },
});
