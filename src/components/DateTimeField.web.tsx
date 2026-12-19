import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { hitSlopFor, iconSize, useTheme } from '@/theme';

import { AppText } from './AppText';
import type { DateTimeFieldProps } from './DateTimeField.types';
import { fieldStyles } from './dateTimeFieldStyles';

export function DateTimeField({
  mode,
  label,
  value,
  onChange,
  error,
  clearable = false,
}: DateTimeFieldProps) {
  const { colors, typography, isDark } = useTheme();

  return (
    <View style={fieldStyles.wrap}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      <View
        style={[
          fieldStyles.field,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: error ? colors.error : 'transparent',
          },
        ]}
      >
        <MaterialIcons
          name={mode === 'date' ? 'event' : 'schedule'}
          size={iconSize.inline}
          color={colors.textSecondary}
        />
        <input
          type={mode}
          aria-label={label}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value || null)}
          style={{
            flex: 1,
            minWidth: 0,
            height: 40,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            padding: 0,
            color: colors.textPrimary,
            fontFamily: typography.body.style.fontFamily,
            fontSize: typography.body.style.fontSize,
            colorScheme: isDark ? 'dark' : 'light',
          }}
        />
        {clearable && value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label.toLowerCase()}`}
            onPress={() => onChange(null)}
            hitSlop={hitSlopFor(iconSize.inline)}
          >
            <MaterialIcons name="close" size={iconSize.inline} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color="error">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
