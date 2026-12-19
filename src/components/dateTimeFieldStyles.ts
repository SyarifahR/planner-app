import { StyleSheet } from 'react-native';

import { radius, sizes, spacing } from '@/theme';

export const fieldStyles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: spacing.xs,
  },
  field: {
    minHeight: sizes.control,
    borderRadius: radius.control,
    borderWidth: 1.5,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  press: {
    flex: 1,
    minHeight: sizes.control - 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  value: {
    flex: 1,
  },
});
