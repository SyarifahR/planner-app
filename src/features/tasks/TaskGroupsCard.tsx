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

export type TaskGroup = {
  key: string;
  label?: string;
  tasks: Task[];
  overdue?: boolean;
  showDate?: boolean;
};

type TaskGroupsCardProps = {
  groups: TaskGroup[];
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
};

const ROW_INSET = 20 + spacing.lg;

export function TaskGroupsCard({ groups, onToggle, onOpen }: TaskGroupsCardProps) {
  const visible = groups.filter((group) => group.tasks.length > 0);
  return (
    <Card style={styles.card}>
      {visible.map((group, groupIndex) => (
        <Fragment key={group.key}>
          {groupIndex > 0 ? <Divider /> : null}
          <View>
            {group.label ? (
              <AppText
                variant="label"
                color={group.overdue ? 'error' : 'textSecondary'}
                style={styles.groupLabel}
              >
                {group.label}
              </AppText>
            ) : null}
            {group.tasks.map((task, index) => (
              <Fragment key={task.id}>
                {index > 0 ? <Divider inset={ROW_INSET} /> : null}
                <SwipeableRow
                  label={task.title}
                  onEdit={() => onOpen(task.id)}
                  onDelete={() => deleteTaskWithUndo(task.id)}
                >
                  <TaskRow
                    task={task}
                    overdue={group.overdue}
                    showDate={group.showDate}
                    onToggle={() => onToggle(task.id)}
                    onPress={() => onOpen(task.id)}
                  />
                </SwipeableRow>
              </Fragment>
            ))}
          </View>
        </Fragment>
      ))}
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
