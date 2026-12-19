import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { AppText } from '@/components/AppText';
import { FormScreen } from '@/components/FormScreen';
import { emptyRecordInput, recordToInput } from '@/features/finance/moneyLogic';
import { deleteReceiptImage } from '@/features/finance/receipts/receiptStorage';
import { RecordForm } from '@/features/finance/RecordForm';
import type { MoneyKind, MoneyRecordInput } from '@/features/finance/types';
import { isDateKey, todayKey } from '@/lib/dates';
import { useMoneyDraftStore } from '@/store/moneyDraftStore';
import { useMoneyStore } from '@/store/moneyStore';

function listWords(words: string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

type Params = { id: string; date?: string; kind?: string; draft?: string };

export default function RecordScreen() {
  const { id, date, kind, draft } = useLocalSearchParams<Params>();
  const isNew = id === 'new';
  const record = useMoneyStore((s) =>
    isNew ? undefined : s.records.find((item) => item.id === id),
  );
  const addRecord = useMoneyStore((s) => s.addRecord);
  const updateRecord = useMoneyStore((s) => s.updateRecord);
  const deleteRecord = useMoneyStore((s) => s.deleteRecord);

  const [start] = useState<{ initial: MoneyRecordInput | null; notice?: string }>(() => {
    if (record) return { initial: recordToInput(record) };
    if (!isNew) return { initial: null };
    const recordKind: MoneyKind = kind === 'income' ? 'income' : 'expense';
    const base = emptyRecordInput(date && isDateKey(date) ? date : todayKey(), recordKind);
    const scanned = draft ? useMoneyDraftStore.getState().draft : null;
    if (!scanned) return { initial: base };
    if (!scanned.receiptText) {
      return {
        initial: { ...base, ...scanned },
        notice: scanned.receiptRef ? 'Receipt image attached. Type in the details.' : undefined,
      };
    }
    const found = [
      scanned.amount ? 'total' : null,
      scanned.date ? 'date' : null,
      scanned.merchant ? 'merchant' : null,
    ].filter(Boolean);
    return {
      initial: { ...base, ...scanned },
      notice:
        found.length > 0
          ? `Filled in the ${listWords(found as string[])} from your receipt. Check before saving.`
          : 'Couldn’t read the details from this receipt. Please type them in.',
    };
  });

  useEffect(() => {
    if (draft) useMoneyDraftStore.getState().setDraft(null);
  }, [draft]);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/money');
    }
  };

  if (!start.initial) {
    return (
      <FormScreen title="Record not found" onClose={close}>
        <AppText color="textSecondary">This record was deleted or no longer exists.</AppText>
      </FormScreen>
    );
  }

  return (
    <RecordForm
      mode={record ? 'edit' : 'create'}
      initial={start.initial}
      persistedRef={record?.receiptRef ?? null}
      notice={start.notice}
      onClose={close}
      onSubmit={(input) => {
        if (record) {
          updateRecord(record.id, input);
        } else {
          addRecord(input);
        }
        close();
      }}
      onDelete={
        record
          ? () => {
              if (record.receiptRef) deleteReceiptImage(record.receiptRef).catch(() => undefined);
              deleteRecord(record.id);
              close();
            }
          : undefined
      }
    />
  );
}
