import { fireEvent, screen } from '@testing-library/react-native';

import { ProfileSettingsCard } from '@/features/settings/ProfileSettingsCard';
import { useProfileStore } from '@/store/profileStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import WelcomeScreen from '@/../app/welcome';

jest.mock('@/lib/confirm', () => ({ confirmAction: jest.fn(() => Promise.resolve(true)) }));

describe('Welcome screen', () => {
  beforeEach(() => {
    useProfileStore.setState({ name: null });
  });

  it('asks for a name before starting', async () => {
    await renderWithTheme(<WelcomeScreen />);
    expect(screen.getByText('What’s your name?')).toBeTruthy();
    expect(screen.getByLabelText('Planner logo')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Let’s begin' }));
    expect(screen.getByText('Please type your name so I know what to call you.')).toBeTruthy();
    expect(useProfileStore.getState().name).toBeNull();

    await fireEvent.changeText(screen.getByLabelText('Your name'), '  Aisyah   Rahman ');
    await fireEvent.press(screen.getByRole('button', { name: 'Let’s begin' }));
    expect(useProfileStore.getState().name).toBe('Aisyah Rahman');
  });
});

describe('Copyright', () => {
  it('shows on the Welcome screen', async () => {
    await renderWithTheme(<WelcomeScreen />);
    expect(screen.getByText('© 2026 Syarifah Radzi. All rights reserved.')).toBeTruthy();
  });
});

describe('Profile settings', () => {
  beforeEach(() => {
    useProfileStore.setState({ name: 'Aisyah' });
  });

  it('changes the name', async () => {
    await renderWithTheme(<ProfileSettingsCard />);
    expect(screen.getByText('Aisyah')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Edit name' }));
    await fireEvent.changeText(screen.getByLabelText('Your name'), 'Nur Aisyah');
    await fireEvent.press(screen.getByRole('button', { name: 'Save name' }));
    expect(useProfileStore.getState().name).toBe('Nur Aisyah');
    expect(screen.getByText('Nur Aisyah')).toBeTruthy();
  });

  it('signs out after confirming', async () => {
    await renderWithTheme(<ProfileSettingsCard />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    expect(useProfileStore.getState().name).toBeNull();
  });
});
