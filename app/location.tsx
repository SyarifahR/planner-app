import { router } from 'expo-router';

import { LocationSearch } from '@/features/weather/LocationSearch';
import { useSettingsStore } from '@/store/settingsStore';

export default function LocationScreen() {
  const location = useSettingsStore((s) => s.location);
  const setLocation = useSettingsStore((s) => s.setLocation);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/settings');
    }
  };

  return (
    <LocationSearch
      current={location}
      onClose={close}
      onPick={(next) => {
        setLocation(next);
        close();
      }}
    />
  );
}
