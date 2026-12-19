import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { formatTime } from '@/lib/dates';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { APPOINTMENT_TYPE_ICONS, APPOINTMENT_TYPE_LABELS, Appointment } from './types';

type AppointmentRowProps = {
  appointment: Appointment;
  onPress: () => void;
};

export function AppointmentRow({ appointment, onPress }: AppointmentRowProps) {
  const { colors } = useTheme();
  const detail = [appointment.withWhom, appointment.location].filter(Boolean).join(' · ');
  const subtitle = detail || APPOINTMENT_TYPE_LABELS[appointment.type];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${appointment.title}, ${formatTime(appointment.startTime)}, ${subtitle}`}
      accessibilityHint="Opens the appointment to edit"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <AppText variant="caption" color="textSecondary" style={styles.time}>
        {formatTime(appointment.startTime)}
      </AppText>
      <View style={styles.icon}>
        <MaterialIcons
          name={APPOINTMENT_TYPE_ICONS[appointment.type]}
          size={iconSize.inline}
          color={colors.accent}
        />
      </View>
      <View style={styles.text}>
        <AppText variant="body" numberOfLines={1}>
          {appointment.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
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
  pressed: {
    opacity: 0.6,
  },
  time: {
    width: sizes.timeColumn,
    marginRight: -spacing.xs,
  },
  icon: {
    width: 20,
    alignItems: 'center',
  },
  text: {
    flex: 1,
  },
});
