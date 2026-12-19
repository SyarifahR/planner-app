import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { HeaderIconButton } from '@/components/HeaderIconButton';
import { WeatherButton } from '@/features/weather/WeatherButton';

type HeaderActionsProps = {
  children?: ReactNode;
};

export function HeaderActions({ children }: HeaderActionsProps) {
  return (
    <>
      {children}
      <WeatherButton />
      <HeaderIconButton
        icon="settings"
        accessibilityLabel="Settings"
        onPress={() => router.push('/settings')}
      />
    </>
  );
}
