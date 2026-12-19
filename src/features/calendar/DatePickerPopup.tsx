import { format } from 'date-fns';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { DateKey, fromDateKey } from '@/lib/dates';
import { cardSurface, layout, radius, sizes, spacing, useTheme } from '@/theme';

import { DayMarkers, monthGrid, shiftMonth } from './calendarLogic';
import { PeriodNav, WeekdayRow } from './MonthHeader';
import { MonthGrid } from './MonthGrid';

type DatePickerPopupProps = {
  visible: boolean;
  title: string;
  value: DateKey;
  today: DateKey;
  markers: Map<DateKey, DayMarkers>;
  hint?: string;
  onPick: (date: DateKey) => void;
  onClose: () => void;
};

export function DatePickerPopup({ visible, onClose, ...rest }: DatePickerPopupProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close calendar"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
          onPress={onClose}
        />
        {visible ? <PickerCard key={rest.value} onClose={onClose} {...rest} /> : null}
      </View>
    </Modal>
  );
}

function PickerCard({
  title,
  value,
  today,
  markers,
  hint,
  onPick,
  onClose,
}: Omit<DatePickerPopupProps, 'visible'>) {
  const { colors, isDark } = useTheme();
  const [month, setMonth] = useState<DateKey>(value);
  const monthDate = fromDateKey(month);

  const pick = (date: DateKey) => {
    onPick(date);
    onClose();
  };

  return (
    <View accessibilityViewIsModal style={[styles.card, cardSurface(colors, isDark)]}>
      <View style={styles.heading}>
        <AppText variant="h3" accessibilityRole="header">
          {title}
        </AppText>
        {hint ? (
          <AppText variant="caption" color="textSecondary">
            {hint}
          </AppText>
        ) : null}
      </View>
      <PeriodNav
        label={format(monthDate, 'MMMM yyyy')}
        previousLabel="Previous month"
        nextLabel="Next month"
        onPrevious={() => setMonth(shiftMonth(month, -1))}
        onNext={() => setMonth(shiftMonth(month, 1))}
      />
      <WeekdayRow />
      <MonthGrid
        weeks={monthGrid(month)}
        selected={value}
        today={today}
        markers={markers}
        onSelect={pick}
      />
      <View style={styles.actions}>
        <TextButton label="Close" tone="textSecondary" onPress={onClose} />
        <TextButton label="Today" icon="today" onPress={() => pick(today)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: layout.screenPadding,
  },
  card: {
    width: '100%',
    maxWidth: sizes.dialogWidth,
    borderRadius: radius.card,
    padding: layout.cardPadding,
    gap: spacing.xs,
  },
  heading: {
    gap: spacing.xxs,
    marginBottom: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.sm,
  },
});
