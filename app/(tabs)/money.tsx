import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import type { FabAction } from '@/components/Fab';
import { HeaderIconButton } from '@/components/HeaderIconButton';
import { SectionListScreen } from '@/components/SectionListScreen';
import { DatePickerPopup } from '@/features/calendar/DatePickerPopup';
import { DayHeader } from '@/features/calendar/DayHeader';
import { MoneySummaryCard } from '@/features/finance/MoneySummaryCard';
import {
  dayGroupLabel,
  formatRM,
  groupByDate,
  recordDayMarkers,
} from '@/features/finance/moneyLogic';
import { RecordsCard } from '@/features/finance/RecordsCard';
import { HeaderActions } from '@/features/shell/HeaderActions';
import {
  averagePerDay,
  categoryBreakdown,
  Period,
  periodLabel,
  recordsInPeriod,
  shiftPeriod,
  totalsOf,
} from '@/features/finance/totalsLogic';
import type { MoneyRecord } from '@/features/finance/types';
import { DateKey, todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useMoneyStore } from '@/store/moneyStore';
import { layout, spacing } from '@/theme';

type MoneyRow = { key: string; records: MoneyRecord[] };
type MoneySection = { key: string; date: DateKey; summary: string; data: MoneyRow[] };

const EMPTY_TEXT: Record<Period, string> = {
  day: 'Nothing recorded on this day.',
  month: 'Nothing recorded this month.',
  year: 'Nothing recorded this year.',
};

export default function MoneyScreen() {
  const records = useMoneyStore((s) => s.records);
  const now = useNow();
  const today = todayKey(now);
  const [period, setPeriod] = useState<Period>('month');
  const [anchor, setAnchor] = useState<DateKey>(today);
  const [pickerOpen, setPickerOpen] = useState(false);
  const markers = useMemo(() => recordDayMarkers(records), [records]);

  const inPeriod = useMemo(
    () => recordsInPeriod(records, anchor, period),
    [records, anchor, period],
  );
  const totals = useMemo(() => totalsOf(inPeriod), [inPeriod]);
  const breakdown = useMemo(() => categoryBreakdown(inPeriod), [inPeriod]);
  const sections = useMemo<MoneySection[]>(
    () =>
      groupByDate(inPeriod).map((group) => ({
        key: group.date,
        date: group.date,
        summary: dayGroupLabel(group),
        data: [{ key: `records-${group.date}`, records: group.records }],
      })),
    [inPeriod],
  );

  const label = periodLabel(anchor, period, today);
  const newDate = period === 'day' ? anchor : today;
  const openRecord = useCallback(
    (id: string) => router.push({ pathname: '/record/[id]', params: { id } }),
    [],
  );

  const actions: FabAction[] = [
    {
      key: 'expense',
      label: 'Expense',
      icon: 'remove-circle-outline',
      onPress: () =>
        router.push({
          pathname: '/record/[id]',
          params: { id: 'new', kind: 'expense', date: newDate },
        }),
    },
    {
      key: 'income',
      label: 'Income',
      icon: 'add-circle-outline',
      onPress: () =>
        router.push({
          pathname: '/record/[id]',
          params: { id: 'new', kind: 'income', date: newDate },
        }),
    },
    {
      key: 'scan',
      label: 'Scan receipt',
      icon: 'document-scanner',
      onPress: () => router.push('/scan'),
    },
    {
      key: 'calculator',
      label: 'Calculator',
      icon: 'calculate',
      onPress: () => router.push('/calculator'),
    },
  ];

  const subtitle =
    totals.count === 0
      ? `${label} · nothing recorded`
      : `${label} · spent ${formatRM(totals.expense)}`;

  return (
    <SectionListScreen<MoneyRow, MoneySection>
      title="Money"
      subtitle={subtitle}
      headerRight={
        <HeaderActions>
          <HeaderIconButton
            icon="calendar-month"
            accessibilityLabel="Pick a date"
            onPress={() => setPickerOpen(true)}
          />
        </HeaderActions>
      }
      fab={{ accessibilityLabel: 'Add money record', actions }}
      listHeader={
        <View style={styles.header}>
          <MoneySummaryCard
            period={period}
            label={label}
            totals={totals}
            perDay={averagePerDay(totals.expense, anchor, period, today)}
            breakdown={breakdown}
            onPeriodChange={setPeriod}
            onPrevious={() => setAnchor(shiftPeriod(anchor, period, -1))}
            onNext={() => setAnchor(shiftPeriod(anchor, period, 1))}
          />
          {records.length === 0 ? (
            <EmptyState
              icon="account-balance-wallet"
              title="Track your money"
              message="Tap + to add an expense or income, scan a receipt or open the calculator."
            />
          ) : totals.count === 0 ? (
            <EmptyState
              icon="event-busy"
              title={EMPTY_TEXT[period]}
              message="Use the arrows to look at another period."
            />
          ) : null}
          <DatePickerPopup
            visible={pickerOpen}
            title="Show money for a day"
            hint="Dots mark days with records."
            value={anchor}
            today={today}
            markers={markers}
            onPick={(date) => {
              setAnchor(date);
              setPeriod('day');
            }}
            onClose={() => setPickerOpen(false)}
          />
        </View>
      }
      sections={sections}
      extraData={today}
      keyExtractor={(item) => item.key}
      renderSectionHeader={({ section }) => (
        <DayHeader date={section.date} today={today} summary={section.summary} />
      )}
      renderItem={({ item }) => <RecordsCard records={item.records} onOpen={openRecord} />}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
    paddingBottom: spacing.xs,
    gap: layout.cardGap,
  },
});
