import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import {
  formatDateLabel,
  formatTime,
  fromDateKey,
  timeKeyToDate,
  toDateKey,
  toTimeKey,
} from '@/lib/dates';
import { cardSurface, hitSlopFor, iconSize, layout, radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { PrimaryButton } from './Buttons';
import type { DateTimeFieldProps } from './DateTimeField.types';
import { fieldStyles } from './dateTimeFieldStyles';

export function DateTimeField({
  mode,
  label,
  value,
  onChange,
  placeholder = 'Not set',
  error,
  clearable = false,
}: DateTimeFieldProps) {
  const { colors, isDark } = useTheme();
  const [iosOpen, setIosOpen] = useState(false);

  const current = value ? (mode === 'date' ? fromDateKey(value) : timeKeyToDate(value)) : new Date();
  const display = value ? (mode === 'date' ? formatDateLabel(value) : formatTime(value)) : placeholder;

  const pick = (date: Date) => onChange(mode === 'date' ? toDateKey(date) : toTimeKey(date));

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode,
        is24Hour: false,
        onChange: (event, date) => {
          if (event.type === 'set' && date) pick(date);
        },
      });
    } else {
      setIosOpen(true);
    }
  };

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${display}`}
          onPress={open}
          style={fieldStyles.press}
        >
          <MaterialIcons
            name={mode === 'date' ? 'event' : 'schedule'}
            size={iconSize.inline}
            color={colors.textSecondary}
          />
          <AppText
            numberOfLines={1}
            color={value ? 'textPrimary' : 'textSecondary'}
            style={fieldStyles.value}
          >
            {display}
          </AppText>
        </Pressable>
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
      {Platform.OS === 'ios' ? (
        <Modal
          visible={iosOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIosOpen(false)}
        >
          <View style={styles.overlay}>
            <Pressable
              accessibilityLabel="Close picker"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
              onPress={() => setIosOpen(false)}
            />
            <View style={[styles.sheet, cardSurface(colors, isDark)]}>
              <DateTimePicker
                value={current}
                mode={mode}
                display="spinner"
                themeVariant={isDark ? 'dark' : 'light'}
                onChange={(_event, date) => {
                  if (date) pick(date);
                }}
              />
              <PrimaryButton label="Done" onPress={() => setIosOpen(false)} />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: layout.screenPadding,
  },
  sheet: {
    borderRadius: radius.card,
    padding: layout.cardPadding,
    gap: spacing.md,
  },
});
