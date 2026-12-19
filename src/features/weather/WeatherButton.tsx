import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import type { IconName } from '@/components/IconCircle';
import { hitSlopFor, iconSize, radius, spacing, useTheme } from '@/theme';

import { useWeather } from './useWeather';
import { describeWeather, formatTemp } from './weatherLogic';
import { WeatherPopup } from './WeatherPopup';

const HEIGHT = 36;

export function WeatherButton() {
  const { colors } = useTheme();
  const { location, weather, status } = useWeather();
  const [open, setOpen] = useState(false);

  let icon: IconName = status === 'loading' ? 'cloud-queue' : 'cloud-off';
  let label = 'Weather unavailable. Show details';
  let temp: string | null = null;
  if (weather) {
    const condition = describeWeather(weather.code, weather.isDay);
    icon = condition.icon;
    temp = formatTemp(weather.temperature);
    label = `Weather in ${location.name}: ${temp} ${condition.label}. Show details`;
  } else if (status === 'loading') {
    label = 'Weather loading. Show details';
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        hitSlop={hitSlopFor(HEIGHT)}
        style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.backdrop }]}
      >
        <MaterialIcons name={icon} size={iconSize.inline} color={colors.textOnGradient} />
        {temp ? (
          <AppText variant="label" color="textOnGradient">
            {temp}
          </AppText>
        ) : null}
      </Pressable>
      <WeatherPopup visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    height: HEIGHT,
    minWidth: HEIGHT,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
