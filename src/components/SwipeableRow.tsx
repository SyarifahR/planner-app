import { MaterialIcons } from '@expo/vector-icons';
import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { iconSize, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { useDragClickGuard } from './useDragClickGuard';

const ACTION_WIDTH = 64;

let openRow: SwipeableMethods | null = null;

type SwipeableRowProps = {
  label: string;
  onDelete: () => void;
  onEdit?: () => void;
  children: ReactNode;
};

export function SwipeableRow({ label, onDelete, onEdit, children }: SwipeableRowProps) {
  const { colors } = useTheme();
  const ref = useRef<SwipeableMethods>(null);
  const contentRef = useRef<ComponentRef<typeof View>>(null);
  const [dragging, setDragging] = useState(false);
  useDragClickGuard(contentRef);
  const settle = () => setTimeout(() => setDragging(false), 50);

  const run = (action: () => void) => {
    ref.current?.close();
    action();
  };

  return (
    <Swipeable
      ref={ref}
      friction={1.6}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      onSwipeableOpenStartDrag={() => setDragging(true)}
      onSwipeableCloseStartDrag={() => setDragging(true)}
      onSwipeableOpen={settle}
      onSwipeableWillOpen={() => {
        if (openRow && openRow !== ref.current) openRow.close();
        openRow = ref.current;
      }}
      onSwipeableClose={() => {
        if (openRow === ref.current) openRow = null;
        settle();
      }}
      childrenContainerStyle={{ backgroundColor: colors.surface }}
      renderRightActions={() => (
        <>
          {onEdit ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit ${label}`}
              onPress={() => run(onEdit)}
              style={[styles.action, { backgroundColor: colors.primaryLight }]}
            >
              <MaterialIcons name="edit" size={iconSize.list} color={colors.primary} />
              <AppText variant="caption" color="primary">
                Edit
              </AppText>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${label}`}
            onPress={() => {
              if (openRow === ref.current) openRow = null;
              onDelete();
            }}
            style={[styles.action, { backgroundColor: colors.error }]}
          >
            <MaterialIcons
              name="delete-outline"
              size={iconSize.list}
              color={colors.textOnPrimary}
            />
            <AppText variant="caption" color="textOnPrimary">
              Delete
            </AppText>
          </Pressable>
        </>
      )}
    >
      <View ref={contentRef} pointerEvents={dragging ? 'none' : 'auto'}>
        {children}
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  action: {
    width: ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
});
