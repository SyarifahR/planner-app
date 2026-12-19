import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { hitSlopFor, iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { ImageSource, pickReceiptImage } from './receipts/receiptImage';
import { saveReceiptImage } from './receipts/receiptStorage';
import { ReceiptViewer } from './receipts/ReceiptViewer';
import { useReceiptUri } from './receipts/useReceiptUri';

const THUMB_WIDTH = 44;
const THUMB_HEIGHT = 58;
const PREVIEW_LINES = 4;

type ReceiptFieldProps = {
  receiptRef: string | null;
  receiptText: string | null;
  onChange: (receiptRef: string | null, receiptText: string | null) => void;
};

export function ReceiptField({ receiptRef, receiptText, onChange }: ReceiptFieldProps) {
  const { colors } = useTheme();
  const uri = useReceiptUri(receiptRef);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [viewing, setViewing] = useState(false);
  const [showText, setShowText] = useState(false);

  const attach = async (source: ImageSource) => {
    setMessage(null);
    setBusy(true);
    try {
      const result = await pickReceiptImage(source);
      if (result.status === 'denied') {
        setMessage('Camera access is off. Allow it in your phone’s settings, or choose an image.');
      } else if (result.status === 'picked') {
        onChange(await saveReceiptImage(result.image), receiptText);
      }
    } catch {
      setMessage('Couldn’t save that image. Try another one.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.field}>
      <AppText variant="label" color="textSecondary">
        Receipt (optional)
      </AppText>

      {receiptRef ? (
        <View style={[styles.attached, { borderColor: colors.border }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View receipt image"
            onPress={() => setViewing(true)}
            style={({ pressed }) => [styles.preview, pressed && styles.pressed]}
          >
            <View style={[styles.thumb, { backgroundColor: colors.surfaceMuted }]}>
              {uri ? (
                <Image source={{ uri }} style={styles.thumbImage} resizeMode="cover" />
              ) : (
                <MaterialIcons name="receipt" size={iconSize.list} color={colors.textSecondary} />
              )}
            </View>
            <View style={styles.flex}>
              <AppText variant="body">Receipt image</AppText>
              <AppText variant="caption" color="textSecondary">
                Tap to view
              </AppText>
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove receipt image"
            onPress={() => onChange(null, receiptText)}
            hitSlop={hitSlopFor(iconSize.inline)}
          >
            <MaterialIcons name="close" size={iconSize.inline} color={colors.textSecondary} />
          </Pressable>
        </View>
      ) : busy ? (
        <View style={styles.busy}>
          <ActivityIndicator size="small" color={colors.primary} />
          <AppText variant="bodySmall" color="textSecondary">
            Saving image…
          </AppText>
        </View>
      ) : (
        <View style={styles.buttons}>
          <TextButton label="Take photo" icon="photo-camera" onPress={() => attach('camera')} />
          <TextButton label="Choose image" icon="photo-library" onPress={() => attach('library')} />
        </View>
      )}

      {message ? (
        <AppText variant="caption" color="error">
          {message}
        </AppText>
      ) : null}

      {receiptText ? (
        <View style={[styles.textBox, { backgroundColor: colors.surfaceMuted }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showText }}
            accessibilityLabel={showText ? 'Hide scanned text' : 'Show scanned text'}
            onPress={() => setShowText((value) => !value)}
            style={styles.textToggle}
          >
            <AppText variant="label" color="textSecondary">
              Scanned text
            </AppText>
            <MaterialIcons
              name={showText ? 'expand-less' : 'expand-more'}
              size={iconSize.inline}
              color={colors.textSecondary}
            />
          </Pressable>
          <AppText
            variant="bodySmall"
            color="textSecondary"
            numberOfLines={showText ? undefined : PREVIEW_LINES}
            selectable
          >
            {receiptText}
          </AppText>
        </View>
      ) : null}

      <ReceiptViewer uri={uri} visible={viewing} onClose={() => setViewing(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  attached: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingRight: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  preview: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  thumb: {
    width: THUMB_WIDTH,
    height: THUMB_HEIGHT,
    borderRadius: spacing.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  flex: {
    flex: 1,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.control,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: -spacing.lg,
  },
  textBox: {
    borderRadius: radius.control,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  textToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: sizes.chip,
  },
});
