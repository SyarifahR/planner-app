import { create } from 'zustand';

import type { MoneyRecordInput } from '@/features/finance/types';

export type MoneyDraft = Partial<MoneyRecordInput>;

type MoneyDraftState = {
  draft: MoneyDraft | null;
  pendingAmount: string | null;
  setDraft: (draft: MoneyDraft | null) => void;
  setPendingAmount: (amount: string | null) => void;
};

export const useMoneyDraftStore = create<MoneyDraftState>()((set) => ({
  draft: null,
  pendingAmount: null,
  setDraft: (draft) => set({ draft }),
  setPendingAmount: (pendingAmount) => set({ pendingAmount }),
}));
