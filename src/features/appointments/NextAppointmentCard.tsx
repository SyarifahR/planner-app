import { MaterialIcons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { SwipeableRow } from '@/components/SwipeableRow';
import { deleteAppointmentWithUndo } from '@/features/undo/deleteWithUndo';
import { IconCircle } from '@/components/IconCircle';
import { formatDateLabel, formatTime } from '@/lib/dates';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { formatTimeRange, isAppointmentNow } from './appointmentLogic';
import { AppointmentRow } from './AppointmentRow';
import { APPOINTMENT_TYPE_ICONS, APPOINTMENT_TYPE_LABELS, Appointment } from './types';

type NextAppointmentCardProps = {
  next: Appointment;
  laterToday: Appointment[];
  now: Date;
  onOpen: (id: string) => void;
};

export function NextAppointmentCard({ next, laterToday, now, onOpen }: NextAppointmentCardProps) {
  const { colors } = useTheme();
  const happening = isAppointmentNow(next, now);
  const when = happening
    ? next.endTime
      ? `Until ${formatTime(next.endTime)}`
      : formatTime(next.startTime)
    : `${formatDateLabel(next.date, now)} · ${formatTimeRange(next.startTime, next.endTime)}`;
  const who = next.withWhom
    ? `With ${next.withWhom} · ${APPOINTMENT_TYPE_LABELS[next.type]}`
    : APPOINTMENT_TYPE_LABELS[next.type];

  return (
    <Card style={styles.card}>
      <View style={[styles.accent, { backgroundColor: colors.accent }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${happening ? 'Happening now: ' : 'Next: '}${next.title}, ${when}, ${who}${
          next.location ? `, at ${next.location}` : ''
        }`}
        accessibilityHint="Opens the appointment to edit"
        onPress={() => onOpen(next.id)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <IconCircle name={APPOINTMENT_TYPE_ICONS[next.type]} />
        <View style={styles.text}>
          <View style={styles.titleRow}>
            <AppText variant="h3" numberOfLines={1} style={styles.title}>
              {next.title}
            </AppText>
            {happening ? (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <AppText variant="caption" color="textOnPrimary">
                  Now
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {who}
          </AppText>
          <View style={styles.metaRow}>
            <MaterialIcons name="schedule" size={iconSize.meta} color={colors.textSecondary} />
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {when}
            </AppText>
          </View>
          {next.location ? (
            <View style={styles.metaRow}>
              <MaterialIcons name="place" size={iconSize.meta} color={colors.textSecondary} />
              <AppText
                variant="caption"
                color="textSecondary"
                numberOfLines={1}
                style={styles.flex}
              >
                {next.location}
              </AppText>
            </View>
          ) : null}
        </View>
        <MaterialIcons name="chevron-right" size={iconSize.list} color={colors.textSecondary} />
      </Pressable>

      {laterToday.length > 0 ? (
        <View style={styles.later}>
          <Divider />
          <AppText variant="label" color="textSecondary" style={styles.laterLabel}>
            Later today
          </AppText>
          {laterToday.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 ? <Divider inset={sizes.timeColumn + spacing.md} /> : null}
              <SwipeableRow
                label={item.title}
                onEdit={() => onOpen(item.id)}
                onDelete={() => deleteAppointmentWithUndo(item.id)}
              >
                <AppointmentRow appointment={item} onPress={() => onOpen(item.id)} />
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
    overflow: 'hidden',
    paddingLeft: spacing.lg + spacing.xs,
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: spacing.xs,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: sizes.rowMin,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs / 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
  later: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  laterLabel: {
    paddingTop: spacing.sm,
  },
});
