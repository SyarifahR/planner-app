import { MaterialIcons } from '@expo/vector-icons';
import { type ReactNode, useCallback, useRef } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { dropTarget, moveIndex } from '@/lib/list';
import { hitSlopFor, iconSize, sizes, useTheme } from '@/theme';

type RowInfo = {
  index: number;
  handle: ReactNode;
};

type ReorderableListProps<T> = {
  items: T[];
  keyOf: (item: T) => string;
  labelOf: (item: T) => string;
  onReorder: (keys: string[]) => void;
  renderItem: (item: T, info: RowInfo) => ReactNode;
  renderDivider?: () => ReactNode;
};

export function ReorderableList<T>({
  items,
  keyOf,
  labelOf,
  onReorder,
  renderItem,
  renderDivider,
}: ReorderableListProps<T>) {
  const keys = items.map(keyOf);
  const heightMap = useRef(new Map<string, number>());
  const heights = useSharedValue<number[]>(keys.map(() => sizes.rowMin));
  const active = useSharedValue(-1);
  const offset = useSharedValue(0);
  const target = useSharedValue(-1);

  const syncHeights = useCallback(
    (list: string[]) => {
      heights.set(list.map((key) => heightMap.current.get(key) ?? sizes.rowMin));
    },
    [heights],
  );

  const move = useCallback(
    (from: number, to: number) => {
      if (from === to || from < 0 || to < 0 || from >= keys.length) return;
      const next = moveIndex(keys, from, to);
      onReorder(next);
      syncHeights(next);
    },
    [keys, onReorder, syncHeights],
  );

  const finish = useCallback(
    (from: number, to: number) => {
      move(from, to);
      active.set(-1);
      offset.set(0);
      target.set(-1);
    },
    [active, move, offset, target],
  );

  return (
    <View>
      {items.map((item, index) => {
        const key = keyOf(item);
        return (
          <Row
            key={key}
            index={index}
            label={labelOf(item)}
            count={items.length}
            active={active}
            offset={offset}
            target={target}
            heights={heights}
            onFinish={finish}
            onMove={move}
            onLayout={(event) => {
              heightMap.current.set(key, event.nativeEvent.layout.height);
              syncHeights(keys);
            }}
            divider={index > 0 && renderDivider ? renderDivider() : null}
            render={(handle) => renderItem(item, { index, handle })}
          />
        );
      })}
    </View>
  );
}

type RowProps = {
  index: number;
  label: string;
  count: number;
  active: SharedValue<number>;
  offset: SharedValue<number>;
  target: SharedValue<number>;
  heights: SharedValue<number[]>;
  onFinish: (from: number, to: number) => void;
  onMove: (from: number, to: number) => void;
  onLayout: (event: LayoutChangeEvent) => void;
  divider: ReactNode;
  render: (handle: ReactNode) => ReactNode;
};

function Row({
  index,
  label,
  count,
  active,
  offset,
  target,
  heights,
  onFinish,
  onMove,
  onLayout,
  divider,
  render,
}: RowProps) {
  const { colors } = useTheme();

  const pan = usePanGesture({
    minDistance: 2,
    onActivate: () => {
      'worklet';
      active.set(index);
      target.set(index);
      offset.set(0);
    },
    onUpdate: (event) => {
      'worklet';
      const list = heights.value;
      let top = 0;
      for (let i = 0; i < index; i++) top += list[i];
      let total = 0;
      for (let i = 0; i < list.length; i++) total += list[i];
      const min = -top;
      const max = total - top - list[index];
      offset.set(Math.min(max, Math.max(min, event.translationY)));
      target.set(dropTarget(list, index, offset.value));
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(onFinish, index, target.value);
    },
    onFinalize: () => {
      'worklet';
      if (active.value === index && target.value === index) {
        active.set(-1);
        offset.set(0);
      }
    },
  });

  const style = useAnimatedStyle(() => {
    const from = active.value;
    if (from < 0) {
      return { transform: [{ translateY: 0 }, { scale: 1 }], zIndex: 0, opacity: 1 };
    }
    if (from === index) {
      return {
        transform: [{ translateY: offset.value }, { scale: 1.02 }],
        zIndex: 10,
        opacity: 0.95,
      };
    }
    const to = target.value;
    const size = heights.value[from] ?? 0;
    let shift = 0;
    if (from < index && index <= to) shift = -size;
    if (to <= index && index < from) shift = size;
    return {
      transform: [{ translateY: withTiming(shift, { duration: 120 }) }, { scale: 1 }],
      zIndex: 0,
      opacity: 1,
    };
  });

  const handle = (
    <GestureDetector gesture={pan} touchAction="none">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Reorder ${label}`}
        accessibilityHint="Drag up or down, or use the actions to move"
        accessibilityActions={[
          { name: 'increment', label: 'Move down' },
          { name: 'decrement', label: 'Move up' },
        ]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'increment' && index < count - 1) {
            onMove(index, index + 1);
          }
          if (event.nativeEvent.actionName === 'decrement' && index > 0) {
            onMove(index, index - 1);
          }
        }}
        hitSlop={hitSlopFor(iconSize.list)}
        style={styles.handle}
      >
        <MaterialIcons name="drag-indicator" size={iconSize.list} color={colors.textSecondary} />
      </View>
    </GestureDetector>
  );

  return (
    <Animated.View onLayout={onLayout} style={[styles.row, style]}>
      {divider}
      {render(handle)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'relative',
  },
  handle: {
    cursor: 'grab',
  },
});
