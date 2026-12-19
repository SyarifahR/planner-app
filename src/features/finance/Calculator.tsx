import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { FormScreen } from '@/components/FormScreen';
import type { IconName } from '@/components/IconCircle';
import { iconSize, radius, spacing, useTheme } from '@/theme';

import {
  amountFromResult,
  CalcKey,
  CalcState,
  divisionByZero,
  evaluate,
  formatExpression,
  formatNumber,
  INITIAL_CALC,
  isOperator,
  keyFromKeyboard,
  press,
} from './calculatorLogic';
import { formatRM, parseAmount } from './moneyLogic';

const KEY_HEIGHT = 52;

const ROWS: CalcKey[][] = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

const KEY_LABELS: Partial<Record<CalcKey, string>> = {
  C: 'Clear',
  '⌫': 'Delete',
  '%': 'Percent',
  '÷': 'Divide',
  '×': 'Multiply',
  '−': 'Minus',
  '+': 'Plus',
  '=': 'Equals',
  '.': 'Decimal point',
};

const KEY_ICONS: Partial<Record<CalcKey, IconName>> = {
  '+': 'add',
  '−': 'remove',
  '×': 'close',
  '%': 'percent',
  '⌫': 'backspace',
  '=': 'drag-handle',
};

const DIVIDE_DOT = 4;
const DIVIDE_BAR = 14;

function KeyFace({ value, color }: { value: CalcKey; color: string }) {
  if (value === '÷') {
    return (
      <View style={styles.divide}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <View style={[styles.bar, { backgroundColor: color }]} />
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
    );
  }
  const icon = KEY_ICONS[value];
  if (icon) return <MaterialIcons name={icon} size={iconSize.fab} color={color} />;
  return (
    <AppText variant="h2" style={{ color }}>
      {value}
    </AppText>
  );
}

type CalculatorProps = {
  onClose: () => void;
  onUseAmount: (amount: string) => void;
};

export function Calculator({ onClose, onUseAmount }: CalculatorProps) {
  const { colors } = useTheme();
  const [state, setState] = useState<CalcState>(INITIAL_CALC);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      const key = keyFromKeyboard(event.key);
      if (!key) return;
      event.preventDefault();
      setState((current) => press(current, key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const result = evaluate(state.expr);
  const amount = amountFromResult(state);
  const hasOperator = [...state.expr].some(isOperator);
  const error = divisionByZero(state.expr)
    ? 'Can’t divide by 0'
    : result !== null && result < 0
      ? 'Amounts can’t be below 0'
      : null;

  const display = state.expr === '' ? '0' : formatExpression(state.expr);
  const preview =
    error ??
    (hasOperator && result !== null && !state.evaluated ? `= ${formatNumber(result)}` : ' ');

  return (
    <FormScreen title="Calculator" onClose={onClose}>
      <Card style={styles.display}>
        <AppText
          variant="caption"
          color={error ? 'error' : 'textSecondary'}
          accessibilityLiveRegion="polite"
          style={styles.right}
          numberOfLines={1}
        >
          {preview}
        </AppText>
        <AppText
          variant="display"
          accessibilityLabel={`Calculator shows ${display}`}
          style={styles.right}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {display}
        </AppText>
      </Card>

      <View style={styles.pad}>
        {ROWS.map((row) => (
          <View key={row.join('')} style={styles.row}>
            {row.map((key) => {
              const operator = isOperator(key) || key === '%';
              const equals = key === '=';
              const utility = key === 'C' || key === '⌫';
              const background = equals
                ? colors.primary
                : operator
                  ? colors.primaryLight
                  : utility
                    ? colors.surfaceMuted
                    : colors.surface;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={KEY_LABELS[key] ?? key}
                  onPress={() => setState((current) => press(current, key))}
                  style={({ pressed }) => [
                    styles.key,
                    key === '0' && styles.wide,
                    { backgroundColor: background, borderColor: colors.border },
                    pressed && styles.pressed,
                  ]}
                >
                  <KeyFace
                    value={key}
                    color={
                      equals ? colors.textOnPrimary : operator ? colors.primary : colors.textPrimary
                    }
                  />
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <PrimaryButton
        label={amount ? `Use ${formatRM(parseAmount(amount) ?? 0)} as amount` : 'Use as amount'}
        icon="check"
        accessibilityLabel={
          amount
            ? `Use ${formatRM(parseAmount(amount) ?? 0)} as the amount`
            : 'Use as amount, enter a number first'
        }
        onPress={() => {
          if (amount) onUseAmount(amount);
        }}
        style={amount ? undefined : styles.disabled}
      />
      <AppText variant="caption" color="textSecondary">
        The result is rounded to the nearest sen and filled into a new or open record.
      </AppText>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  display: {
    gap: spacing.xs,
    minHeight: 96,
    justifyContent: 'flex-end',
  },
  right: {
    textAlign: 'right',
  },
  pad: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  key: {
    flex: 1,
    height: KEY_HEIGHT,
    borderRadius: radius.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wide: {
    flex: 2.1,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
  divide: {
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    width: DIVIDE_DOT,
    height: DIVIDE_DOT,
    borderRadius: DIVIDE_DOT / 2,
  },
  bar: {
    width: DIVIDE_BAR,
    height: 2,
    borderRadius: 1,
  },
});
