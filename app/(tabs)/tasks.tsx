import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { todaySummary } from '@/features/habits/habitLogic';
import { HabitsList } from '@/features/habits/HabitsList';
import { HeaderActions } from '@/features/shell/HeaderActions';
import { completionSummary, taskListGroups } from '@/features/tasks/taskLogic';
import { TaskGroupsCard } from '@/features/tasks/TaskGroupsCard';
import { formatDateLabel, todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useHabitsStore } from '@/store/habitsStore';
import { useTasksStore } from '@/store/tasksStore';

type TaskView = 'tasks' | 'habits';

const VIEW_OPTIONS: SegmentOption<TaskView>[] = [
  { value: 'tasks', label: 'Tasks' },
  { value: 'habits', label: 'Habits' },
];

export default function TasksScreen() {
  const params = useLocalSearchParams<{ view?: string }>();
  const view: TaskView = params.view === 'habits' ? 'habits' : 'tasks';
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const habits = useHabitsStore((s) => s.habits);
  const [showDone, setShowDone] = useState(false);
  const now = useNow();
  const today = todayKey(now);

  const groups = useMemo(() => taskListGroups(tasks, today), [tasks, today]);
  const todayProgress = completionSummary(groups.today);
  const habitProgress = todaySummary(habits, today);

  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });
  const setView = (next: TaskView) => router.setParams({ view: next });

  let subtitle: string;
  if (view === 'habits') {
    subtitle =
      habitProgress.total === 0
        ? 'Build streaks one day at a time'
        : habitProgress.done === habitProgress.total
          ? `All ${habitProgress.total} habits done today`
          : `${habitProgress.done} of ${habitProgress.total} habits done today`;
  } else {
    const parts = [
      todayProgress.total > 0
        ? `${todayProgress.done} of ${todayProgress.total} done today`
        : 'Nothing due today',
    ];
    if (groups.overdue.length > 0) parts.push(`${groups.overdue.length} overdue`);
    subtitle = parts.join(' · ');
  }

  const hasOpenTasks =
    groups.overdue.length > 0 || groups.today.length > 0 || groups.upcoming.length > 0;

  return (
    <Screen
      title={view === 'habits' ? 'Habits' : 'Tasks'}
      subtitle={subtitle}
      headerRight={<HeaderActions />}
      fab={
        view === 'habits'
          ? {
              accessibilityLabel: 'Add habit',
              onPress: () => router.push({ pathname: '/habit/[id]', params: { id: 'new' } }),
            }
          : {
              accessibilityLabel: 'Add task',
              onPress: () =>
                router.push({ pathname: '/task/[id]', params: { id: 'new', date: today } }),
            }
      }
    >
      <SegmentedControl
        accessibilityLabel="Show tasks or habits"
        options={VIEW_OPTIONS}
        value={view}
        onChange={setView}
      />

      {view === 'habits' ? (
        <HabitsList today={today} />
      ) : (
        <>
          {!hasOpenTasks && groups.done.length === 0 ? (
            <EmptyState
              icon="task-alt"
              title="No tasks yet"
              message="Tap + to add a task with a date, time and priority."
            />
          ) : null}

          {groups.overdue.length > 0 ? (
            <>
              <SectionHeader
                title="Overdue"
                right={
                  <AppText variant="caption" color="error">
                    {groups.overdue.length}
                  </AppText>
                }
              />
              <TaskGroupsCard
                groups={[{ key: 'overdue', tasks: groups.overdue, overdue: true }]}
                onToggle={toggleTask}
                onOpen={openTask}
              />
            </>
          ) : null}

          {groups.today.length > 0 ? (
            <>
              <SectionHeader
                title="Today"
                right={
                  <AppText variant="caption" color="textSecondary">
                    {todayProgress.done} of {todayProgress.total} done
                  </AppText>
                }
              />
              <TaskGroupsCard
                groups={[{ key: 'today', tasks: groups.today }]}
                onToggle={toggleTask}
                onOpen={openTask}
              />
            </>
          ) : null}

          {groups.upcoming.length > 0 ? (
            <>
              <SectionHeader title="Upcoming" />
              <TaskGroupsCard
                groups={groups.upcoming.map((group) => ({
                  key: group.date,
                  label: formatDateLabel(group.date, now),
                  tasks: group.tasks,
                }))}
                onToggle={toggleTask}
                onOpen={openTask}
              />
            </>
          ) : null}

          {groups.done.length > 0 ? (
            <>
              <SectionHeader
                title="Completed"
                right={
                  <TextButton
                    label={showDone ? 'Hide' : `Show (${groups.done.length})`}
                    icon={showDone ? 'expand-less' : 'expand-more'}
                    tone="textSecondary"
                    accessibilityLabel={
                      showDone
                        ? 'Hide completed tasks'
                        : `Show ${groups.done.length} completed tasks`
                    }
                    onPress={() => setShowDone((value) => !value)}
                  />
                }
              />
              {showDone ? (
                <TaskGroupsCard
                  groups={[{ key: 'done', tasks: groups.done, showDate: true }]}
                  onToggle={toggleTask}
                  onOpen={openTask}
                />
              ) : null}
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}
