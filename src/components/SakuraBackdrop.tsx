import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizes, useTheme, withAlpha } from '@/theme';

const BRANCH = require('../../assets/images/sakura-branch.png');
const PETALS = require('../../assets/images/sakura-petals.png');

type SakuraBackdropProps = {
  variant?: 'screen' | 'form' | 'welcome';
};

export function SakuraBackdrop({ variant = 'screen' }: SakuraBackdropProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const art = isDark ? 0.3 : 0.4;
  const branchTop =
    variant === 'welcome' ? insets.top : insets.top + sizes.headerExpanded - spacingOverlap;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
      <LinearGradient
        colors={[colors.background, colors.surfaceMuted, colors.background]}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[withAlpha(colors.accent, isDark ? 0.22 : 0.26), withAlpha(colors.accent, 0)]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.2, y: 0.9 }}
        style={[styles.blob, styles.blobTop]}
      />
      <LinearGradient
        colors={[withAlpha(colors.primary, isDark ? 0.2 : 0.14), withAlpha(colors.primary, 0)]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0.9, y: 0.1 }}
        style={[styles.blob, styles.blobBottom]}
      />
      <LinearGradient
        colors={[
          withAlpha(colors.gradientStart, isDark ? 0.18 : 0.3),
          withAlpha(colors.gradientStart, 0),
        ]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 0 }}
        style={[styles.blob, styles.blobMiddle]}
      />
      {variant === 'form' ? null : (
        <Image
          source={BRANCH}
          contentFit="contain"
          style={[styles.branch, { top: branchTop, opacity: art }]}
        />
      )}
      <Image
        source={PETALS}
        contentFit="contain"
        style={[
          styles.petals,
          variant === 'welcome' ? styles.petalsWelcome : null,
          { opacity: art, bottom: variant === 'welcome' ? insets.bottom : 0 },
        ]}
      />
    </View>
  );
}

const spacingOverlap = 12;

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobTop: {
    width: 420,
    height: 420,
    top: -120,
    right: -140,
  },
  blobBottom: {
    width: 460,
    height: 460,
    bottom: -160,
    left: -180,
  },
  blobMiddle: {
    width: 300,
    height: 300,
    top: '38%',
    left: -120,
  },
  branch: {
    position: 'absolute',
    right: -24,
    width: 300,
    height: 230,
  },
  petals: {
    position: 'absolute',
    left: -20,
    width: 220,
    height: 220,
  },
  petalsWelcome: {
    width: 280,
    height: 280,
  },
});
