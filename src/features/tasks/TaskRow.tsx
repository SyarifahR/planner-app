import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Checkbox } from '@/components/Checkbox';
import { formatDateLabel, formatTime } from '@/lib/dates';
import { ColorToken, sizes, spacing, useTheme } from '@/theme';

import { CATEGORY_LABELS, PRIORITY_LABELS, Task, TaskPriority } from './types';

const PRIORITY_COLOR: Record<TaskPriority, ColorToken> = {
  high: 'error',
  medium: 'warning',
  low: 'textSecondary',
};

type TaskRowProps = {
  task: Task;
  overdue?: boolean;
  showDate?: boolean;
  timeColumn?: boolean;
  onToggle: () => void;
  onPress: () => void;
};

export function TaskRow({
  task,
  overdue = false,
  showDate = false,
  timeColumn = false,
  onToggle,
  onPress,
}: TaskRowProps) {
  const { colors } = useTheme();
  const when = task.time ? formatTime(task.time) : 'Any time';
  const meta = timeColumn
    ? `Task · ${CATEGORY_LABELS[task.category]}`
    : overdue || showDate
      ? `${formatDateLabel(task.date)} · ${when}`
      : `${when} · ${CATEGORY_LABELS[task.category]}`;

  return (
    <View style={styles.row}>
      {timeColumn ? (
        <AppText variant="caption" color="textSecondary" style={styles.time}>
          {when}
        </AppText>
      ) : null}
      <Checkbox
        checked={task.completed}
        onToggle={onToggle}
        accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'not done' : 'done'}`}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${task.title}, ${meta}, ${PRIORITY_LABELS[task.priority]} priority`}
        accessibilityHint="Opens the task to edit"
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <AppText
            variant="h3"
            numberOfLines={1}
            color={task.completed ? 'textSecondary' : 'textPrimary'}
            style={task.completed && styles.done}
          >
            {task.title}
          </AppText>
          <AppText variant="caption" color={overdue ? 'error' : 'textSecondary'} numberOfLines={1}>
            {meta}
          </AppText>
        </View>
        <View
          style={[styles.priority, { backgroundColor: colors[PRIORITY_COLOR[task.priority]] }]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.6,
  },
  time: {
    width: sizes.timeColumn,
    marginRight: -spacing.xs,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  done: {
    textDecorationLine: 'line-through',
  },
  priority: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
