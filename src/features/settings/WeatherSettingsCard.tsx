import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconCircle } from '@/components/IconCircle';
import { useSettingsStore } from '@/store/settingsStore';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

export function WeatherSettingsCard() {
  const { colors } = useTheme();
  const location = useSettingsStore((s) => s.location);

  return (
    <Card style={styles.card}>
      <AppText variant="h3">Weather</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Weather location: ${location.name}`}
        accessibilityHint="Opens a search to change it"
        onPress={() => router.push('/location')}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <IconCircle name="place" />
        <View style={styles.text}>
          <AppText variant="body" numberOfLines={1}>
            {location.name}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Location for the weather button at the top
          </AppText>
        </View>
        <MaterialIcons name="chevron-right" size={iconSize.list} color={colors.textSecondary} />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
