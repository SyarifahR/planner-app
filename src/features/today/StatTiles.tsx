import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import type { IconName } from '@/components/IconCircle';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

export type StatTile = {
  key: string;
  icon: IconName;
  label: string;
  value: string;
  accessibilityLabel: string;
  onPress: () => void;
};

type StatTilesProps = {
  tiles: StatTile[];
};

export function StatTiles({ tiles }: StatTilesProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {tiles.map((tile) => (
        <Pressable
          key={tile.key}
          accessibilityRole="button"
          accessibilityLabel={tile.accessibilityLabel}
          onPress={tile.onPress}
          style={styles.slot}
        >
          {({ pressed }) => (
            <Card style={[styles.tile, pressed && styles.pressed]}>
              <View style={styles.labelRow}>
                <MaterialIcons name={tile.icon} size={iconSize.meta} color={colors.accent} />
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={1}
                  style={styles.flex}
                >
                  {tile.label}
                </AppText>
              </View>
              <AppText variant="h3" numberOfLines={1}>
                {tile.value}
              </AppText>
            </Card>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  slot: {
    flex: 1,
    minWidth: 0,
  },
  tile: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.xxs,
    minHeight: sizes.rowMin + spacing.xl,
  },
  pressed: {
    opacity: 0.7,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
