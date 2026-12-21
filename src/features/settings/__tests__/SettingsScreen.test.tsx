import { fireEvent, screen } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

import SettingsScreen from '@/../app/settings';
import { confirmAction } from '@/lib/confirm';
import { emptyTaskInput } from '@/features/tasks/taskLogic';
import { todayKey } from '@/lib/dates';
import { emptyRecordInput } from '@/features/finance/moneyLogic';
import { useHabitsStore } from '@/store/habitsStore';
import { useMoneyStore } from '@/store/moneyStore';
import { useProfileStore } from '@/store/profileStore';
import { countSampleItems, endDemoMode } from '@/store/sampleData';
import { useSettingsStore } from '@/store/settingsStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { renderWithTheme } from '@/test/renderWithTheme';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('@/lib/confirm', () => ({ confirmAction: jest.fn(() => Promise.resolve(true)) }));

describe('Settings screen', () => {
  beforeEach(() => {
    useTasksStore.getState().clearTasks();
    useTodosStore.getState().clearTodos();
    useHabitsStore.getState().clearHabits();
    useMoneyStore.getState().clearRecords();
    useSettingsStore.getState().resetSettings();
    endDemoMode();
    mockPush.mockClear();
  });

  it('turns demo mode on and offers to turn it off', async () => {
    await renderWithTheme(<SettingsScreen />);
    expect(screen.getByText('Demo mode is off')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Turn on demo mode' }));
    expect(useProfileStore.getState().demoMode).toBe(true);
    expect(countSampleItems()).toBeGreaterThan(0);
    expect(screen.getByText('Demo mode is on')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Turn off demo mode' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Proceed to turn off' }));
    expect(useProfileStore.getState().demoMode).toBe(false);
    expect(countSampleItems()).toBe(0);
  });

  it('asks for permission and sends a test notification', async () => {
    await renderWithTheme(<SettingsScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Send a test notification' }));
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
    expect(await screen.findByText(/Test sent. It should pop up in about 5 seconds/)).toBeTruthy();
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({ identifier: 'planner-test' }),
    );
  });

  it('shows the weather location and opens the search', async () => {
    await renderWithTheme(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Weather location: Kuala Lumpur' }));
    expect(mockPush).toHaveBeenCalledWith('/location');
  });

  it('clears all planner data after confirming, keeping settings', async () => {
    useTasksStore.getState().addTask({ ...emptyTaskInput(todayKey()), title: 'Pay bills' });
    useTodosStore.getState().addTodo('Buy milk');
    useHabitsStore.getState().addHabit({ name: 'Read', icon: 'menu-book' });
    useMoneyStore.getState().addRecord({ ...emptyRecordInput(todayKey()), amount: '5' });
    useSettingsStore.getState().setThemeMode('dark');

    await renderWithTheme(<SettingsScreen />);
    expect(screen.getByText('1 task · 1 to-do · 1 habit · 1 money record')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Clear all data' }));
    expect(confirmAction).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Clear all data?', destructive: true }),
    );
    expect(useTasksStore.getState().tasks).toHaveLength(0);
    expect(useTodosStore.getState().todos).toHaveLength(0);
    expect(useHabitsStore.getState().habits).toHaveLength(0);
    expect(useMoneyStore.getState().records).toHaveLength(0);
    expect(useSettingsStore.getState().themeMode).toBe('dark');
    expect(screen.getByText('Nothing saved yet')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Clear all data' })).toBeNull();
  });

  it('shows the copyright line', async () => {
    await renderWithTheme(<SettingsScreen />);
    expect(screen.getByText('© 2026 Syarifah Radzi. All rights reserved.')).toBeTruthy();
  });
});
