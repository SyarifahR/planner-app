import { act, fireEvent, screen } from '@testing-library/react-native';
import { format } from 'date-fns';

import { fromDateKey, todayKey } from '@/lib/dates';
import { useMoneyDraftStore } from '@/store/moneyDraftStore';
import { useMoneyStore } from '@/store/moneyStore';
import { renderWithTheme } from '@/test/renderWithTheme';

import MoneyScreen from '@/../app/(tabs)/money';

import { emptyRecordInput } from '../moneyLogic';
import { RecordForm } from '../RecordForm';
import { shiftPeriod } from '../totalsLogic';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

describe('Money screen', () => {
  const today = todayKey();
  const monthStart = `${today.slice(0, 7)}-01`;
  const lastMonth = shiftPeriod(today, 'month', -1);

  beforeEach(() => {
    mockPush.mockClear();
    useMoneyStore.getState().clearRecords();
  });

  const add = (overrides: Partial<ReturnType<typeof emptyRecordInput>>) =>
    useMoneyStore.getState().addRecord({ ...emptyRecordInput(today), ...overrides });

  it('shows an empty state with no records', async () => {
    await renderWithTheme(<MoneyScreen />);
    expect(screen.getByText('Track your money')).toBeTruthy();
  });

  it('shows month totals, the breakdown and records by day', async () => {
    add({ amount: '12.50', merchant: 'Tealive' });
    add({ amount: '3000', kind: 'income', category: 'salary', payment: 'transfer' });
    if (monthStart !== today) add({ amount: '250', category: 'bills', date: monthStart });
    add({ amount: '99', category: 'shopping', date: lastMonth });

    await renderWithTheme(<MoneyScreen />);
    const spent = monthStart !== today ? 'RM 262.50' : 'RM 12.50';
    expect(
      screen.getByLabelText(
        `Spent ${spent}, earned RM 3,000.00, net +RM ${monthStart !== today ? '2,737.50' : '2,987.50'}`,
      ),
    ).toBeTruthy();
    expect(screen.getByText('Spending by category')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /^Expense: Tealive, RM 12.50, Food & drinks · Cash/ }),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Expense: Shopping/ })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: /^Expense: Tealive/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/record/[id]',
      params: { id: expect.any(String) },
    });
  });

  it('switches period and moves between months', async () => {
    add({ amount: '12.50', merchant: 'Tealive' });
    add({ amount: '99', category: 'shopping', date: lastMonth });

    await renderWithTheme(<MoneyScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Day' }));
    expect(screen.getByLabelText('Spent RM 12.50, earned RM 0.00, net -RM 12.50')).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: 'Month' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByText(format(fromDateKey(lastMonth), 'MMMM yyyy'))).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Expense: Shopping, RM 99.00/ })).toBeTruthy();
  });

  it('opens a calendar popup and shows the picked day', async () => {
    add({ amount: '12.50', merchant: 'Tealive' });
    add({ amount: '99', category: 'shopping', date: lastMonth });

    await renderWithTheme(<MoneyScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Pick a date' }));
    expect(screen.getByText('Show money for a day')).toBeTruthy();

    const previous = screen.getAllByRole('button', { name: 'Previous month' });
    await fireEvent.press(previous[previous.length - 1]);
    const dayLabel = format(fromDateKey(lastMonth), 'EEEE, d MMMM yyyy');
    await fireEvent.press(screen.getByRole('button', { name: `${dayLabel}, 1 money record` }));

    expect(screen.queryByText('Show money for a day')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Day' }).props.accessibilityState).toMatchObject({
      checked: true,
    });
    expect(screen.getByRole('button', { name: /^Expense: Shopping, RM 99.00/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Expense: Tealive/ })).toBeNull();
  });
});

describe('Record form', () => {
  const today = todayKey();

  const renderForm = (onSubmit = jest.fn()) =>
    renderWithTheme(
      <RecordForm
        mode="create"
        initial={emptyRecordInput(today)}
        persistedRef={null}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />,
    );

  it('validates the amount and saves an expense', async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole('button', { name: 'Add expense' }));
    expect(screen.getByText('Enter an amount.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Amount in ringgit'), '12.5');
    await fireEvent.changeText(screen.getByPlaceholderText('Shop or place'), 'Tealive');
    await fireEvent.press(screen.getByRole('radio', { name: 'Groceries' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add expense' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'expense',
        amount: '12.5',
        category: 'groceries',
        merchant: 'Tealive',
      }),
    );
  });

  it('switches to income with income categories', async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);
    await fireEvent.press(screen.getByRole('radio', { name: 'Income' }));
    expect(screen.getByRole('radio', { name: 'Salary' })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'Groceries' })).toBeNull();

    await fireEvent.changeText(screen.getByLabelText('Amount in ringgit'), '3000');
    await fireEvent.press(screen.getByRole('button', { name: 'Add income' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'income', category: 'salary', amount: '3000' }),
    );
  });

  it('fills in an amount from the calculator', async () => {
    await renderForm();
    await act(async () => {
      useMoneyDraftStore.getState().setPendingAmount('42.00');
    });
    expect(screen.getByLabelText('Amount in ringgit').props.value).toBe('42.00');
    expect(useMoneyDraftStore.getState().pendingAmount).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Open calculator' }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/calculator', params: { from: 'form' } });
  });
});
