import { fireEvent, screen } from '@testing-library/react-native';

import { useProfileStore } from '@/store/profileStore';
import {
  countSampleItems,
  endDemoMode,
  loadSampleData,
  resolveUnknownDemoMode,
  startDemoMode,
} from '@/store/sampleData';
import { useTodosStore } from '@/store/todosStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import TodosScreen from '@/../app/(tabs)/todos';
import WelcomeScreen from '@/../app/welcome';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

describe('Demo mode', () => {
  beforeEach(() => {
    endDemoMode();
    useTodosStore.getState().clearTodos();
    useProfileStore.setState({ name: null });
  });

  it('starts from the welcome screen when chosen', async () => {
    await renderWithTheme(<WelcomeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Your name'), 'Aisyah');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Start in demo mode' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Let’s begin' }));
    expect(useProfileStore.getState()).toMatchObject({ name: 'Aisyah', demoMode: true });
    expect(countSampleItems()).toBeGreaterThan(0);
  });

  it('starts empty when not chosen', async () => {
    await renderWithTheme(<WelcomeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Your name'), 'Aisyah');
    await fireEvent.press(screen.getByRole('button', { name: 'Let’s begin' }));
    expect(useProfileStore.getState().demoMode).toBe(false);
    expect(countSampleItems()).toBe(0);
  });

  it('shows a Demo tag that turns demo mode off after confirming, keeping own items', async () => {
    startDemoMode();
    useTodosStore.getState().addTodo('My own to-do');
    await renderWithTheme(<TodosScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Demo mode is on' }));
    expect(screen.getByText('Turn off demo mode?')).toBeTruthy();
    expect(screen.getByText(/will erase all dummy data in the app/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(useProfileStore.getState().demoMode).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Demo mode is on' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Proceed to turn off' }));
    expect(useProfileStore.getState().demoMode).toBe(false);
    expect(countSampleItems()).toBe(0);
    expect(useTodosStore.getState().todos.map((todo) => todo.title)).toEqual(['My own to-do']);
    expect(screen.queryByRole('button', { name: 'Demo mode is on' })).toBeNull();
  });
});

describe('Upgrading from an older version', () => {
  it('treats existing sample data as demo mode once', () => {
    endDemoMode();
    loadSampleData();
    useProfileStore.setState({ demoMode: null });
    resolveUnknownDemoMode();
    expect(useProfileStore.getState().demoMode).toBe(true);

    endDemoMode();
    useProfileStore.setState({ demoMode: null });
    resolveUnknownDemoMode();
    expect(useProfileStore.getState().demoMode).toBe(false);
  });
});
