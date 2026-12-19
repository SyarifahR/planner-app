import { MaterialIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hitSlopFor, iconSize, layout, sizes, spacing, useTheme } from '@/theme';

import { SakuraBackdrop } from './SakuraBackdrop';
import { AppText } from './AppText';
import { PrimaryButton, TextButton } from './Buttons';

type FormScreenProps = {
  title: string;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  children: ReactNode;
};

export function FormScreen({
  title,
  onClose,
  onSave,
  saveLabel = 'Save',
  children,
}: FormScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SakuraBackdrop variant="form" />
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top,
            height: insets.top + sizes.headerCollapsed,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.topInner}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            hitSlop={hitSlopFor(iconSize.fab)}
          >
            <MaterialIcons name="close" size={iconSize.fab} color={colors.textPrimary} />
          </Pressable>
          <AppText variant="h2" accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
        </View>
      </View>
      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.column}>{children}</View>
        </ScrollView>
        {onSave ? (
          <View
            style={[
              styles.bar,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: insets.bottom + spacing.md,
              },
            ]}
          >
            <View style={styles.barInner}>
              <TextButton label="Cancel" tone="textSecondary" onPress={onClose} />
              <PrimaryButton label={saveLabel} onPress={onSave} style={styles.save} />
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    borderBottomWidth: 1,
  },
  topInner: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding + spacing.xs,
  },
  title: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: layout.screenPadding,
  },
  column: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    gap: spacing.lg,
  },
  bar: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
  },
  barInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
  },
  save: {
    flex: 1,
  },
});
