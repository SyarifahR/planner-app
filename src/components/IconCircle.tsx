import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { iconSize, sizes, useTheme } from '@/theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type IconCircleProps = {
  name: IconName;
  size?: number;
  iconSizeOverride?: number;
};

export function IconCircle({ name, size = sizes.iconCircle, iconSizeOverride }: IconCircleProps) {
  const { colors } = useTheme();
  const glyph = iconSizeOverride ?? (size > sizes.iconCircle ? iconSize.empty : iconSize.inline);
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primaryLight },
      ]}
    >
      <MaterialIcons name={name} size={glyph} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
