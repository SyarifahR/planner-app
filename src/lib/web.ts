import { Platform, TextStyle } from 'react-native';

export const noFocusOutline: TextStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};
