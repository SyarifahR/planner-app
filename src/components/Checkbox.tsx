import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { hitSlopFor, useTheme } from '@/theme';

const SIZE = 20;

type CheckboxProps = {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
};

export function Checkbox({ checked, onToggle, accessibilityLabel }: CheckboxProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={onToggle}
      hitSlop={hitSlopFor(SIZE)}
      style={[
        styles.box,
        {
          borderColor: colors.primary,
          backgroundColor: checked ? colors.primary : 'transparent',
        },
      ]}
    >
      {checked ? <MaterialIcons name="check" size={14} color={colors.textOnPrimary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: SIZE,
    height: SIZE,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
