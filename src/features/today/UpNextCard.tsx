import { MaterialIcons } from '@expo/vector-icons';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Checkbox } from '@/components/Checkbox';
import { Divider } from '@/components/Divider';
import { APPOINTMENT_TYPE_LABELS } from '@/features/appointments/types';
import { CATEGORY_LABELS } from '@/features/tasks/types';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { UpNextItem, whenLabel } from './dashboardLogic';

export const UP_NEXT_PREVIEW = 4;
const WHEN_WIDTH = 68;
const MARKER = 20;

type UpNextCardProps = {
  items: UpNextItem[];
  now: Date;
  onToggleTask: (id: string) => void;
  onOpenTask: (id: string) => void;
  onOpenAppointment: (id: string) => void;
};

function detailOf(item: UpNextItem): string {
  if (item.kind === 'task') return `Task · ${CATEGORY_LABELS[item.task.category]}`;
  const { withWhom, type, location } = item.appointment;
  return [withWhom ? `With ${withWhom}` : APPOINTMENT_TYPE_LABELS[type], location]
    .filter(Boolean)
    .join(' · ');
}

export function UpNextCard({
  items,
  now,
  onToggleTask,
  onOpenTask,
  onOpenAppointment,
}: UpNextCardProps) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, UP_NEXT_PREVIEW);
  const hidden = items.length - shown.length;

  if (items.length === 0) {
    return (
      <Card style={styles.empty}>
        <MaterialIcons name="event-available" size={iconSize.list} color={colors.accent} />
        <AppText variant="bodySmall" color="textSecondary" style={styles.flex}>
          Nothing coming up. Tap + to plan a task or appointment.
        </AppText>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      {shown.map((item, index) => {
        const when = whenLabel(item, now);
        const title = item.kind === 'task' ? item.task.title : item.appointment.title;
        const detail = detailOf(item);
        const open =
          item.kind === 'task'
            ? () => onOpenTask(item.task.id)
            : () => onOpenAppointment(item.appointment.id);
        const whenText = [when.primary, when.secondary].filter(Boolean).join(', ');
        return (
          <Fragment key={item.key}>
            {index > 0 ? <Divider inset={WHEN_WIDTH + spacing.md} /> : null}
            <View style={styles.row}>
              <View style={styles.when}>
                <AppText
                  variant="label"
                  color={when.late ? 'error' : when.now ? 'primary' : 'textPrimary'}
                  numberOfLines={1}
                >
                  {when.primary}
                </AppText>
                {when.secondary ? (
                  <AppText
                    variant="caption"
                    color={when.late ? 'error' : 'textSecondary'}
                    numberOfLines={1}
                  >
                    {when.secondary}
                  </AppText>
                ) : null}
              </View>
              {item.kind === 'task' ? (
                <Checkbox
                  checked={item.task.completed}
                  onToggle={() => onToggleTask(item.task.id)}
                  accessibilityLabel={`Mark ${title} as done`}
                />
              ) : (
                <View style={[styles.marker, { backgroundColor: colors.primaryLight }]}>
                  <MaterialIcons name="event" size={iconSize.meta} color={colors.primary} />
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.kind === 'task' ? 'Task' : 'Appointment'}: ${title}, ${whenText}, ${detail}`}
                accessibilityHint={`Opens the ${item.kind} to edit`}
                onPress={open}
                style={({ pressed }) => [styles.body, pressed && styles.pressed]}
              >
                <AppText variant="h3" numberOfLines={1}>
                  {title}
                </AppText>
                <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                  {detail}
                </AppText>
              </Pressable>
            </View>
          </Fragment>
        );
      })}
      {hidden > 0 || expanded ? (
        <View style={styles.footer}>
          <TextButton
            label={expanded ? 'Show less' : `Show ${hidden} more`}
            icon={expanded ? 'expand-less' : 'expand-more'}
            onPress={() => setExpanded((value) => !value)}
          />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  when: {
    width: WHEN_WIDTH,
  },
  marker: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: spacing.xxs,
  },
  pressed: {
    opacity: 0.6,
  },
  footer: {
    alignItems: 'flex-start',
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.xs,
  },
});
