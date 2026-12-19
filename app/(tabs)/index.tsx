import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import type { FabAction } from '@/components/Fab';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { recordsInPeriod, totalsOf } from '@/features/finance/totalsLogic';
import { todaySummary } from '@/features/habits/habitLogic';
import { greetingTitle } from '@/features/profile/profileLogic';
import { ReminderBanner } from '@/features/reminders/ReminderBanner';
import { useDueReminders } from '@/features/reminders/useReminders';
import { HeaderActions } from '@/features/shell/HeaderActions';
import { completionSummary, overdueTasks, tasksForDate } from '@/features/tasks/taskLogic';
import { compactRM, countToday, upNext } from '@/features/today/dashboardLogic';
import { HabitBubbles } from '@/features/today/HabitBubbles';
import { HeaderLink } from '@/features/today/HeaderLink';
import { StatTile, StatTiles } from '@/features/today/StatTiles';
import { UpNextCard } from '@/features/today/UpNextCard';
import { QuickAddTodo } from '@/features/todos/QuickAddTodo';
import { formatRM } from '@/features/finance/moneyLogic';
import { todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useMoneyStore } from '@/store/moneyStore';
import { useProfileStore } from '@/store/profileStore';
import { useRemindersStore } from '@/store/remindersStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { iconSize, spacing, useTheme } from '@/theme';

export default function TodayScreen() {
  const { colors } = useTheme();
  const name = useProfileStore((s) => s.name);
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const habits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const todos = useTodosStore((s) => s.todos);
  const records = useMoneyStore((s) => s.records);
  const [quickTodoOpen, setQuickTodoOpen] = useState(false);
  const now = useNow(15_000);
  const dueReminders = useDueReminders(now);
  const dismissReminder = useRemindersStore((s) => s.dismiss);

  const today = todayKey(now);
  const todays = useMemo(() => tasksForDate(tasks, today), [tasks, today]);
  const taskProgress = completionSummary(todays);
  const overdue = useMemo(() => overdueTasks(tasks, today), [tasks, today]);
  const habitProgress = todaySummary(habits, today);
  const openTodos = todos.filter((todo) => !todo.done).length;
  const spent = useMemo(
    () => totalsOf(recordsInPeriod(records, today, 'day')).expense,
    [records, today],
  );
  const next = useMemo(() => upNext(tasks, appointments, now), [tasks, appointments, now]);
  const leftToday = countToday(next, today);

  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });
  const openAppointment = (id: string) =>
    router.push({ pathname: '/appointment/[id]', params: { id } });
  const openHabit = (id: string) => router.push({ pathname: '/habit/[id]', params: { id } });
  const newHabit = () => router.push({ pathname: '/habit/[id]', params: { id: 'new' } });
  const goToTasks = () => router.navigate({ pathname: '/tasks', params: { view: 'tasks' } });
  const goToHabits = () => router.navigate({ pathname: '/tasks', params: { view: 'habits' } });

  const tiles: StatTile[] = [
    {
      key: 'tasks',
      icon: 'task-alt',
      label: 'Tasks',
      value: `${taskProgress.done}/${taskProgress.total}`,
      accessibilityLabel: `Tasks today: ${taskProgress.done} of ${taskProgress.total} done. Open tasks`,
      onPress: goToTasks,
    },
    {
      key: 'todos',
      icon: 'checklist',
      label: 'To-do',
      value: `${openTodos} open`,
      accessibilityLabel: `${openTodos} open to-dos. Open to-do list`,
      onPress: () => router.navigate('/todos'),
    },
    {
      key: 'habits',
      icon: 'repeat',
      label: 'Habits',
      value: `${habitProgress.done}/${habitProgress.total}`,
      accessibilityLabel: `Habits today: ${habitProgress.done} of ${habitProgress.total} done. Open habits`,
      onPress: goToHabits,
    },
    {
      key: 'spent',
      icon: 'account-balance-wallet',
      label: 'Spent',
      value: compactRM(spent),
      accessibilityLabel: `Spent today: ${formatRM(spent)}. Open money`,
      onPress: () => router.navigate('/money'),
    },
  ];

  const actions: FabAction[] = [
    {
      key: 'task',
      label: 'Task',
      icon: 'check-circle-outline',
      onPress: () => router.push({ pathname: '/task/[id]', params: { id: 'new', date: today } }),
    },
    {
      key: 'todo',
      label: 'To-do',
      icon: 'checklist',
      onPress: () => setQuickTodoOpen(true),
    },
    {
      key: 'appointment',
      label: 'Appointment',
      icon: 'event',
      onPress: () =>
        router.push({ pathname: '/appointment/[id]', params: { id: 'new', date: today } }),
    },
    { key: 'habit', label: 'Habit', icon: 'repeat', onPress: newHabit },
    {
      key: 'expense',
      label: 'Expense',
      icon: 'remove-circle-outline',
      onPress: () =>
        router.push({
          pathname: '/record/[id]',
          params: { id: 'new', kind: 'expense', date: today },
        }),
    },
    {
      key: 'scan',
      label: 'Scan receipt',
      icon: 'document-scanner',
      onPress: () => router.push('/scan'),
    },
  ];

  return (
    <>
      <Screen
        title={greetingTitle(name, now)}
        subtitle={format(now, 'EEEE, d MMMM yyyy')}
        headerRight={<HeaderActions />}
        fab={{ accessibilityLabel: 'Add new', actions }}
      >
        <ReminderBanner
          reminders={dueReminders}
          now={now}
          onOpen={(reminder) => {
            if (reminder.kind === 'task') openTask(reminder.itemId);
            else if (reminder.kind === 'appointment') openAppointment(reminder.itemId);
            else if (reminder.kind === 'habit') goToHabits();
            else router.navigate('/todos');
          }}
          onDismiss={(reminder) => dismissReminder(reminder.fireKey, reminder.expiresAt)}
        />

        <StatTiles tiles={tiles} />

        {overdue.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${overdue.length} overdue task${overdue.length === 1 ? '' : 's'}. Open tasks`}
            onPress={goToTasks}
          >
            {({ pressed }) => (
              <Card style={[styles.overdue, pressed && styles.pressed]}>
                <MaterialIcons name="error-outline" size={iconSize.list} color={colors.error} />
                <AppText variant="label" color="error" style={styles.flex}>
                  {overdue.length} overdue task{overdue.length === 1 ? '' : 's'}
                </AppText>
                <MaterialIcons
                  name="chevron-right"
                  size={iconSize.list}
                  color={colors.textSecondary}
                />
              </Card>
            )}
          </Pressable>
        ) : null}

        <SectionHeader
          title="Up next"
          right={
            <HeaderLink
              label={leftToday > 0 ? `${leftToday} today · Calendar` : 'Calendar'}
              accessibilityLabel="Open calendar"
              onPress={() => router.navigate('/calendar')}
            />
          }
        />
        <UpNextCard
          items={next}
          now={now}
          onToggleTask={toggleTask}
          onOpenTask={openTask}
          onOpenAppointment={openAppointment}
        />

        <SectionHeader
          title="Habits today"
          right={
            habits.length > 0 ? (
              <HeaderLink
                label={`${habitProgress.done} of ${habitProgress.total} · Manage`}
                accessibilityLabel={`${habitProgress.done} of ${habitProgress.total} done. Manage habits`}
                onPress={goToHabits}
              />
            ) : null
          }
        />
        {habits.length > 0 ? (
          <HabitBubbles
            habits={habits}
            today={today}
            onToggle={(id) => toggleHabit(id, today)}
            onOpen={openHabit}
          />
        ) : (
          <Card style={styles.emptyHabits}>
            <AppText variant="bodySmall" color="textSecondary" style={styles.flex}>
              Build a daily habit and keep a streak.
            </AppText>
            <TextButton label="Add habit" icon="add" onPress={newHabit} style={styles.addHabit} />
          </Card>
        )}
      </Screen>
      <QuickAddTodo visible={quickTodoOpen} onClose={() => setQuickTodoOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  overdue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  flex: {
    flex: 1,
  },
  emptyHabits: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  addHabit: {
    marginRight: -spacing.md,
  },
});
