import { StyleSheet, View } from 'react-native';

import { sizes, spacing } from '@/theme';

import { AppText } from './AppText';
import { Card } from './Card';
import { IconCircle, IconName } from './IconCircle';

type EmptyStateProps = {
  icon: IconName;
  title: string;
  message: string;
};

export function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <Card style={styles.card}>
      <IconCircle name={icon} size={sizes.emptyCircle} />
      <View style={styles.text}>
        <AppText variant="h3">{title}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {message}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
