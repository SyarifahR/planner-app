import { router } from 'expo-router';

import { ReceiptScanner } from '@/features/finance/scan/ReceiptScanner';

export default function ScanScreen() {
  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/money');
    }
  };

  return (
    <ReceiptScanner
      onClose={close}
      onDone={() =>
        router.replace({
          pathname: '/record/[id]',
          params: { id: 'new', kind: 'expense', draft: 'scan' },
        })
      }
      onManual={() =>
        router.replace({ pathname: '/record/[id]', params: { id: 'new', kind: 'expense' } })
      }
    />
  );
}
