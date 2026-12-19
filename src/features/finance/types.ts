import type { IconName } from '@/components/IconCircle';
import type { DateKey } from '@/lib/dates';

export type MoneyKind = 'expense' | 'income';

export type ExpenseCategory =
  | 'food'
  | 'groceries'
  | 'transport'
  | 'bills'
  | 'shopping'
  | 'health'
  | 'entertainment'
  | 'education'
  | 'family'
  | 'other';

export type IncomeCategory = 'salary' | 'freelance' | 'gift' | 'refund' | 'otherIncome';

export type MoneyCategory = ExpenseCategory | IncomeCategory;

export type PaymentMethod = 'cash' | 'card' | 'ewallet' | 'transfer' | 'other';

export type MoneyRecord = {
  id: string;
  kind: MoneyKind;
  amountCents: number;
  category: MoneyCategory;
  date: DateKey;
  merchant: string;
  payment: PaymentMethod;
  note: string;
  receiptRef: string | null;
  receiptText: string | null;
  createdAt: number;
  updatedAt: number;
};

export type MoneyRecordInput = {
  kind: MoneyKind;
  amount: string;
  category: MoneyCategory;
  date: DateKey;
  merchant: string;
  payment: PaymentMethod;
  note: string;
  receiptRef: string | null;
  receiptText: string | null;
};

type CategoryInfo = { label: string; icon: IconName };

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, CategoryInfo> = {
  food: { label: 'Food & drinks', icon: 'restaurant' },
  groceries: { label: 'Groceries', icon: 'local-grocery-store' },
  transport: { label: 'Transport', icon: 'directions-car' },
  bills: { label: 'Bills', icon: 'receipt-long' },
  shopping: { label: 'Shopping', icon: 'shopping-bag' },
  health: { label: 'Health', icon: 'local-hospital' },
  entertainment: { label: 'Fun', icon: 'movie' },
  education: { label: 'Education', icon: 'school' },
  family: { label: 'Family', icon: 'family-restroom' },
  other: { label: 'Other', icon: 'more-horiz' },
};

export const INCOME_CATEGORIES: Record<IncomeCategory, CategoryInfo> = {
  salary: { label: 'Salary', icon: 'work' },
  freelance: { label: 'Freelance', icon: 'laptop' },
  gift: { label: 'Gift', icon: 'card-giftcard' },
  refund: { label: 'Refund', icon: 'replay' },
  otherIncome: { label: 'Other', icon: 'more-horiz' },
};

export const EXPENSE_CATEGORY_IDS = Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[];
export const INCOME_CATEGORY_IDS = Object.keys(INCOME_CATEGORIES) as IncomeCategory[];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  card: 'Card',
  ewallet: 'E-wallet',
  transfer: 'Transfer',
  other: 'Other',
};

export const PAYMENT_IDS = Object.keys(PAYMENT_LABELS) as PaymentMethod[];

export function categoryInfo(category: MoneyCategory): CategoryInfo {
  return (
    (EXPENSE_CATEGORIES as Record<string, CategoryInfo>)[category] ??
    (INCOME_CATEGORIES as Record<string, CategoryInfo>)[category] ??
    EXPENSE_CATEGORIES.other
  );
}

export function isIncomeCategory(category: MoneyCategory): category is IncomeCategory {
  return category in INCOME_CATEGORIES;
}
