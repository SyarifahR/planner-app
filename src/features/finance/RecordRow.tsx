import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconCircle } from '@/components/IconCircle';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { formatRM } from './moneyLogic';
import { categoryInfo, MoneyRecord, PAYMENT_LABELS } from './types';

type RecordRowProps = {
  record: MoneyRecord;
  onPress: (id: string) => void;
};

export function RecordRow({ record, onPress }: RecordRowProps) {
  const { colors } = useTheme();
  const category = categoryInfo(record.category);
  const title = record.merchant || category.label;
  const isIncome = record.kind === 'income';
  const amount = formatRM(isIncome ? record.amountCents : -record.amountCents, { sign: true });
  const details = [
    record.merchant ? category.label : null,
    PAYMENT_LABELS[record.payment],
    record.note || null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isIncome ? 'Income' : 'Expense'}: ${title}, ${formatRM(record.amountCents)}, ${details}${record.receiptRef ? ', has receipt' : ''}`}
      accessibilityHint="Opens it to edit"
      onPress={() => onPress(record.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconCircle name={category.icon} />
      <View style={styles.text}>
        <AppText variant="h3" numberOfLines={1}>
          {title}
        </AppText>
        <View style={styles.meta}>
          {record.receiptRef ? (
            <MaterialIcons name="receipt" size={iconSize.meta} color={colors.textSecondary} />
          ) : null}
          <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
            {details}
          </AppText>
        </View>
      </View>
      <AppText variant="h3" color={isIncome ? 'success' : 'textPrimary'} numberOfLines={1}>
        {amount}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.rowMin + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
