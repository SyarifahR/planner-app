import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { SwipeableRow } from '@/components/SwipeableRow';
import { deleteTaskWithUndo } from '@/features/undo/deleteWithUndo';
import { spacing } from '@/theme';

import { TaskRow } from './TaskRow';
import type { Task } from './types';

type TodayTasksCardProps = {
  overdue: Task[];
  today: Task[];
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
};

const ROW_INSET = 20 + spacing.lg;

export function TodayTasksCard({ overdue, today, onToggle, onOpen }: TodayTasksCardProps) {
  return (
    <Card style={styles.card}>
      {overdue.length > 0 ? (
        <View>
          <AppText variant="label" color="error" style={styles.groupLabel}>
            Overdue
          </AppText>
          {overdue.map((task, index) => (
            <Fragment key={task.id}>
              {index > 0 ? <Divider inset={ROW_INSET} /> : null}
              <SwipeableRow
                label={task.title}
                onEdit={() => onOpen(task.id)}
                onDelete={() => deleteTaskWithUndo(task.id)}
              >
                <TaskRow
                  task={task}
                  overdue
                  onToggle={() => onToggle(task.id)}
                  onPress={() => onOpen(task.id)}
                />
              </SwipeableRow>
            </Fragment>
          ))}
        </View>
      ) : null}
      {overdue.length > 0 && today.length > 0 ? <Divider /> : null}
      {today.length > 0 ? (
        <View>
          {overdue.length > 0 ? (
            <AppText variant="label" color="textSecondary" style={styles.groupLabel}>
              Today
            </AppText>
          ) : null}
          {today.map((task, index) => (
            <Fragment key={task.id}>
              {index > 0 ? <Divider inset={ROW_INSET} /> : null}
              <SwipeableRow
                label={task.title}
                onEdit={() => onOpen(task.id)}
                onDelete={() => deleteTaskWithUndo(task.id)}
              >
                <TaskRow
                  task={task}
                  onToggle={() => onToggle(task.id)}
                  onPress={() => onOpen(task.id)}
                />
              </SwipeableRow>
            </Fragment>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  groupLabel: {
    paddingTop: spacing.xs,
  },
});
