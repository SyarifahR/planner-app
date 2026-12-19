import { MaterialIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { FormScreen } from '@/components/FormScreen';
import { IconCircle } from '@/components/IconCircle';
import { useMoneyDraftStore } from '@/store/moneyDraftStore';
import { iconSize, radius, spacing, useTheme } from '@/theme';

import { centsToInput } from '../moneyLogic';
import { ImageSource, pickReceiptImage, PreparedImage } from '../receipts/receiptImage';
import { saveReceiptImage } from '../receipts/receiptStorage';
import { OcrError, OcrProgress } from './ocr.types';
import { parseReceipt } from './receiptParser';
import { useReceiptReader } from './useReceiptReader';

const PREVIEW_HEIGHT = 220;
const BAR_HEIGHT = 6;

type Phase =
  | { kind: 'choose'; message?: string }
  | { kind: 'preparing' }
  | { kind: 'reading'; progress: OcrProgress }
  | { kind: 'error'; offline: boolean }
  | { kind: 'saving' };

type ReceiptScannerProps = {
  onClose: () => void;
  onDone: () => void;
  onManual: () => void;
};

function statusText(progress: OcrProgress): string {
  const percent = Math.round(progress.progress * 100);
  if (progress.stage === 'loading') {
    return 'Getting the text reader ready. The first time, it downloads about 15 MB.';
  }
  return `Reading the receipt… ${percent}%`;
}

export function ReceiptScanner({ onClose, onDone, onManual }: ReceiptScannerProps) {
  const { colors } = useTheme();
  const reader = useReceiptReader();
  const setDraft = useMoneyDraftStore((s) => s.setDraft);
  const [phase, setPhase] = useState<Phase>({ kind: 'choose' });
  const [image, setImage] = useState<PreparedImage | null>(null);
  const runId = useRef(0);

  const finish = async (picked: PreparedImage, text: string | null) => {
    setPhase({ kind: 'saving' });
    let receiptRef: string | null = null;
    try {
      receiptRef = await saveReceiptImage(picked);
    } catch {
      receiptRef = null;
    }
    const parsed = text ? parseReceipt(text) : null;
    setDraft({
      kind: 'expense',
      receiptRef,
      receiptText: text,
      ...(parsed?.totalCents ? { amount: centsToInput(parsed.totalCents) } : {}),
      ...(parsed?.date ? { date: parsed.date } : {}),
      ...(parsed?.merchant ? { merchant: parsed.merchant } : {}),
    });
    onDone();
  };

  const readImage = async (picked: PreparedImage) => {
    const id = ++runId.current;
    setPhase({ kind: 'reading', progress: { stage: 'loading', progress: 0 } });
    try {
      const text = await reader.read(picked.base64, (progress) => {
        if (runId.current === id) setPhase({ kind: 'reading', progress });
      });
      if (runId.current === id) await finish(picked, text);
    } catch (error) {
      if (runId.current === id) {
        setPhase({ kind: 'error', offline: error instanceof OcrError && error.kind === 'offline' });
      }
    }
  };

  const choose = async (source: ImageSource) => {
    setPhase({ kind: 'preparing' });
    try {
      const result = await pickReceiptImage(source);
      if (result.status === 'denied') {
        setPhase({
          kind: 'choose',
          message: 'Camera access is off. Allow it in your phone’s settings, or choose an image.',
        });
        return;
      }
      if (result.status === 'cancelled') {
        setPhase({ kind: 'choose' });
        return;
      }
      setImage(result.image);
      await readImage(result.image);
    } catch {
      setPhase({ kind: 'choose', message: 'Couldn’t open that image. Try another one.' });
    }
  };

  const manual = () => {
    runId.current += 1;
    if (image) {
      finish(image, null).catch(() => onManual());
    } else {
      onManual();
    }
  };

  const busy = phase.kind === 'preparing' || phase.kind === 'reading' || phase.kind === 'saving';

  return (
    <FormScreen title="Scan receipt" onClose={onClose}>
      {reader.host}

      {image ? (
        <View style={[styles.preview, { backgroundColor: colors.surfaceMuted }]}>
          <Image
            accessibilityLabel="Receipt photo"
            source={{ uri: image.uri }}
            resizeMode="contain"
            style={styles.previewImage}
          />
        </View>
      ) : (
        <Card style={styles.intro}>
          <IconCircle name="document-scanner" />
          <View style={styles.flex}>
            <AppText variant="h3">Read a receipt</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Take a clear photo of the whole receipt, flat and well lit, or choose one from your
              photos. Planner reads the total, date and shop for you to check.
            </AppText>
          </View>
        </Card>
      )}

      {phase.kind === 'reading' || phase.kind === 'preparing' || phase.kind === 'saving' ? (
        <View style={styles.status} accessibilityLiveRegion="polite">
          <AppText variant="bodySmall" color="textSecondary">
            {phase.kind === 'reading'
              ? statusText(phase.progress)
              : phase.kind === 'saving'
                ? 'Saving the receipt…'
                : 'Preparing the image…'}
          </AppText>
          <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: colors.primary,
                  width: `${phase.kind === 'reading' && phase.progress.stage === 'reading' ? Math.max(phase.progress.progress * 100, 4) : phase.kind === 'saving' ? 100 : 8}%`,
                },
              ]}
            />
          </View>
        </View>
      ) : null}

      {phase.kind === 'error' ? (
        <View style={[styles.error, { borderColor: colors.error }]} accessibilityRole="alert">
          <MaterialIcons
            name={phase.offline ? 'cloud-off' : 'error-outline'}
            size={iconSize.list}
            color={colors.error}
          />
          <AppText variant="bodySmall" style={styles.flex}>
            {phase.offline
              ? 'You’re offline. The receipt reader needs internet the first time to download its data. Connect and try again, or type the details in yourself.'
              : 'Couldn’t read this receipt. Try again, use a clearer photo, or type the details in yourself.'}
          </AppText>
        </View>
      ) : null}

      {phase.kind === 'choose' && phase.message ? (
        <AppText variant="caption" color="error">
          {phase.message}
        </AppText>
      ) : null}

      {phase.kind === 'error' && image ? (
        <PrimaryButton label="Try again" icon="refresh" onPress={() => readImage(image)} />
      ) : null}

      {!busy ? (
        <View style={styles.actions}>
          <PrimaryButton
            label={image ? 'Take another photo' : 'Take photo'}
            icon="photo-camera"
            onPress={() => choose('camera')}
            style={phase.kind === 'error' ? styles.secondary : undefined}
          />
          <TextButton label="Choose image" icon="photo-library" onPress={() => choose('library')} />
        </View>
      ) : null}

      <TextButton label="Type it in yourself" icon="edit" onPress={manual} style={styles.manual} />
      <AppText variant="caption" color="textSecondary">
        Reading happens on this device. It needs internet the first time to download the reader.
      </AppText>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  flex: {
    flex: 1,
    gap: spacing.xxs,
  },
  preview: {
    height: PREVIEW_HEIGHT,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  status: {
    gap: spacing.sm,
  },
  track: {
    height: BAR_HEIGHT,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  actions: {
    gap: spacing.xs,
  },
  secondary: {
    opacity: 0.9,
  },
  manual: {
    alignSelf: 'flex-start',
  },
});
