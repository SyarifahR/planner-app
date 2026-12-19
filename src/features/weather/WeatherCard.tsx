import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconCircle } from '@/components/IconCircle';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { useWeather } from './useWeather';
import { describeWeather, formatTemp, weatherSummary } from './weatherLogic';

export function WeatherCard() {
  const { colors } = useTheme();
  const { location, weather, fetchedAt, status, refresh } = useWeather();
  const loading = status === 'loading';
  const place = location.name.split(',')[0];

  let icon: Parameters<typeof IconCircle>[0]['name'] = 'cloud-queue';
  let title = 'Loading weather…';
  let detail = place;
  let label = `Weather for ${location.name}, loading`;

  if (weather) {
    const condition = describeWeather(weather.code, weather.isDay);
    const updated = fetchedAt ? format(new Date(fetchedAt), 'h:mm a').toLowerCase() : '';
    const summary = weatherSummary(weather);
    icon = condition.icon;
    title = `${formatTemp(weather.temperature)} ${condition.label}`;
    detail = [place, summary].filter(Boolean).join(' · ');
    if (status === 'offline') detail = `Offline · from ${updated}`;
    if (status === 'error') detail = `Couldn’t update · from ${updated}`;
    label = `Weather in ${location.name}: ${title}${
      weather.feelsLike !== null ? `, feels like ${formatTemp(weather.feelsLike)}` : ''
    }. ${detail}. Updated ${updated}`;
  } else if (status === 'offline') {
    icon = 'cloud-off';
    title = 'You’re offline';
    detail = 'Weather loads when you’re back online. Tap to try again.';
    label = 'Weather unavailable offline. Tap to try again';
  } else if (status === 'error') {
    icon = 'cloud-off';
    title = 'Weather unavailable';
    detail = 'Couldn’t reach the weather service. Tap to try again.';
    label = 'Weather unavailable. Tap to try again';
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Refreshes the weather"
      accessibilityState={{ busy: loading }}
      onPress={() => refresh(true)}
      disabled={loading}
    >
      {({ pressed }) => (
        <Card style={[styles.card, pressed && styles.pressed]}>
          <IconCircle name={icon} />
          <View style={styles.text}>
            <AppText variant="h3" numberOfLines={1}>
              {title}
            </AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={2}>
              {detail}
            </AppText>
          </View>
          <View style={styles.action}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <MaterialIcons name="refresh" size={iconSize.list} color={colors.textSecondary} />
            )}
          </View>
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: sizes.rowMin + spacing.xl,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  action: {
    width: iconSize.list,
    alignItems: 'center',
  },
});
