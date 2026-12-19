import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { hitSlopFor, iconSize, radius, useTheme } from '@/theme';

import type { IconName } from './IconCircle';

const SIZE = 36;

type HeaderIconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  onGradient?: boolean;
};

export function HeaderIconButton({
  icon,
  accessibilityLabel,
  onPress,
  onGradient = true,
}: HeaderIconButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={hitSlopFor(SIZE)}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.backdrop }]}
    >
      <MaterialIcons
        name={icon}
        size={iconSize.list}
        color={onGradient ? colors.textOnGradient : colors.textPrimary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
