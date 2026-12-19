import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { ColorToken, iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import type { IconName } from './IconCircle';

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

type PrimaryButtonProps = ButtonProps & {
  tone?: Extract<ColorToken, 'primary' | 'error'>;
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  style,
  accessibilityLabel,
  tone = 'primary',
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  const fill = tone === 'primary' ? colors.primary : colors.error;
  const pressedFill = tone === 'primary' ? colors.primaryPressed : colors.error;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: pressed ? pressedFill : fill },
        pressed && tone === 'error' && styles.pressed,
        style,
      ]}
    >
      {icon ? (
        <MaterialIcons name={icon} size={iconSize.inline} color={colors.textOnPrimary} />
      ) : null}
      <AppText variant="button" color="textOnPrimary">
        {label}
      </AppText>
    </Pressable>
  );
}

type TextButtonProps = ButtonProps & {
  tone?: Extract<ColorToken, 'primary' | 'error' | 'textSecondary'>;
};

export function TextButton({
  label,
  onPress,
  icon,
  style,
  accessibilityLabel,
  tone = 'primary',
}: TextButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles.text, pressed && styles.pressed, style]}
    >
      {icon ? <MaterialIcons name={icon} size={iconSize.inline} color={colors[tone]} /> : null}
      <AppText variant="button" color={tone}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.control,
    borderRadius: radius.control,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  text: {
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    opacity: 0.6,
  },
});
