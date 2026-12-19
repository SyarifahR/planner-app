import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { IconCircle } from '@/components/IconCircle';
import { isSampleId } from '@/features/sample/sampleData';
import { confirmAction } from '@/lib/confirm';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { clearAllData, countLabel, DataCounts } from '@/store/clearData';
import { useHabitsStore } from '@/store/habitsStore';
import { useMoneyStore } from '@/store/moneyStore';
import { loadSampleData, removeSampleData } from '@/store/sampleData';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { spacing } from '@/theme';

export function DataSettingsCard() {
  const counts: DataCounts = {
    tasks: useTasksStore((s) => s.tasks.length),
    todos: useTodosStore((s) => s.todos.length),
    appointments: useAppointmentsStore((s) => s.appointments.length),
    habits: useHabitsStore((s) => s.habits.length),
    records: useMoneyStore((s) => s.records.length),
  };
  const sampleCount = [
    useTasksStore((s) => s.tasks),
    useTodosStore((s) => s.todos),
    useAppointmentsStore((s) => s.appointments),
    useHabitsStore((s) => s.habits),
    useMoneyStore((s) => s.records),
  ].reduce((sum, list) => sum + list.filter((item) => isSampleId(item.id)).length, 0);
  const summary = countLabel(counts);
  const empty = Object.values(counts).every((count) => count === 0);

  const clear = async () => {
    const confirmed = await confirmAction({
      title: 'Clear all data?',
      message: `This deletes ${summary.replaceAll(' · ', ', ')} with their reminders and receipt images from this device. It can’t be undone. Your appearance and weather location stay.`,
      confirmLabel: 'Clear all',
      destructive: true,
    });
    if (confirmed) clearAllData();
  };

  return (
    <Card style={styles.card}>
      <AppText variant="h3">Your data</AppText>
      <View style={styles.row}>
        <IconCircle name="smartphone" />
        <View style={styles.text}>
          <AppText variant="body">Saved on this device only</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {summary}
          </AppText>
        </View>
      </View>
      <View style={styles.row}>
        <IconCircle name="auto-awesome" />
        <View style={styles.text}>
          <AppText variant="body">Sample data</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {sampleCount > 0
              ? `${sampleCount} sample items added. Your own items are kept.`
              : 'Try every screen with example tasks, appointments, habits and money records.'}
          </AppText>
        </View>
      </View>
      <View style={styles.actions}>
        <TextButton
          label={sampleCount > 0 ? 'Reload sample data' : 'Add sample data'}
          icon="add-circle-outline"
          onPress={() => loadSampleData()}
        />
        {sampleCount > 0 ? (
          <TextButton
            label="Remove sample"
            icon="remove-circle-outline"
            tone="textSecondary"
            onPress={removeSampleData}
          />
        ) : null}
      </View>
      {empty ? null : (
        <TextButton
          label="Clear all data"
          icon="delete-forever"
          tone="error"
          onPress={clear}
          style={styles.button}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.lg,
  },
  button: {
    alignSelf: 'flex-start',
  },
});
