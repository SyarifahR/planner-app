import { format } from 'date-fns';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HeaderIconButton } from '@/components/HeaderIconButton';
import { SectionListScreen } from '@/components/SectionListScreen';
import { AgendaCard } from '@/features/calendar/AgendaCard';
import {
  AgendaItem,
  agendaForDate,
  buildDayMarkers,
  countInRange,
  formatWeekRange,
  monthGrid,
  monthKeyOf,
  shiftMonth,
  shiftWeek,
  summaryLabel,
  weekDates,
} from '@/features/calendar/calendarLogic';
import { DayHeader } from '@/features/calendar/DayHeader';
import { MonthGrid } from '@/features/calendar/MonthGrid';
import { MonthHeader, PeriodNav } from '@/features/calendar/MonthHeader';
import { DateKey, fromDateKey, todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useTasksStore } from '@/store/tasksStore';
import { layout, spacing } from '@/theme';

type ViewMode = 'month' | 'week';

type CalendarRow =
  | { key: string; kind: 'grid' }
  | { key: string; kind: 'dayTitle'; date: DateKey; summary: string }
  | { key: string; kind: 'agenda'; items: AgendaItem[] };

type CalendarSection = {
  key: string;
  kind: 'month' | 'day';
  date: DateKey;
  summary: string;
  data: CalendarRow[];
};

export default function CalendarScreen() {
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const now = useNow();
  const today = todayKey(now);
  const [selected, setSelected] = useState<DateKey>(today);
  const [mode, setMode] = useState<ViewMode>('month');

  const markers = useMemo(() => buildDayMarkers(tasks, appointments), [tasks, appointments]);
  const weeks = useMemo(() => monthGrid(selected), [selected]);
  const week = useMemo(() => weekDates(selected), [selected]);

  const sections = useMemo<CalendarSection[]>(() => {
    const daySummary = (date: DateKey) =>
      summaryLabel(countInRange(tasks, appointments, (key) => key === date));
    if (mode === 'month') {
      return [
        {
          key: 'month',
          kind: 'month',
          date: selected,
          summary: '',
          data: [
            { key: 'grid', kind: 'grid' },
            { key: 'day-title', kind: 'dayTitle', date: selected, summary: daySummary(selected) },
            { key: 'agenda', kind: 'agenda', items: agendaForDate(tasks, appointments, selected) },
          ],
        },
      ];
    }
    return week.map((date) => {
      const items = agendaForDate(tasks, appointments, date);
      return {
        key: `day-${date}`,
        kind: 'day',
        date,
        summary: daySummary(date),
        data: items.length > 0 ? [{ key: `agenda-${date}`, kind: 'agenda', items }] : [],
      };
    });
  }, [mode, selected, week, tasks, appointments]);

  const periodCounts = useMemo(() => {
    if (mode === 'month') {
      const month = monthKeyOf(selected);
      return countInRange(tasks, appointments, (date) => monthKeyOf(date) === month);
    }
    const first = week[0];
    const last = week[6];
    return countInRange(tasks, appointments, (date) => date >= first && date <= last);
  }, [mode, selected, week, tasks, appointments]);

  const openTask = useCallback(
    (id: string) => router.push({ pathname: '/task/[id]', params: { id } }),
    [],
  );
  const openAppointment = useCallback(
    (id: string) => router.push({ pathname: '/appointment/[id]', params: { id } }),
    [],
  );

  const selectedLabel = format(fromDateKey(selected), 'd MMM');
  const periodLabel = mode === 'month' ? 'this month' : 'this week';
  const total = periodCounts.tasks + periodCounts.appointments;
  const subtitle =
    total === 0 ? `Nothing planned ${periodLabel}` : `${summaryLabel(periodCounts)} ${periodLabel}`;

  return (
    <SectionListScreen<CalendarRow, CalendarSection>
      title="Calendar"
      subtitle={subtitle}
      headerRight={
        <>
          <HeaderIconButton
            icon={mode === 'month' ? 'view-week' : 'calendar-view-month'}
            accessibilityLabel={mode === 'month' ? 'Show week view' : 'Show month view'}
            onPress={() => setMode(mode === 'month' ? 'week' : 'month')}
          />
          <HeaderIconButton
            icon="today"
            accessibilityLabel="Go to today"
            onPress={() => setSelected(today)}
          />
        </>
      }
      fab={{
        accessibilityLabel: `Add on ${selectedLabel}`,
        actions: [
          {
            key: 'task',
            label: `Task on ${selectedLabel}`,
            icon: 'check-circle-outline',
            onPress: () =>
              router.push({ pathname: '/task/[id]', params: { id: 'new', date: selected } }),
          },
          {
            key: 'appointment',
            label: `Appointment on ${selectedLabel}`,
            icon: 'event',
            onPress: () =>
              router.push({
                pathname: '/appointment/[id]',
                params: { id: 'new', date: selected },
              }),
          },
        ],
      }}
      listHeader={
        mode === 'week' ? (
          <View style={styles.weekNav}>
            <PeriodNav
              label={formatWeekRange(selected)}
              previousLabel="Previous week"
              nextLabel="Next week"
              onPrevious={() => setSelected(shiftWeek(selected, -1))}
              onNext={() => setSelected(shiftWeek(selected, 1))}
            />
          </View>
        ) : undefined
      }
      sections={sections}
      extraData={selected}
      keyExtractor={(item) => item.key}
      renderSectionHeader={({ section }) =>
        section.kind === 'month' ? (
          <MonthHeader
            selected={selected}
            onPrevious={() => setSelected(shiftMonth(selected, -1))}
            onNext={() => setSelected(shiftMonth(selected, 1))}
          />
        ) : (
          <DayHeader
            date={section.date}
            today={today}
            summary={section.summary}
            selected={mode === 'week' && section.date === selected}
            onPress={mode === 'week' ? () => setSelected(section.date) : undefined}
          />
        )
      }
      renderItem={({ item }) =>
        item.kind === 'dayTitle' ? (
          <DayHeader date={item.date} today={today} summary={item.summary} />
        ) : item.kind === 'grid' ? (
          <MonthGrid
            weeks={weeks}
            selected={selected}
            today={today}
            markers={markers}
            onSelect={setSelected}
          />
        ) : (
          <AgendaCard
            items={item.items}
            onToggleTask={toggleTask}
            onOpenTask={openTask}
            onOpenAppointment={openAppointment}
          />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  weekNav: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
  },
});
