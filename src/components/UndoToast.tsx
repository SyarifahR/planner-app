import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { useUndoStore } from '@/store/undoStore';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';

export function UndoToast() {
  const { colors } = useTheme();
  const toast = useUndoStore((s) => s.toast);
  const undoNow = useUndoStore((s) => s.undoNow);
  const dismiss = useUndoStore((s) => s.dismiss);

  if (!toast) return null;

  return (
    <Animated.View
      key={toast.id}
      entering={FadeInDown.duration(160)}
      exiting={FadeOutDown.duration(140)}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.toast,
        { backgroundColor: colors.textPrimary, boxShadow: `0 4px 12px ${colors.shadowStrong}` },
      ]}
    >
      <AppText
        variant="bodySmall"
        numberOfLines={1}
        style={[styles.message, { color: colors.background }]}
      >
        {toast.message}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Undo delete"
        onPress={undoNow}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <MaterialIcons name="undo" size={iconSize.inline} color={colors.background} />
        <AppText variant="button" style={{ color: colors.background }}>
          Undo
        </AppText>
      </Pressable>
      <View style={[styles.sep, { backgroundColor: colors.background }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close message"
        onPress={dismiss}
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}
      >
        <MaterialIcons name="close" size={iconSize.inline} color={colors.background} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    minHeight: sizes.control,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
  },
  message: {
    flex: 1,
  },
  action: {
    minHeight: sizes.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  sep: {
    width: 1,
    height: spacing.xl,
    opacity: 0.3,
  },
  close: {
    width: sizes.control,
    minHeight: sizes.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
