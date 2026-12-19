import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { useProfileStore } from '@/store/profileStore';
import { hitSlopFor, iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { DemoOffDialog } from './DemoOffDialog';

export function DemoTag() {
  const { colors } = useTheme();
  const demoMode = useProfileStore((s) => s.demoMode);
  const [open, setOpen] = useState(false);

  if (!demoMode) return null;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Demo mode is on"
        accessibilityHint="Opens the option to turn off demo mode"
        onPress={() => setOpen(true)}
        hitSlop={hitSlopFor(sizes.tag)}
        style={({ pressed }) => [
          styles.tag,
          { backgroundColor: colors.surface, borderColor: colors.primary },
          pressed && styles.pressed,
        ]}
      >
        <MaterialIcons name="science" size={iconSize.meta} color={colors.primary} />
        <AppText variant="caption" color="primary">
          Demo
        </AppText>
      </Pressable>
      <DemoOffDialog visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  tag: {
    height: sizes.tag,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
