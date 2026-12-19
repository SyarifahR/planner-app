import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/IconCircle';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { HABIT_ICONS } from './types';

const CELL = 40;

type HabitIconPickerProps = {
  value: IconName;
  onChange: (icon: IconName) => void;
};

export function HabitIconPicker({ value, onChange }: HabitIconPickerProps) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Icon" style={styles.grid}>
      {HABIT_ICONS.map(({ icon, label }) => {
        const selected = icon === value;
        return (
          <Pressable
            key={icon}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(icon)}
            hitSlop={(sizes.hitTarget - CELL) / 2}
            style={[
              styles.cell,
              { backgroundColor: selected ? colors.primary : colors.surfaceMuted },
            ]}
          >
            <MaterialIcons
              name={icon}
              size={iconSize.list}
              color={selected ? colors.textOnPrimary : colors.primary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
