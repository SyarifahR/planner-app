import { useCallback, useMemo } from 'react';
import type { Worker } from 'tesseract.js';

import { isOffline, OcrError, OcrProgress, progressFromLog, ReceiptReader } from './ocr.types';

let workerPromise: Promise<Worker> | null = null;
let listener: ((progress: OcrProgress) => void) | null = null;

function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = import('tesseract.js').then(({ createWorker }) =>
      createWorker('eng', 1, {
        logger: (message) => listener?.(progressFromLog(message.status, message.progress)),
      }),
    );
    workerPromise.catch(() => {
      workerPromise = null;
    });
  }
  return workerPromise;
}

export function useReceiptReader(): ReceiptReader {
  const read = useCallback(async (base64: string, onProgress: (progress: OcrProgress) => void) => {
    listener = onProgress;
    onProgress({ stage: 'loading', progress: 0 });
    let worker: Worker;
    try {
      worker = await getWorker();
    } catch {
      throw new OcrError('Could not load the text reader', isOffline() ? 'offline' : 'failed');
    }
    try {
      const result = await worker.recognize(`data:image/jpeg;base64,${base64}`);
      return result.data.text ?? '';
    } catch {
      throw new OcrError('Could not read the image', 'failed');
    } finally {
      listener = null;
    }
  }, []);

  return useMemo(() => ({ host: null, read }), [read]);
}
