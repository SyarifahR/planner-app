import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { SwipeableRow } from '@/components/SwipeableRow';
import { AppointmentRow } from '@/features/appointments/AppointmentRow';
import { TaskRow } from '@/features/tasks/TaskRow';
import { deleteAppointmentWithUndo, deleteTaskWithUndo } from '@/features/undo/deleteWithUndo';
import { layout, sizes, spacing } from '@/theme';

import type { AgendaItem } from './calendarLogic';

type AgendaCardProps = {
  items: AgendaItem[];
  emptyText?: string;
  onToggleTask: (id: string) => void;
  onOpenTask: (id: string) => void;
  onOpenAppointment: (id: string) => void;
};

export function AgendaCard({
  items,
  emptyText = 'Nothing planned. Tap + to add something.',
  onToggleTask,
  onOpenTask,
  onOpenAppointment,
}: AgendaCardProps) {
  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        {items.length === 0 ? (
          <AppText variant="bodySmall" color="textSecondary" style={styles.empty}>
            {emptyText}
          </AppText>
        ) : (
          items.map((item, index) => (
            <Fragment key={item.key}>
              {index > 0 ? <Divider inset={sizes.timeColumn + spacing.md} /> : null}
              {item.kind === 'appointment' ? (
                <SwipeableRow
                  label={item.appointment.title}
                  onEdit={() => onOpenAppointment(item.appointment.id)}
                  onDelete={() => deleteAppointmentWithUndo(item.appointment.id)}
                >
                  <AppointmentRow
                    appointment={item.appointment}
                    onPress={() => onOpenAppointment(item.appointment.id)}
                  />
                </SwipeableRow>
              ) : (
                <SwipeableRow
                  label={item.task.title}
                  onEdit={() => onOpenTask(item.task.id)}
                  onDelete={() => deleteTaskWithUndo(item.task.id)}
                >
                  <TaskRow
                    task={item.task}
                    timeColumn
                    onToggle={() => onToggleTask(item.task.id)}
                    onPress={() => onOpenTask(item.task.id)}
                  />
                </SwipeableRow>
              )}
            </Fragment>
          ))
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  card: {
    paddingVertical: spacing.xs,
  },
  empty: {
    paddingVertical: spacing.md,
  },
});
