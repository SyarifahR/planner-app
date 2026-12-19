import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { ChipOption, ChipSelect } from '@/components/ChipSelect';
import { DateTimeField } from '@/components/DateTimeField';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { REMINDER_OPTIONS, ReminderOffset } from '@/features/reminders/types';
import { confirmAction } from '@/lib/confirm';
import { addDaysToKey, DateKey, todayKey } from '@/lib/dates';
import { sizes, spacing } from '@/theme';

import {
  addMinutesToTime,
  APPOINTMENT_TITLE_MAX_LENGTH,
  AppointmentInputErrors,
  hasAppointmentErrors,
  validateAppointmentInput,
} from './appointmentLogic';
import {
  APPOINTMENT_TYPE_LABELS,
  APPOINTMENT_TYPES,
  AppointmentInput,
  AppointmentType,
} from './types';

const TYPE_OPTIONS: ChipOption<AppointmentType>[] = APPOINTMENT_TYPES.map((value) => ({
  value,
  label: APPOINTMENT_TYPE_LABELS[value],
}));

function minutesBetween(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return eh * 60 + em - (sh * 60 + sm);
}

type AppointmentFormProps = {
  mode: 'create' | 'edit';
  initial: AppointmentInput;
  onSubmit: (input: AppointmentInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

export function AppointmentForm({
  mode,
  initial,
  onSubmit,
  onDelete,
  onClose,
}: AppointmentFormProps) {
  const [input, setInput] = useState<AppointmentInput>(initial);
  const [errors, setErrors] = useState<AppointmentInputErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const today = todayKey();
  const quickDates: ChipOption<DateKey>[] = [
    { value: today, label: 'Today' },
    { value: addDaysToKey(today, 1), label: 'Tomorrow' },
  ];

  const apply = (next: AppointmentInput) => {
    setInput(next);
    if (submitted) {
      setErrors(validateAppointmentInput(next));
    }
  };

  const update = <K extends keyof AppointmentInput>(key: K, value: AppointmentInput[K]) => {
    apply({ ...input, [key]: value });
  };

  const changeStart = (startTime: string | null) => {
    if (!startTime) return;
    let endTime = input.endTime;
    if (endTime) {
      const duration = minutesBetween(input.startTime, endTime);
      endTime = duration > 0 ? addMinutesToTime(startTime, duration) : endTime;
    }
    apply({ ...input, startTime, endTime });
  };

  const save = () => {
    const nextErrors = validateAppointmentInput(input);
    setSubmitted(true);
    setErrors(nextErrors);
    if (hasAppointmentErrors(nextErrors)) return;
    onSubmit(input);
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete appointment?',
      message: `"${input.title.trim() || 'This appointment'}" will be removed.`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) onDelete?.();
  };

  return (
    <FormScreen
      title={mode === 'create' ? 'New appointment' : 'Edit appointment'}
      onClose={onClose}
      onSave={save}
      saveLabel={mode === 'create' ? 'Add appointment' : 'Save'}
    >
      <TextField
        label="Title"
        placeholder="Project kick-off"
        value={input.title}
        onChangeText={(text) => update('title', text)}
        error={errors.title}
        maxLength={APPOINTMENT_TITLE_MAX_LENGTH}
        autoFocus={mode === 'create'}
        returnKeyType="next"
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Type
        </AppText>
        <ChipSelect
          accessibilityLabel="Type"
          options={TYPE_OPTIONS}
          value={input.type}
          onChange={(value) => update('type', value)}
        />
      </View>

      <TextField
        label="With (optional)"
        placeholder="Name or company"
        value={input.withWhom}
        onChangeText={(text) => update('withWhom', text)}
        maxLength={80}
        returnKeyType="next"
      />

      <View style={styles.dateRow}>
        <DateTimeField
          mode="date"
          label="Date"
          value={input.date}
          onChange={(value) => update('date', value ?? today)}
          error={errors.date}
        />
        <View style={styles.quickDates}>
          <ChipSelect
            accessibilityLabel="Quick date"
            options={quickDates}
            value={input.date}
            onChange={(value) => update('date', value)}
          />
        </View>
      </View>

      <View style={styles.pair}>
        <DateTimeField
          mode="time"
          label="Start"
          value={input.startTime}
          onChange={changeStart}
          error={errors.startTime}
        />
        <DateTimeField
          mode="time"
          label="End (optional)"
          placeholder="No end time"
          value={input.endTime}
          onChange={(value) => update('endTime', value)}
          error={errors.endTime}
          clearable
        />
      </View>

      <TextField
        label="Location (optional)"
        placeholder="Address, clinic or video link"
        value={input.location}
        onChangeText={(text) => update('location', text)}
        maxLength={160}
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Reminder
        </AppText>
        <ChipSelect<ReminderOffset>
          accessibilityLabel="Reminder"
          options={REMINDER_OPTIONS}
          value={input.reminder}
          onChange={(value) => update('reminder', value)}
        />
      </View>

      <TextField
        label="Notes"
        placeholder="What to bring or prepare"
        value={input.notes}
        onChangeText={(text) => update('notes', text)}
        multiline
        minLines={3}
      />

      {mode === 'edit' && onDelete ? (
        <TextButton
          label="Delete appointment"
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  quickDates: {
    flex: 1,
    minHeight: sizes.control,
    justifyContent: 'center',
  },
  field: {
    gap: spacing.xs,
  },
  delete: {
    alignSelf: 'flex-start',
  },
});
