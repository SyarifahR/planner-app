import { StyleSheet } from 'react-native';

import { COPYRIGHT } from '@/lib/brand';

import { AppText } from './AppText';

export function Copyright() {
  return (
    <AppText variant="caption" color="textSecondary" style={styles.text}>
      {COPYRIGHT}
    </AppText>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
  },
});
