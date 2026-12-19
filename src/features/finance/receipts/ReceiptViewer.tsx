import { MaterialIcons } from '@expo/vector-icons';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hitSlopFor, iconSize, layout, spacing, useTheme } from '@/theme';

type ReceiptViewerProps = {
  uri: string | null;
  visible: boolean;
  onClose: () => void;
};

export function ReceiptViewer({ uri, visible, onClose }: ReceiptViewerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: colors.backdrop }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close receipt"
          onPress={onClose}
          hitSlop={hitSlopFor(iconSize.fab)}
          style={[styles.close, { top: insets.top + spacing.lg, backgroundColor: colors.surface }]}
        >
          <MaterialIcons name="close" size={iconSize.fab} color={colors.textPrimary} />
        </Pressable>
        {uri ? (
          <Image
            accessibilityLabel="Receipt image"
            source={{ uri }}
            resizeMode="contain"
            style={[
              styles.image,
              { marginTop: insets.top + spacing.xxl * 2, marginBottom: insets.bottom + spacing.xl },
            ]}
          />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  close: {
    position: 'absolute',
    right: layout.screenPadding,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
  },
});
