import { router, useLocalSearchParams } from 'expo-router';

import { Calculator } from '@/features/finance/Calculator';
import { useMoneyDraftStore } from '@/store/moneyDraftStore';

export default function CalculatorScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const setPendingAmount = useMoneyDraftStore((s) => s.setPendingAmount);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/money');
    }
  };

  return (
    <Calculator
      onClose={close}
      onUseAmount={(amount) => {
        setPendingAmount(amount);
        if (from === 'form' && router.canGoBack()) {
          router.back();
        } else {
          router.replace({ pathname: '/record/[id]', params: { id: 'new', kind: 'expense' } });
        }
      }}
    />
  );
}
