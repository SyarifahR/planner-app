import { MaterialIcons } from '@expo/vector-icons';
import { Fragment, useState } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { PeriodNav } from '@/features/calendar/MonthHeader';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { formatRM } from './moneyLogic';
import { CategoryShare, percentLabel, Period, Totals } from './totalsLogic';
import { categoryInfo } from './types';

const PERIOD_OPTIONS: SegmentOption<Period>[] = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const PERIOD_NOUN: Record<Period, string> = { day: 'day', month: 'month', year: 'year' };
const TOP_CATEGORIES = 4;
const BAR_HEIGHT = 8;

type MoneySummaryCardProps = {
  period: Period;
  label: string;
  totals: Totals;
  perDay: number | null;
  breakdown: CategoryShare[];
  onPeriodChange: (period: Period) => void;
  onPrevious: () => void;
  onNext: () => void;
};

function Bar({
  share,
  color,
  track,
  style,
}: {
  share: number;
  color: string;
  track: string;
  style?: StyleProp<ViewStyle>;
}) {
  const width = share > 0 ? Math.max(share * 100, 2) : 0;
  return (
    <View style={[styles.track, { backgroundColor: track }, style]}>
      <View style={[styles.fill, { width: `${width}%`, backgroundColor: color }]} />
    </View>
  );
}

export function MoneySummaryCard({
  period,
  label,
  totals,
  perDay,
  breakdown,
  onPeriodChange,
  onPrevious,
  onNext,
}: MoneySummaryCardProps) {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);
  const noun = PERIOD_NOUN[period];
  const biggest = Math.max(totals.expense, totals.income);
  const shown = showAll ? breakdown : breakdown.slice(0, TOP_CATEGORIES);

  return (
    <Card style={styles.card}>
      <SegmentedControl
        accessibilityLabel="Totals period"
        options={PERIOD_OPTIONS}
        value={period}
        onChange={onPeriodChange}
      />
      <PeriodNav
        label={label}
        previousLabel={`Previous ${noun}`}
        nextLabel={`Next ${noun}`}
        onPrevious={onPrevious}
        onNext={onNext}
      />

      <View
        accessible
        accessibilityLabel={`Spent ${formatRM(totals.expense)}, earned ${formatRM(totals.income)}, net ${formatRM(totals.net, { sign: true })}`}
        style={styles.totals}
      >
        <View style={styles.spent}>
          <AppText variant="caption" color="textSecondary">
            Spent
          </AppText>
          <AppText variant="display" numberOfLines={1} adjustsFontSizeToFit>
            {formatRM(totals.expense)}
          </AppText>
          {perDay !== null ? (
            <AppText variant="caption" color="textSecondary">
              About {formatRM(perDay)} a day
            </AppText>
          ) : null}
        </View>
        <View style={styles.side}>
          <View style={styles.stat}>
            <AppText variant="caption" color="textSecondary">
              Earned
            </AppText>
            <AppText variant="h3" color="success" numberOfLines={1}>
              {formatRM(totals.income)}
            </AppText>
          </View>
          <View style={styles.stat}>
            <AppText variant="caption" color="textSecondary">
              Net
            </AppText>
            <AppText
              variant="h3"
              color={totals.net < 0 ? 'error' : 'textPrimary'}
              numberOfLines={1}
            >
              {formatRM(totals.net, { sign: true })}
            </AppText>
          </View>
        </View>
      </View>

      {biggest > 0 ? (
        <View
          style={styles.compare}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={styles.compareRow}>
            <AppText variant="caption" color="textSecondary" style={styles.compareLabel}>
              Income
            </AppText>
            <Bar
              share={totals.income / biggest}
              color={colors.success}
              track={colors.surfaceMuted}
              style={styles.flex}
            />
          </View>
          <View style={styles.compareRow}>
            <AppText variant="caption" color="textSecondary" style={styles.compareLabel}>
              Expense
            </AppText>
            <Bar
              share={totals.expense / biggest}
              color={colors.primary}
              track={colors.surfaceMuted}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      {breakdown.length > 0 ? (
        <View style={styles.breakdown}>
          <Divider />
          <AppText variant="label" color="textSecondary" style={styles.breakdownTitle}>
            Spending by category
          </AppText>
          {shown.map((item, index) => (
            <Fragment key={item.category}>
              {index > 0 ? <View style={styles.gap} /> : null}
              <View
                accessible
                accessibilityLabel={`${item.label}: ${formatRM(item.cents)}, ${percentLabel(item.share)} of spending`}
                style={styles.categoryRow}
              >
                <MaterialIcons
                  name={categoryInfo(item.category).icon}
                  size={iconSize.inline}
                  color={colors.accent}
                />
                <View style={styles.categoryBody}>
                  <View style={styles.categoryText}>
                    <AppText variant="bodySmall" numberOfLines={1} style={styles.flex}>
                      {item.label}
                    </AppText>
                    <AppText variant="bodySmall" numberOfLines={1}>
                      {formatRM(item.cents)}
                    </AppText>
                    <AppText variant="caption" color="textSecondary" style={styles.percent}>
                      {percentLabel(item.share)}
                    </AppText>
                  </View>
                  <Bar share={item.share} color={colors.accent} track={colors.surfaceMuted} />
                </View>
              </View>
            </Fragment>
          ))}
          {breakdown.length > TOP_CATEGORIES ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: showAll }}
              onPress={() => setShowAll((value) => !value)}
              style={styles.more}
            >
              <AppText variant="label" color="primary">
                {showAll ? 'Show fewer' : `Show all ${breakdown.length} categories`}
              </AppText>
              <MaterialIcons
                name={showAll ? 'expand-less' : 'expand-more'}
                size={iconSize.inline}
                color={colors.primary}
              />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  totals: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.lg,
  },
  spent: {
    flex: 1,
  },
  side: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  stat: {
    alignItems: 'flex-end',
  },
  compare: {
    gap: spacing.xs,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  compareLabel: {
    width: 56,
  },
  track: {
    height: BAR_HEIGHT,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  breakdown: {
    gap: spacing.sm,
  },
  breakdownTitle: {
    marginTop: spacing.xs,
  },
  gap: {
    height: spacing.xs,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  categoryBody: {
    flex: 1,
    gap: spacing.xs,
  },
  categoryText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  percent: {
    width: 32,
    textAlign: 'right',
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.chip,
  },
});
