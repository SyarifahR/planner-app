import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { GlassPanel } from '@/components/GlassPanel';
import { IconCircle, IconName } from '@/components/IconCircle';
import { iconSize, layout, sizes, spacing, useTheme } from '@/theme';

import { useWeather } from './useWeather';
import { describeWeather, formatTemp } from './weatherLogic';

const POPUP_WIDTH = 320;

type WeatherPopupProps = {
  visible: boolean;
  onClose: () => void;
};

type Detail = { key: string; icon: IconName; label: string };

export function WeatherPopup({ visible, onClose }: WeatherPopupProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { location, weather, fetchedAt, status, refresh } = useWeather();
  const loading = status === 'loading';
  const place = location.name.split(',')[0];
  const sideGap = Math.max(
    layout.screenPadding,
    (width - layout.maxContentWidth) / 2 + layout.screenPadding,
  );
  const panelWidth = Math.min(POPUP_WIDTH, width - layout.screenPadding * 2);
  const updated = fetchedAt ? format(new Date(fetchedAt), 'h:mm a').toLowerCase() : null;

  const condition = weather ? describeWeather(weather.code, weather.isDay) : null;
  const details: Detail[] = [];
  if (weather?.feelsLike != null) {
    details.push({
      key: 'feels',
      icon: 'thermostat',
      label: `Feels like ${formatTemp(weather.feelsLike)}`,
    });
  }
  if (weather?.rainChance != null) {
    details.push({
      key: 'rain',
      icon: 'water-drop',
      label: `Rain ${Math.round(weather.rainChance)}%`,
    });
  }
  if (weather?.high != null) {
    details.push({ key: 'high', icon: 'arrow-upward', label: `High ${formatTemp(weather.high)}` });
  }
  if (weather?.low != null) {
    details.push({ key: 'low', icon: 'arrow-downward', label: `Low ${formatTemp(weather.low)}` });
  }

  let statusText = updated ? `Updated ${updated}` : 'Loading weather…';
  if (status === 'offline') {
    statusText = updated
      ? `You’re offline · from ${updated}`
      : 'You’re offline. Weather loads when you’re back online.';
  } else if (status === 'error') {
    statusText = updated
      ? `Couldn’t update · from ${updated}`
      : 'Couldn’t reach the weather service.';
  }

  const changeLocation = () => {
    onClose();
    router.push('/location');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close weather"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
        />
        <GlassPanel
          padded
          accessibilityViewIsModal
          accessibilityLabel={`Weather in ${location.name}`}
          style={[
            styles.panel,
            { top: insets.top + sizes.headerCollapsed, right: sideGap, width: panelWidth },
          ]}
        >
          <View style={styles.headline}>
            <IconCircle
              name={condition?.icon ?? (status === 'loading' ? 'cloud-queue' : 'cloud-off')}
              size={sizes.avatar}
            />
            <View style={styles.headlineText}>
              {weather && condition ? (
                <>
                  <AppText variant="display">{formatTemp(weather.temperature)}</AppText>
                  <AppText variant="bodySmall" color="textSecondary">
                    {condition.label}
                  </AppText>
                </>
              ) : (
                <AppText variant="h3">
                  {status === 'loading' ? 'Loading weather…' : 'Weather unavailable'}
                </AppText>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close weather"
              onPress={onClose}
              style={styles.close}
            >
              <MaterialIcons name="close" size={iconSize.list} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.place}>
            <MaterialIcons name="location-on" size={iconSize.meta} color={colors.accent} />
            <AppText variant="label" numberOfLines={1} style={styles.flex}>
              {place}
            </AppText>
          </View>

          {details.length > 0 ? (
            <View style={styles.details}>
              {details.map((detail) => (
                <View
                  key={detail.key}
                  style={[styles.detail, { backgroundColor: colors.surfaceMuted }]}
                >
                  <MaterialIcons name={detail.icon} size={iconSize.meta} color={colors.primary} />
                  <AppText variant="caption">{detail.label}</AppText>
                </View>
              ))}
            </View>
          ) : null}

          <AppText variant="caption" color="textSecondary">
            {statusText}
          </AppText>

          <View style={styles.actions}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} style={styles.spinner} />
            ) : (
              <TextButton label="Refresh" icon="refresh" onPress={() => refresh(true)} />
            )}
            <TextButton label="Change location" icon="edit-location-alt" onPress={changeLocation} />
          </View>
        </GlassPanel>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  panel: {
    position: 'absolute',
    gap: spacing.md,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  headlineText: {
    flex: 1,
  },
  close: {
    width: sizes.hitTarget,
    height: sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.md,
    marginTop: -spacing.md,
    alignSelf: 'flex-start',
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: sizes.chip,
    paddingHorizontal: spacing.md,
    borderRadius: sizes.chip / 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.sm,
  },
  spinner: {
    marginLeft: spacing.xl,
    minHeight: sizes.control,
  },
});
