import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { IconCircle } from '@/components/IconCircle';
import { endDemoMode } from '@/store/sampleData';
import { cardSurface, layout, radius, sizes, spacing, useTheme } from '@/theme';

type DemoOffDialogProps = {
  visible: boolean;
  onClose: () => void;
};

export function DemoOffDialog({ visible, onClose }: DemoOffDialogProps) {
  const { colors, isDark } = useTheme();

  const proceed = () => {
    endDemoMode();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Keep demo mode on"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[styles.dialog, cardSurface(colors, isDark)]}
        >
          <View style={styles.heading}>
            <IconCircle name="science" />
            <AppText variant="h2" accessibilityRole="header" style={styles.title}>
              Turn off demo mode?
            </AppText>
          </View>
          <AppText color="textSecondary">
            Turning off demo mode will erase all dummy data in the app. This action cannot be
            undone.
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Anything you added yourself stays.
          </AppText>
          <View style={styles.actions}>
            <TextButton label="Cancel" tone="textSecondary" onPress={onClose} />
            <PrimaryButton
              label="Proceed to turn off"
              icon="delete-sweep"
              tone="error"
              onPress={proceed}
              style={styles.proceed}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: layout.screenPadding,
  },
  dialog: {
    width: '100%',
    maxWidth: sizes.dialogWidth,
    borderRadius: radius.card,
    padding: layout.cardPadding + spacing.xs,
    gap: spacing.md,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  proceed: {
    flexShrink: 1,
  },
});
