import { MaterialIcons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Checkbox } from '@/components/Checkbox';
import { Divider } from '@/components/Divider';
import { SwipeableRow } from '@/components/SwipeableRow';
import { deleteHabitWithUndo } from '@/features/undo/deleteWithUndo';
import type { DateKey } from '@/lib/dates';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { currentStreak, isDoneOn } from './habitLogic';
import type { Habit } from './types';

type TodayHabitsCardProps = {
  habits: Habit[];
  today: DateKey;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
};

export function TodayHabitsCard({ habits, today, onToggle, onOpen }: TodayHabitsCardProps) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {habits.map((habit, index) => {
        const done = isDoneOn(habit, today);
        const streak = currentStreak(habit.doneDates, today);
        return (
          <Fragment key={habit.id}>
            {index > 0 ? <Divider inset={20 + spacing.lg} /> : null}
            <SwipeableRow
              label={habit.name}
              onEdit={() => onOpen(habit.id)}
              onDelete={() => deleteHabitWithUndo(habit.id)}
            >
              <View style={styles.row}>
                <Checkbox
                  checked={done}
                  onToggle={() => onToggle(habit.id)}
                  accessibilityLabel={`Mark ${habit.name} as ${done ? 'not done' : 'done'} today`}
                />
                <MaterialIcons name={habit.icon} size={iconSize.inline} color={colors.accent} />
                <AppText
                  style={styles.name}
                  numberOfLines={1}
                  color={done ? 'textSecondary' : 'textPrimary'}
                  onPress={() => onToggle(habit.id)}
                >
                  {habit.name}
                </AppText>
                {streak > 0 ? (
                  <View
                    style={styles.streak}
                    accessible
                    accessibilityLabel={`${streak}-day streak`}
                  >
                    <MaterialIcons
                      name="local-fire-department"
                      size={iconSize.meta}
                      color={colors.accent}
                    />
                    <AppText variant="caption" color="textSecondary">
                      {streak}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </SwipeableRow>
          </Fragment>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xs,
  },
  name: {
    flex: 1,
    marginLeft: -spacing.xs,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
});
