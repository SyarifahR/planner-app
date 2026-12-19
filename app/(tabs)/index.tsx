import { format } from 'date-fns';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import type { FabAction } from '@/components/Fab';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import {
  appointmentsForDate,
  isAppointmentOver,
  upcomingAppointments,
} from '@/features/appointments/appointmentLogic';
import { NextAppointmentCard } from '@/features/appointments/NextAppointmentCard';
import { todaySummary } from '@/features/habits/habitLogic';
import { TodayHabitsCard } from '@/features/habits/TodayHabitsCard';
import { greetingTitle } from '@/features/profile/profileLogic';
import { ReminderBanner } from '@/features/reminders/ReminderBanner';
import { useDueReminders } from '@/features/reminders/useReminders';
import { completionSummary, overdueTasks, tasksForDate } from '@/features/tasks/taskLogic';
import { TodayTasksCard } from '@/features/tasks/TodayTasksCard';
import { QuickAddTodo } from '@/features/todos/QuickAddTodo';
import { TodoCard } from '@/features/todos/TodoCard';
import { todayKey } from '@/lib/dates';
import { WeatherCard } from '@/features/weather/WeatherCard';
import { useNow } from '@/lib/useNow';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useProfileStore } from '@/store/profileStore';
import { useRemindersStore } from '@/store/remindersStore';
import { useTasksStore } from '@/store/tasksStore';

export default function TodayScreen() {
  const name = useProfileStore((s) => s.name);
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const habits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const [quickTodoOpen, setQuickTodoOpen] = useState(false);
  const now = useNow(15_000);
  const dueReminders = useDueReminders(now);
  const dismissReminder = useRemindersStore((s) => s.dismiss);

  const today = todayKey(now);
  const todays = useMemo(() => tasksForDate(tasks, today), [tasks, today]);
  const overdue = useMemo(() => overdueTasks(tasks, today), [tasks, today]);
  const summary = completionSummary(todays);
  const habitSummary = todaySummary(habits, today);
  const upcoming = useMemo(() => upcomingAppointments(appointments, now), [appointments, now]);
  const nextAppointment = upcoming[0];
  const laterToday = useMemo(
    () =>
      nextAppointment
        ? appointmentsForDate(appointments, today).filter(
            (item) => item.id !== nextAppointment.id && !isAppointmentOver(item, now),
          )
        : [],
    [appointments, today, now, nextAppointment],
  );
  const todaysAppointmentCount = useMemo(
    () => appointmentsForDate(appointments, today).length,
    [appointments, today],
  );

  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });
  const openAppointment = (id: string) =>
    router.push({ pathname: '/appointment/[id]', params: { id } });
  const newAppointment = () =>
    router.push({
      pathname: '/appointment/[id]',
      params: { id: 'new', date: today },
    });
  const newHabit = () => router.push({ pathname: '/habit/[id]', params: { id: 'new' } });
  const newTask = () => router.push({ pathname: '/task/[id]', params: { id: 'new', date: today } });

  const actions: FabAction[] = [
    {
      key: 'task',
      label: 'Task',
      icon: 'check-circle-outline',
      onPress: newTask,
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
      onPress: newAppointment,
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
        fab={{ accessibilityLabel: 'Add new', actions }}
      >
        <WeatherCard />

        <ReminderBanner
          reminders={dueReminders}
          now={now}
          onOpen={(reminder) =>
            reminder.kind === 'task' ? openTask(reminder.itemId) : openAppointment(reminder.itemId)
          }
          onDismiss={(reminder) => dismissReminder(reminder.fireKey, reminder.expiresAt)}
        />

        <SectionHeader
          title="Next appointment"
          right={
            todaysAppointmentCount > 0 ? (
              <AppText variant="caption" color="textSecondary">
                {todaysAppointmentCount} today
              </AppText>
            ) : null
          }
        />
        {nextAppointment ? (
          <NextAppointmentCard
            next={nextAppointment}
            laterToday={laterToday}
            now={now}
            onOpen={openAppointment}
          />
        ) : (
          <EmptyState
            icon="event"
            title="No upcoming appointments"
            message="Client meetings, family plans and hospital visits show here."
          />
        )}

        <SectionHeader
          title="Tasks"
          right={
            summary.total > 0 ? (
              <AppText variant="caption" color="textSecondary">
                {summary.done} of {summary.total} done
              </AppText>
            ) : null
          }
        />
        {todays.length === 0 && overdue.length === 0 ? (
          <EmptyState
            icon="check-circle-outline"
            title="Plan your day"
            message="Tap + to add a task with a time and priority."
          />
        ) : (
          <TodayTasksCard
            overdue={overdue}
            today={todays}
            onToggle={toggleTask}
            onOpen={openTask}
          />
        )}

        <SectionHeader title="To-do" />
        <TodoCard />

        <SectionHeader
          title="Habits"
          right={
            habitSummary.total > 0 ? (
              <AppText variant="caption" color="textSecondary">
                {habitSummary.done} of {habitSummary.total} done
              </AppText>
            ) : null
          }
        />
        {habits.length === 0 ? (
          <EmptyState
            icon="repeat"
            title="Daily habits"
            message="Tap + to add a habit and build a streak."
          />
        ) : (
          <TodayHabitsCard
            habits={habits}
            today={today}
            onToggle={(id) => toggleHabit(id, today)}
            onOpen={(id) => router.push({ pathname: '/habit/[id]', params: { id } })}
          />
        )}
      </Screen>
      <QuickAddTodo visible={quickTodoOpen} onClose={() => setQuickTodoOpen(false)} />
    </>
  );
}
