import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { hitSlopFor } from '@/theme';

type HeaderLinkProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
};

const HEIGHT = 24;

export function HeaderLink({ label, accessibilityLabel, onPress }: HeaderLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      hitSlop={hitSlopFor(HEIGHT)}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <AppText variant="label" color="primary">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: HEIGHT,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
