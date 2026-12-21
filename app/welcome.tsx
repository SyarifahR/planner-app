import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Copyright } from '@/components/Copyright';
import { SakuraBackdrop } from '@/components/SakuraBackdrop';
import { TextField } from '@/components/TextField';
import { isValidName, NAME_MAX_LENGTH } from '@/features/profile/profileLogic';
import { useProfileStore } from '@/store/profileStore';
import { startDemoMode } from '@/store/sampleData';
import { iconSize, layout, radius, sizes, spacing, useTheme, withAlpha } from '@/theme';

const LOGO = require('../assets/images/logo.png');

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const signIn = useProfileStore((s) => s.signIn);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [demo, setDemo] = useState(false);
  const reduceMotion = useReducedMotion();
  const float = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    float.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [float, reduceMotion]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 + float.value * 12 }, { rotate: `${-3 + float.value * 6}deg` }],
  }));

  const submit = () => {
    if (!isValidName(name)) {
      setError('Please type your name so I know what to call you.');
      return;
    }
    if (demo) startDemoMode();
    signIn(name);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SakuraBackdrop variant="welcome" />
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xxl },
          ]}
        >
          <View style={styles.column}>
            <View style={[styles.halo, { backgroundColor: withAlpha(colors.primaryLight, 0.85) }]}>
              <Animated.View style={logoStyle}>
                <Image
                  source={LOGO}
                  style={styles.logo}
                  contentFit="contain"
                  accessibilityLabel="Planner logo"
                />
              </Animated.View>
            </View>

            <View style={styles.titles}>
              <AppText variant="label" color="primary">
                Hello there, welcome to Planner
              </AppText>
              <AppText variant="display" accessibilityRole="header" style={styles.center}>
                What’s your name?
              </AppText>
              <AppText variant="bodySmall" color="textSecondary" style={styles.center}>
                I’ll use it to greet you each day. It stays on this device.
              </AppText>
            </View>

            <Card style={styles.card}>
              <TextField
                accessibilityLabel="Your name"
                placeholder="Type your name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (error) setError(undefined);
                }}
                maxLength={NAME_MAX_LENGTH}
                autoCapitalize="words"
                autoComplete="given-name"
                returnKeyType="go"
                onSubmitEditing={submit}
                error={error}
              />
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: demo }}
                accessibilityLabel="Start in demo mode"
                accessibilityHint="Fills the app with example data you can erase later"
                onPress={() => setDemo((value) => !value)}
                style={({ pressed }) => [
                  styles.demo,
                  { backgroundColor: demo ? colors.primaryLight : colors.surfaceMuted },
                  pressed && styles.pressed,
                ]}
              >
                <MaterialIcons
                  name={demo ? 'check-box' : 'check-box-outline-blank'}
                  size={iconSize.list}
                  color={colors.primary}
                />
                <View style={styles.demoText}>
                  <AppText variant="label">Start in demo mode</AppText>
                  <AppText variant="caption" color="textSecondary">
                    See the app filled with example tasks, habits and money. Turn it off any time to
                    erase them.
                  </AppText>
                </View>
              </Pressable>
              <PrimaryButton label="Let’s begin" icon="arrow-forward" onPress={submit} />
            </Card>

            <AppText variant="caption" color="textSecondary" style={styles.center}>
              No account or password needed.
            </AppText>
            <Copyright />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  column: {
    width: '100%',
    maxWidth: sizes.welcomeWidth,
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.xl,
  },
  halo: {
    width: sizes.logoHalo,
    height: sizes.logoHalo,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: sizes.logo,
    height: sizes.logo,
  },
  titles: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  center: {
    textAlign: 'center',
  },
  card: {
    alignSelf: 'stretch',
    gap: spacing.md,
  },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.rowMin,
    borderRadius: radius.control,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  demoText: {
    flex: 1,
    gap: spacing.xxs,
  },
  pressed: {
    opacity: 0.7,
  },
});
