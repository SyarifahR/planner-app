import { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { noFocusOutline } from '@/lib/web';
import { radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';

export type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  minLines?: number;
};

export function TextField({
  label,
  error,
  minLines,
  multiline,
  style,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const body = typography.body;
  const minHeight = multiline
    ? Math.max(sizes.control, (minLines ?? 3) * body.style.lineHeight + spacing.lg * 2)
    : sizes.control;

  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      ) : null}
      <TextInput
        multiline={multiline}
        placeholderTextColor={colors.textSecondary}
        maxFontSizeMultiplier={body.maxFontSizeMultiplier}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...rest}
        style={[
          styles.input,
          body.style,
          noFocusOutline,
          {
            minHeight,
            color: colors.textPrimary,
            backgroundColor: colors.surfaceMuted,
            borderColor: error ? colors.error : focused ? colors.primary : 'transparent',
          },
          multiline && styles.multiline,
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  input: {
    borderRadius: radius.control,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
  },
  multiline: {
    paddingVertical: spacing.lg,
    textAlignVertical: 'top',
  },
});
