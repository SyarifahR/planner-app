import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { TextField } from '@/components/TextField';
import { useTodosStore } from '@/store/todosStore';
import { cardSurface, layout, radius, spacing, useTheme } from '@/theme';

import { TODO_MAX_LENGTH } from './types';

type QuickAddTodoProps = {
  visible: boolean;
  onClose: () => void;
};

export function QuickAddTodo({ visible, onClose }: QuickAddTodoProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const addTodo = useTodosStore((s) => s.addTodo);
  const [draft, setDraft] = useState('');
  const [added, setAdded] = useState<string | null>(null);

  const close = () => {
    setDraft('');
    setAdded(null);
    onClose();
  };

  const submit = () => {
    const todo = addTodo(draft);
    if (todo) {
      setAdded(todo.title);
      setDraft('');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
          onPress={close}
        />
        <View
          style={[
            styles.sheet,
            cardSurface(colors, isDark),
            { marginBottom: insets.bottom + layout.screenPadding },
          ]}
        >
          <AppText variant="h3" accessibilityRole="header">
            New to-do
          </AppText>
          <TextField
            placeholder="Pick up the parcel"
            value={draft}
            onChangeText={(text) => {
              setDraft(text);
              setAdded(null);
            }}
            onSubmitEditing={submit}
            submitBehavior="submit"
            returnKeyType="done"
            maxLength={TODO_MAX_LENGTH}
            accessibilityLabel="New to-do"
            autoFocus
          />
          {added ? (
            <AppText variant="caption" color="success" accessibilityLiveRegion="polite">
              Added “{added}”. Add another or close.
            </AppText>
          ) : null}
          <View style={styles.actions}>
            <TextButton label="Close" tone="textSecondary" onPress={close} />
            <PrimaryButton label="Add" icon="add" onPress={submit} style={styles.add} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  sheet: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    borderRadius: radius.card,
    padding: layout.cardPadding,
    gap: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  add: {
    flex: 1,
  },
});
