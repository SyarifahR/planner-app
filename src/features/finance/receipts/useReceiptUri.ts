import { useEffect, useState } from 'react';

import { receiptImageUri } from './receiptStorage';

type Loaded = { ref: string; uri: string | null };

export function useReceiptUri(ref: string | null): string | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!ref) return;
    let cancelled = false;
    receiptImageUri(ref)
      .then((uri) => {
        if (!cancelled) setLoaded({ ref, uri });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [ref]);

  return ref && loaded?.ref === ref ? loaded.uri : null;
}
