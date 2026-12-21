import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Copyright } from '@/components/Copyright';
import { Screen } from '@/components/Screen';
import { SegmentedControl, SegmentOption } from '@/components/SegmentedControl';
import { RemindersSettingsCard } from '@/features/reminders/RemindersSettingsCard';
import { DataSettingsCard } from '@/features/settings/DataSettingsCard';
import { PaletteTile } from '@/features/settings/PaletteTile';
import { ProfileSettingsCard } from '@/features/settings/ProfileSettingsCard';
import { WeatherSettingsCard } from '@/features/settings/WeatherSettingsCard';
import { useSettingsStore } from '@/store/settingsStore';
import {
  DARK_PALETTE_IDS,
  LIGHT_PALETTE_IDS,
  PALETTES,
  spacing,
  ThemeMode,
  useTheme,
} from '@/theme';

const MODE_OPTIONS: SegmentOption<ThemeMode>[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { palette } = useTheme();
  const themeMode = useSettingsStore((s) => s.themeMode);
  const lightPaletteId = useSettingsStore((s) => s.lightPaletteId);
  const darkPaletteId = useSettingsStore((s) => s.darkPaletteId);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const setLightPalette = useSettingsStore((s) => s.setLightPalette);
  const setDarkPalette = useSettingsStore((s) => s.setDarkPalette);

  return (
    <Screen
      title="Settings"
      subtitle={`Showing ${palette.name}`}
      headerVariant="plain"
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      <ProfileSettingsCard />

      <Card style={styles.card}>
        <AppText variant="h3">Appearance</AppText>

        <View style={styles.field}>
          <AppText variant="label" color="textSecondary">
            Mode
          </AppText>
          <SegmentedControl
            accessibilityLabel="Theme mode"
            options={MODE_OPTIONS}
            value={themeMode}
            onChange={setThemeMode}
          />
        </View>

        <View style={styles.field}>
          <AppText variant="label" color="textSecondary">
            Light palette
          </AppText>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Light palette"
            style={styles.grid}
          >
            {LIGHT_PALETTE_IDS.map((id) => (
              <PaletteTile
                key={id}
                palette={PALETTES[id]}
                selected={id === lightPaletteId}
                onPress={() => setLightPalette(id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <AppText variant="label" color="textSecondary">
            Dark palette
          </AppText>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Dark palette"
            style={styles.grid}
          >
            {DARK_PALETTE_IDS.map((id) => (
              <PaletteTile
                key={id}
                palette={PALETTES[id]}
                selected={id === darkPaletteId}
                onPress={() => setDarkPalette(id)}
              />
            ))}
          </View>
        </View>

        <AppText variant="caption" color="textSecondary">
          System uses your light palette when your device is in light mode, and your dark palette in
          dark mode.
        </AppText>
      </Card>

      <WeatherSettingsCard />

      <RemindersSettingsCard />

      <DataSettingsCard />

      <Copyright />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
});
