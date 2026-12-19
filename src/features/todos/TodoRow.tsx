import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Checkbox } from '@/components/Checkbox';
import { hitSlopFor, iconSize, sizes, spacing, useTheme } from '@/theme';

import type { Todo } from './types';

type TodoRowProps = {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
};

export function TodoRow({ todo, onToggle, onDelete }: TodoRowProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Checkbox
        checked={todo.done}
        onToggle={onToggle}
        accessibilityLabel={`Mark ${todo.title} as ${todo.done ? 'not done' : 'done'}`}
      />
      <AppText
        style={[styles.title, todo.done && styles.done]}
        color={todo.done ? 'textSecondary' : 'textPrimary'}
        onPress={onToggle}
      >
        {todo.title}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${todo.title}`}
        onPress={onDelete}
        hitSlop={hitSlopFor(iconSize.inline)}
      >
        <MaterialIcons name="close" size={iconSize.inline} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xs,
  },
  title: {
    flex: 1,
  },
  done: {
    textDecorationLine: 'line-through',
  },
});
