import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { currentStreak, isDoneOn } from '@/features/habits/habitLogic';
import type { Habit } from '@/features/habits/types';
import type { DateKey } from '@/lib/dates';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

const BUBBLE = sizes.avatar;
const SLOT = 60;
const BADGE = 16;

type HabitBubblesProps = {
  habits: Habit[];
  today: DateKey;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
};

export function HabitBubbles({ habits, today, onToggle, onOpen }: HabitBubblesProps) {
  const { colors } = useTheme();
  return (
    <Card padded={false}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        {habits.map((habit) => {
          const done = isDoneOn(habit, today);
          const streak = currentStreak(habit.doneDates, today);
          return (
            <Pressable
              key={habit.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${habit.name}${streak > 0 ? `, ${streak}-day streak` : ''}`}
              accessibilityHint="Marks it done today. Long press to edit"
              accessibilityActions={[{ name: 'longpress', label: 'Edit habit' }]}
              onAccessibilityAction={(event) => {
                if (event.nativeEvent.actionName === 'longpress') onOpen(habit.id);
              }}
              onPress={() => onToggle(habit.id)}
              onLongPress={() => onOpen(habit.id)}
              style={({ pressed }) => [styles.slot, pressed && styles.pressed]}
            >
              <View
                style={[
                  styles.bubble,
                  done
                    ? { backgroundColor: colors.primary }
                    : { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                ]}
              >
                <MaterialIcons
                  name={done ? 'check' : habit.icon}
                  size={iconSize.list}
                  color={done ? colors.textOnPrimary : colors.primary}
                />
                {streak > 0 ? (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: colors.surface, borderColor: colors.primary },
                    ]}
                  >
                    <AppText variant="caption" color="primary" style={styles.badgeText}>
                      {streak}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <AppText
                variant="caption"
                color={done ? 'textSecondary' : 'textPrimary'}
                numberOfLines={1}
                style={styles.name}
              >
                {habit.name}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </Card>
  );
}

const styles = StyleSheet.create({
  strip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  slot: {
    width: SLOT,
    alignItems: 'center',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
  bubble: {
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: BUBBLE / 2,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.sm,
    minWidth: BADGE,
    height: BADGE,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    lineHeight: BADGE - 2,
  },
  name: {
    width: SLOT,
    textAlign: 'center',
  },
});
