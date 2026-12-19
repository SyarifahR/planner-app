import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { normalizeRecordInput } from '@/features/finance/moneyLogic';
import type { MoneyRecord, MoneyRecordInput } from '@/features/finance/types';
import { createId } from '@/lib/id';
import { insertAt } from '@/lib/list';

type MoneyState = {
  records: MoneyRecord[];
  addRecord: (input: MoneyRecordInput) => MoneyRecord;
  updateRecord: (id: string, input: MoneyRecordInput) => void;
  deleteRecord: (id: string) => void;
  restoreRecord: (item: MoneyRecord, index: number) => void;
  clearRecords: () => void;
};

export const useMoneyStore = create<MoneyState>()(
  persist(
    (set) => ({
      records: [],
      addRecord: (input) => {
        const now = Date.now();
        const record: MoneyRecord = {
          ...normalizeRecordInput(input),
          id: createId(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ records: [...state.records, record] }));
        return record;
      },
      updateRecord: (id, input) =>
        set((state) => ({
          records: state.records.map((record) =>
            record.id === id
              ? { ...record, ...normalizeRecordInput(input), updatedAt: Date.now() }
              : record,
          ),
        })),
      deleteRecord: (id) =>
        set((state) => ({ records: state.records.filter((record) => record.id !== id) })),
      restoreRecord: (item, index) =>
        set((state) =>
          state.records.some((existing) => existing.id === item.id)
            ? state
            : { records: insertAt(state.records, item, index) },
        ),
      clearRecords: () => set({ records: [] }),
    }),
    {
      name: 'planner-money',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ records }) => ({ records }),
    },
  ),
);
