import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { ChipOption, ChipSelect } from '@/components/ChipSelect';
import { DateTimeField } from '@/components/DateTimeField';
import { FormScreen } from '@/components/FormScreen';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { TextField } from '@/components/TextField';
import { confirmAction } from '@/lib/confirm';
import { addDaysToKey, DateKey, todayKey } from '@/lib/dates';
import { useMoneyDraftStore } from '@/store/moneyDraftStore';
import { hitSlopFor, iconSize, radius, spacing, useTheme } from '@/theme';

import {
  hasErrors,
  MERCHANT_MAX_LENGTH,
  MoneyInputErrors,
  NOTE_MAX_LENGTH,
  validateRecordInput,
  withKind,
} from './moneyLogic';
import { ReceiptField } from './ReceiptField';
import { deleteReceiptImage } from './receipts/receiptStorage';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_IDS,
  INCOME_CATEGORIES,
  INCOME_CATEGORY_IDS,
  MoneyCategory,
  MoneyKind,
  MoneyRecordInput,
  PAYMENT_IDS,
  PAYMENT_LABELS,
  PaymentMethod,
} from './types';

const KIND_OPTIONS: SegmentOption<MoneyKind>[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

const EXPENSE_OPTIONS: ChipOption<MoneyCategory>[] = EXPENSE_CATEGORY_IDS.map((value) => ({
  value,
  label: EXPENSE_CATEGORIES[value].label,
}));

const INCOME_OPTIONS: ChipOption<MoneyCategory>[] = INCOME_CATEGORY_IDS.map((value) => ({
  value,
  label: INCOME_CATEGORIES[value].label,
}));

const PAYMENT_OPTIONS: ChipOption<PaymentMethod>[] = PAYMENT_IDS.map((value) => ({
  value,
  label: PAYMENT_LABELS[value],
}));

type RecordFormProps = {
  mode: 'create' | 'edit';
  initial: MoneyRecordInput;
  persistedRef: string | null;
  notice?: string;
  onSubmit: (input: MoneyRecordInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

export function RecordForm({
  mode,
  initial,
  persistedRef,
  notice,
  onSubmit,
  onDelete,
  onClose,
}: RecordFormProps) {
  const { colors } = useTheme();
  const [input, setInput] = useState<MoneyRecordInput>(() => {
    const pending = useMoneyDraftStore.getState().pendingAmount;
    return pending === null ? initial : { ...initial, amount: pending };
  });
  const [submitted, setSubmitted] = useState(false);
  const errors: MoneyInputErrors = submitted ? validateRecordInput(input) : {};
  const createdRefs = useRef(
    new Set<string>(
      initial.receiptRef && initial.receiptRef !== persistedRef ? [initial.receiptRef] : [],
    ),
  );

  const discardCreated = (keep: string | null) => {
    createdRefs.current.forEach((ref) => {
      if (ref !== keep) deleteReceiptImage(ref).catch(() => undefined);
    });
    createdRefs.current.clear();
  };

  const close = () => {
    discardCreated(null);
    onClose();
  };

  const today = todayKey();
  const quickDates: ChipOption<DateKey>[] = [
    { value: today, label: 'Today' },
    { value: addDaysToKey(today, -1), label: 'Yesterday' },
  ];
  const isIncome = input.kind === 'income';
  const noun = isIncome ? 'income' : 'expense';

  const apply = (next: MoneyRecordInput) => setInput(next);

  const update = <K extends keyof MoneyRecordInput>(key: K, value: MoneyRecordInput[K]) =>
    apply({ ...input, [key]: value });

  useEffect(() => {
    useMoneyDraftStore.getState().setPendingAmount(null);
    return useMoneyDraftStore.subscribe((state) => {
      const amount = state.pendingAmount;
      if (amount === null) return;
      useMoneyDraftStore.getState().setPendingAmount(null);
      setInput((current) => ({ ...current, amount }));
    });
  }, []);

  const save = () => {
    setSubmitted(true);
    if (hasErrors(validateRecordInput(input))) return;
    discardCreated(input.receiptRef);
    if (persistedRef && persistedRef !== input.receiptRef) {
      deleteReceiptImage(persistedRef).catch(() => undefined);
    }
    onSubmit(input);
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: `Delete ${noun}?`,
      message: `This ${noun} record${input.receiptRef ? ' and its receipt image' : ''} will be removed.`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!confirmed) return;
    discardCreated(null);
    onDelete?.();
  };

  return (
    <FormScreen
      title={mode === 'create' ? `New ${noun}` : `Edit ${noun}`}
      onClose={close}
      onSave={save}
      saveLabel={mode === 'create' ? `Add ${noun}` : 'Save'}
    >
      {notice ? (
        <View style={[styles.notice, { backgroundColor: colors.primaryLight }]}>
          <MaterialIcons name="auto-awesome" size={iconSize.inline} color={colors.primary} />
          <AppText variant="bodySmall" style={styles.flex}>
            {notice}
          </AppText>
        </View>
      ) : null}

      <SegmentedControl
        accessibilityLabel="Record type"
        options={KIND_OPTIONS}
        value={input.kind}
        onChange={(kind) => apply(withKind(input, kind))}
      />

      <View style={styles.field}>
        <View style={styles.labelRow}>
          <AppText variant="label" color="textSecondary">
            Amount (RM)
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open calculator"
            onPress={() => router.push({ pathname: '/calculator', params: { from: 'form' } })}
            hitSlop={hitSlopFor(iconSize.inline)}
            style={styles.calcLink}
          >
            <MaterialIcons name="calculate" size={iconSize.inline} color={colors.primary} />
            <AppText variant="label" color="primary">
              Calculator
            </AppText>
          </Pressable>
        </View>
        <TextField
          accessibilityLabel="Amount in ringgit"
          placeholder="0.00"
          value={input.amount}
          onChangeText={(text) => update('amount', text)}
          error={errors.amount}
          keyboardType="decimal-pad"
          inputMode="decimal"
          autoFocus={mode === 'create' && !initial.amount}
          returnKeyType="done"
          maxLength={16}
        />
      </View>

      <DateTimeField
        mode="date"
        label="Date"
        value={input.date}
        onChange={(value) => update('date', value ?? today)}
        error={errors.date}
      />
      <ChipSelect
        accessibilityLabel="Quick date"
        options={quickDates}
        value={input.date}
        onChange={(value) => update('date', value)}
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          Category
        </AppText>
        <ChipSelect
          accessibilityLabel="Category"
          options={isIncome ? INCOME_OPTIONS : EXPENSE_OPTIONS}
          value={input.category}
          onChange={(value) => update('category', value)}
        />
        {errors.category ? (
          <AppText variant="caption" color="error">
            {errors.category}
          </AppText>
        ) : null}
      </View>

      <TextField
        label={isIncome ? 'From (optional)' : 'Merchant (optional)'}
        placeholder={isIncome ? 'Employer or client' : 'Shop or place'}
        value={input.merchant}
        onChangeText={(text) => update('merchant', text)}
        maxLength={MERCHANT_MAX_LENGTH}
        returnKeyType="done"
      />

      <View style={styles.field}>
        <AppText variant="label" color="textSecondary">
          {isIncome ? 'Received by' : 'Paid with'}
        </AppText>
        <ChipSelect
          accessibilityLabel={isIncome ? 'Received by' : 'Payment method'}
          options={PAYMENT_OPTIONS}
          value={input.payment}
          onChange={(value) => update('payment', value)}
        />
      </View>

      <TextField
        label="Note (optional)"
        placeholder="What it was for"
        value={input.note}
        onChangeText={(text) => update('note', text)}
        maxLength={NOTE_MAX_LENGTH}
        multiline
        minLines={2}
      />

      <ReceiptField
        receiptRef={input.receiptRef}
        receiptText={input.receiptText}
        onChange={(receiptRef, receiptText) => {
          if (receiptRef && receiptRef !== persistedRef) createdRefs.current.add(receiptRef);
          apply({ ...input, receiptRef, receiptText });
        }}
      />

      {mode === 'edit' && onDelete ? (
        <TextButton
          label={`Delete ${noun}`}
          icon="delete-outline"
          tone="error"
          onPress={remove}
          style={styles.delete}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calcLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
  },
  flex: {
    flex: 1,
  },
  delete: {
    alignSelf: 'flex-start',
  },
});
