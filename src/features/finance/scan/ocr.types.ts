import type { ReactNode } from 'react';

export type OcrStage = 'loading' | 'reading';

export type OcrProgress = {
  stage: OcrStage;
  progress: number;
};

export class OcrError extends Error {
  constructor(
    message: string,
    readonly kind: 'offline' | 'failed',
  ) {
    super(message);
  }
}

export type ReceiptReader = {
  host: ReactNode;
  read: (base64: string, onProgress: (progress: OcrProgress) => void) => Promise<string>;
};

export function progressFromLog(status: unknown, progress: unknown): OcrProgress {
  const value = typeof progress === 'number' && Number.isFinite(progress) ? progress : 0;
  const reading = typeof status === 'string' && status.toLowerCase().includes('recogniz');
  return { stage: reading ? 'reading' : 'loading', progress: Math.min(Math.max(value, 0), 1) };
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}
