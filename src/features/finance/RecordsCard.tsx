import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { layout, sizes, spacing } from '@/theme';

import { RecordRow } from './RecordRow';
import type { MoneyRecord } from './types';

type RecordsCardProps = {
  records: MoneyRecord[];
  onOpen: (id: string) => void;
};

export function RecordsCard({ records, onOpen }: RecordsCardProps) {
  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        {records.map((record, index) => (
          <Fragment key={record.id}>
            {index > 0 ? <Divider inset={sizes.iconCircle + spacing.lg} /> : null}
            <RecordRow record={record} onPress={onOpen} />
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: layout.cardGap,
  },
  card: {
    paddingVertical: spacing.xs,
  },
});
