import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { iconSize, Palette, radius, spacing, useTheme } from '@/theme';

type PaletteTileProps = {
  palette: Palette;
  selected: boolean;
  onPress: () => void;
};

export function PaletteTile({ palette, selected, onPress }: PaletteTileProps) {
  const { colors } = useTheme();
  const swatches = [palette.colors.background, palette.colors.primary, palette.colors.accent];

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${palette.name} palette`}
      onPress={onPress}
      style={[
        styles.tile,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <LinearGradient
        colors={[palette.colors.gradientStart, palette.colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.strip}
      />
      <View style={styles.body}>
        <View style={styles.swatches}>
          {swatches.map((swatch, index) => (
            <View
              key={index}
              style={[styles.dot, { backgroundColor: swatch, borderColor: colors.border }]}
            />
          ))}
        </View>
        <AppText variant="label" numberOfLines={1} style={styles.name}>
          {palette.name}
        </AppText>
        {selected ? (
          <MaterialIcons name="check-circle" size={iconSize.inline} color={colors.primary} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
  strip: {
    height: 18,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 34,
  },
  swatches: {
    flexDirection: 'row',
    gap: spacing.xxs,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  name: {
    flex: 1,
  },
});
