import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { TextField } from '@/components/TextField';
import { initialOf, isValidName, NAME_MAX_LENGTH } from '@/features/profile/profileLogic';
import { confirmAction } from '@/lib/confirm';
import { useProfileStore } from '@/store/profileStore';
import { radius, sizes, spacing, useTheme } from '@/theme';

export function ProfileSettingsCard() {
  const { colors } = useTheme();
  const name = useProfileStore((s) => s.name) ?? '';
  const signIn = useProfileStore((s) => s.signIn);
  const signOut = useProfileStore((s) => s.signOut);
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;
  const error =
    editing && draft.length > 0 && !isValidName(draft) ? 'Use letters or numbers.' : undefined;

  const save = () => {
    if (draft !== null && signIn(draft)) setDraft(null);
  };

  const leave = async () => {
    const confirmed = await confirmAction({
      title: 'Sign out?',
      message:
        'You will see the name screen again. Your tasks, habits and money records stay on this device.',
      confirmLabel: 'Sign out',
    });
    if (confirmed) signOut();
  };

  return (
    <Card style={styles.card}>
      <AppText variant="h3">Profile</AppText>
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          <AppText variant="h2" color="primary">
            {initialOf(name)}
          </AppText>
        </View>
        {editing ? (
          <View style={styles.text}>
            <TextField
              accessibilityLabel="Your name"
              value={draft}
              onChangeText={setDraft}
              maxLength={NAME_MAX_LENGTH}
              autoCapitalize="words"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={save}
              error={error}
            />
          </View>
        ) : (
          <View style={styles.text}>
            <AppText variant="body" numberOfLines={1}>
              {name}
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Used for your greeting on Today
            </AppText>
          </View>
        )}
      </View>
      <View style={styles.actions}>
        {editing ? (
          <>
            <TextButton label="Cancel" tone="textSecondary" onPress={() => setDraft(null)} />
            <PrimaryButton label="Save name" onPress={save} />
          </>
        ) : (
          <>
            <TextButton label="Edit name" icon="edit" onPress={() => setDraft(name)} />
            <TextButton label="Sign out" icon="logout" tone="textSecondary" onPress={leave} />
          </>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
  },
});
