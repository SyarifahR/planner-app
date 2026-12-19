import { format } from 'date-fns';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GlassPanel } from '@/components/GlassPanel';
import { TextButton } from '@/components/Buttons';
import { SectionListScreen } from '@/components/SectionListScreen';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { AgendaCard } from '@/features/calendar/AgendaCard';
import {
  AgendaItem,
  agendaForDate,
  buildDayMarkers,
  countInRange,
  formatWeekRange,
  monthGrid,
  monthKeyOf,
  pickMonth,
  shiftMonth,
  shiftWeek,
  shiftYear,
  summaryLabel,
  weekAsDays,
  weekDates,
} from '@/features/calendar/calendarLogic';
import { DayHeader } from '@/features/calendar/DayHeader';
import { MonthGrid } from '@/features/calendar/MonthGrid';
import { PanelHeader, PeriodNav, WeekdayRow } from '@/features/calendar/MonthHeader';
import { YearGrid } from '@/features/calendar/YearGrid';
import { HeaderActions } from '@/features/shell/HeaderActions';
import { DateKey, fromDateKey, todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useTasksStore } from '@/store/tasksStore';
import { layout, spacing } from '@/theme';

type ViewMode = 'week' | 'month' | 'year';

const MODE_OPTIONS: SegmentOption<ViewMode>[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

type CalendarRow =
  | { key: string; kind: 'grid' }
  | { key: string; kind: 'year' }
  | { key: string; kind: 'dayTitle'; date: DateKey; summary: string }
  | { key: string; kind: 'agenda'; items: AgendaItem[] };

type CalendarSection = {
  key: string;
  kind: 'month' | 'year' | 'day';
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
  const weekDays = useMemo(() => weekAsDays(selected), [selected]);

  const sections = useMemo<CalendarSection[]>(() => {
    const daySummary = (date: DateKey) =>
      summaryLabel(countInRange(tasks, appointments, (key) => key === date));
    if (mode === 'year') {
      return [
        {
          key: 'year',
          kind: 'year',
          date: selected,
          summary: '',
          data: [{ key: 'year-grid', kind: 'year' }],
        },
      ];
    }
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
    if (mode === 'year') {
      const year = selected.slice(0, 4);
      return countInRange(tasks, appointments, (date) => date.startsWith(year));
    }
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
  const selectedDate = fromDateKey(selected);
  const periodLabel =
    mode === 'year'
      ? `in ${format(selectedDate, 'yyyy')}`
      : mode === 'month'
        ? `in ${format(selectedDate, 'MMMM')}`
        : week.includes(today)
          ? 'this week'
          : 'that week';
  const total = periodCounts.tasks + periodCounts.appointments;
  const subtitle =
    total === 0 ? `Nothing planned ${periodLabel}` : `${summaryLabel(periodCounts)} ${periodLabel}`;

  return (
    <SectionListScreen<CalendarRow, CalendarSection>
      title="Calendar"
      subtitle={subtitle}
      headerRight={<HeaderActions />}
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
        <View style={styles.listHeader}>
          <View style={styles.modeRow}>
            <View style={styles.modes}>
              <SegmentedControl
                accessibilityLabel="Calendar view"
                options={MODE_OPTIONS}
                value={mode}
                onChange={setMode}
              />
            </View>
            <TextButton
              label="Today"
              icon="today"
              accessibilityLabel="Go to today"
              onPress={() => setSelected(today)}
              style={styles.today}
            />
          </View>
          {mode === 'week' ? (
            <GlassPanel style={styles.weekPanel}>
              <PeriodNav
                label={formatWeekRange(selected)}
                previousLabel="Previous week"
                nextLabel="Next week"
                onPrevious={() => setSelected(shiftWeek(selected, -1))}
                onNext={() => setSelected(shiftWeek(selected, 1))}
              />
              <WeekdayRow />
              <MonthGrid
                weeks={[weekDays]}
                selected={selected}
                today={today}
                markers={markers}
                onSelect={setSelected}
              />
            </GlassPanel>
          ) : null}
        </View>
      }
      sections={sections}
      extraData={selected}
      keyExtractor={(item) => item.key}
      renderSectionHeader={({ section }) =>
        section.kind === 'month' ? (
          <PanelHeader
            label={format(selectedDate, 'MMMM yyyy')}
            previousLabel="Previous month"
            nextLabel="Next month"
            onPrevious={() => setSelected(shiftMonth(selected, -1))}
            onNext={() => setSelected(shiftMonth(selected, 1))}
            weekdays
          />
        ) : section.kind === 'year' ? (
          <PanelHeader
            label={format(selectedDate, 'yyyy')}
            previousLabel="Previous year"
            nextLabel="Next year"
            onPrevious={() => setSelected(shiftYear(selected, -1))}
            onNext={() => setSelected(shiftYear(selected, 1))}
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
          <GlassPanel edge="bottom" style={styles.gridPanel}>
            <MonthGrid
              weeks={weeks}
              selected={selected}
              today={today}
              markers={markers}
              onSelect={setSelected}
            />
          </GlassPanel>
        ) : item.kind === 'year' ? (
          <GlassPanel edge="bottom" style={styles.gridPanel}>
            <YearGrid
              year={selected}
              today={today}
              markers={markers}
              onPickMonth={(monthStart) => {
                setSelected(pickMonth(selected, monthStart));
                setMode('month');
              }}
            />
          </GlassPanel>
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
  listHeader: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  modes: {
    flex: 1,
  },
  today: {
    paddingHorizontal: spacing.sm,
  },
  weekPanel: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxs,
  },
  gridPanel: {
    marginHorizontal: layout.screenPadding,
    marginBottom: spacing.xs,
  },
});
