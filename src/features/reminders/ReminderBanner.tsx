import { MaterialIcons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Divider } from '@/components/Divider';
import type { IconName } from '@/components/IconCircle';
import { hitSlopFor, iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { relativeLabel, Reminder, ReminderKind } from './reminderLogic';

const KIND_ICONS: Record<ReminderKind, IconName> = {
  task: 'notifications-active',
  appointment: 'event',
  habit: 'repeat',
  todo: 'checklist',
};

const MAX_SHOWN = 3;

type ReminderBannerProps = {
  reminders: Reminder[];
  now: Date;
  onOpen: (reminder: Reminder) => void;
  onDismiss: (reminder: Reminder) => void;
};

export function ReminderBanner({ reminders, now, onOpen, onDismiss }: ReminderBannerProps) {
  const { colors } = useTheme();
  if (reminders.length === 0) return null;
  const shown = reminders.slice(0, MAX_SHOWN);
  const hidden = reminders.length - shown.length;

  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, { backgroundColor: colors.primaryLight, borderColor: colors.accent }]}
    >
      {shown.map((reminder, index) => {
        const when = relativeLabel(reminder, now.getTime());
        return (
          <Fragment key={reminder.fireKey}>
            {index > 0 ? <Divider inset={iconSize.list + spacing.lg} /> : null}
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Reminder: ${reminder.title}, ${when}`}
                accessibilityHint="Opens it"
                onPress={() => onOpen(reminder)}
                style={({ pressed }) => [styles.body, pressed && styles.pressed]}
              >
                <MaterialIcons
                  name={KIND_ICONS[reminder.kind]}
                  size={iconSize.list}
                  color={colors.primary}
                />
                <View style={styles.text}>
                  <AppText variant="h3" numberOfLines={1}>
                    {reminder.title}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                    {when}
                  </AppText>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Dismiss reminder for ${reminder.title}`}
                onPress={() => onDismiss(reminder)}
                hitSlop={hitSlopFor(iconSize.inline)}
              >
                <MaterialIcons name="close" size={iconSize.inline} color={colors.textSecondary} />
              </Pressable>
            </View>
          </Fragment>
        );
      })}
      {hidden > 0 ? (
        <AppText variant="caption" color="textSecondary" style={styles.more}>
          +{hidden} more
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.card,
    borderLeftWidth: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
  },
  more: {
    paddingBottom: spacing.sm,
    paddingLeft: iconSize.list + spacing.lg,
  },
});
