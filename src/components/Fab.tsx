import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { cardSurface, iconSize, layout, radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import type { IconName } from './IconCircle';
import { UndoToast } from './UndoToast';

export type FabAction = {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
};

export type FabConfig = {
  accessibilityLabel: string;
  icon?: IconName;
  onPress?: () => void;
  actions?: FabAction[];
};

type FabProps = FabConfig & {
  visible: SharedValue<number>;
};

const HIDE_DISTANCE = sizes.fab + spacing.xl * 2;

export function Fab({ visible, accessibilityLabel, icon = 'add', onPress, actions }: FabProps) {
  const { colors, isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const openProgress = useSharedValue(0);
  const hasMenu = !!actions && actions.length > 0;

  useEffect(() => {
    openProgress.value = withTiming(open ? 1 : 0, { duration: 180 });
  }, [open, openProgress]);

  const buttonStyle = useAnimatedStyle(() => {
    const shown = Math.max(visible.value, openProgress.value);
    return {
      opacity: shown,
      transform: [{ translateY: (1 - shown) * HIDE_DISTANCE }],
    };
  });

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${openProgress.value * 45}deg` }],
  }));

  const menuStyle = useAnimatedStyle(() => ({
    opacity: openProgress.value,
    transform: [{ translateY: (1 - openProgress.value) * spacing.md }],
  }));

  const close = () => setOpen(false);

  const handlePress = () => {
    if (hasMenu) {
      setOpen((value) => !value);
    } else {
      onPress?.();
    }
  };

  return (
    <>
      {open ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={close}
          style={[StyleSheet.absoluteFill, styles.backdrop, { backgroundColor: colors.backdrop }]}
        />
      ) : null}
      <View pointerEvents="box-none" style={styles.layer}>
        <Animated.View pointerEvents="box-none" style={[styles.column, buttonStyle]}>
          {open && hasMenu ? (
            <Animated.View style={[styles.menu, menuStyle]}>
              {actions.map((action) => (
                <Pressable
                  key={action.key}
                  accessibilityRole="button"
                  accessibilityLabel={action.label}
                  onPress={() => {
                    close();
                    action.onPress();
                  }}
                  style={styles.actionRow}
                >
                  <View style={[styles.actionLabel, cardSurface(colors, isDark)]}>
                    <AppText variant="label">{action.label}</AppText>
                  </View>
                  <View
                    style={[
                      styles.mini,
                      cardSurface(colors, isDark),
                      { boxShadow: `0 2px 8px ${colors.shadowStrong}` },
                    ]}
                  >
                    <MaterialIcons name={action.icon} size={iconSize.list} color={colors.primary} />
                  </View>
                </Pressable>
              ))}
            </Animated.View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={open ? 'Close menu' : accessibilityLabel}
            accessibilityState={hasMenu ? { expanded: open } : undefined}
            onPress={handlePress}
            style={({ pressed }) => [
              styles.fab,
              {
                backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                boxShadow: `0 4px 12px ${colors.shadowStrong}`,
              },
            ]}
          >
            <Animated.View style={iconStyle}>
              <MaterialIcons name={icon} size={iconSize.fab} color={colors.textOnPrimary} />
            </Animated.View>
          </Pressable>
        </Animated.View>
        <View pointerEvents="box-none" style={styles.toastWrap}>
          <UndoToast />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    zIndex: 20,
  },
  layer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.xl,
    alignItems: 'center',
    zIndex: 30,
  },
  toastWrap: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    paddingHorizontal: layout.screenPadding,
  },
  column: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignItems: 'flex-end',
    paddingRight: spacing.xl,
    gap: spacing.lg,
  },
  menu: {
    alignItems: 'flex-end',
    gap: spacing.md,
    marginRight: (sizes.fab - sizes.fabMini) / 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionLabel: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  mini: {
    width: sizes.fabMini,
    height: sizes.fabMini,
    borderRadius: sizes.fabMini / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: sizes.fab,
    height: sizes.fab,
    borderRadius: sizes.fab / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
