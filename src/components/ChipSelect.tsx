import { Pressable, StyleSheet, View } from 'react-native';

import { radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
};

type ChipSelectProps<T extends string> = {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

export function ChipSelect<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
}: ChipSelectProps<T>) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, disabled && styles.disabled]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, disabled }}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: 8, bottom: 8 }}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? colors.primary : colors.surfaceMuted,
              },
            ]}
          >
            <AppText variant="label" color={selected ? 'textOnPrimary' : 'textSecondary'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: sizes.chip,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
