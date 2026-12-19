import {
  useAnimatedScrollHandler,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const DIRECTION_THRESHOLD = 4;
const TOP_ZONE = 8;
const REAPPEAR_DELAY = 1200;

export function useCollapsingScroll() {
  const scrollY = useSharedValue(0);
  const fabVisible = useSharedValue(1);
  const lastY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      const delta = y - lastY.value;
      if (y <= TOP_ZONE || delta < -DIRECTION_THRESHOLD) {
        fabVisible.value = withTiming(1, { duration: 180 });
      } else if (delta > DIRECTION_THRESHOLD) {
        fabVisible.value = withSequence(
          withTiming(0, { duration: 150 }),
          withDelay(REAPPEAR_DELAY, withTiming(1, { duration: 200 })),
        );
      }
      lastY.value = y;
      scrollY.value = y;
    },
  });

  return { scrollY, fabVisible, onScroll };
}
