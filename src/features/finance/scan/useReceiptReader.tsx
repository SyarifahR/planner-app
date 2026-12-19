import { ComponentType, Ref, useCallback, useRef } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { createId } from '@/lib/id';

import { OcrError, OcrProgress, progressFromLog, ReceiptReader } from './ocr.types';
import { OCR_HTML } from './ocrHtml';

const READY_TIMEOUT_MS = 30_000;

type WebViewHandle = {
  injectJavaScript: (script: string) => void;
};

type ReaderWebViewProps = {
  ref?: Ref<WebViewHandle>;
  source: { html: string; baseUrl?: string };
  originWhitelist?: string[];
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  onMessage?: (event: WebViewMessageEvent) => void;
  onError?: () => void;
  onHttpError?: () => void;
  style?: StyleProp<ViewStyle>;
};

const ReaderWebView = WebView as unknown as ComponentType<ReaderWebViewProps>;

type Pending = {
  resolve: (text: string) => void;
  reject: (error: OcrError) => void;
  onProgress: (progress: OcrProgress) => void;
};

type Readiness = 'waiting' | 'ready' | 'unavailable';

export function useReceiptReader(): ReceiptReader {
  const webView = useRef<WebViewHandle>(null);
  const pending = useRef(new Map<string, Pending>());
  const readiness = useRef<Readiness>('waiting');
  const readyWaiters = useRef<((state: Readiness) => void)[]>([]);

  const setReadiness = useCallback((state: Readiness) => {
    readiness.current = state;
    readyWaiters.current.splice(0).forEach((resolve) => resolve(state));
  }, []);

  const waitUntilReady = useCallback(
    () =>
      new Promise<Readiness>((resolve) => {
        if (readiness.current !== 'waiting') {
          resolve(readiness.current);
          return;
        }
        const timer = setTimeout(() => resolve('unavailable'), READY_TIMEOUT_MS);
        readyWaiters.current.push((state) => {
          clearTimeout(timer);
          resolve(state);
        });
      }),
    [],
  );

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      let message: Record<string, unknown>;
      try {
        message = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      if (message.type === 'ready' || message.type === 'unavailable') {
        setReadiness(message.type);
        return;
      }
      if (message.type === 'progress') {
        const update = progressFromLog(message.status, message.progress);
        pending.current.forEach((job) => job.onProgress(update));
        return;
      }
      const id = typeof message.id === 'string' ? message.id : '';
      const job = pending.current.get(id);
      if (!job) return;
      pending.current.delete(id);
      if (message.type === 'result') {
        job.resolve(typeof message.text === 'string' ? message.text : '');
      } else {
        job.reject(
          new OcrError('Could not read the image', message.online === false ? 'offline' : 'failed'),
        );
      }
    },
    [setReadiness],
  );

  const read = useCallback(
    async (base64: string, onProgress: (progress: OcrProgress) => void) => {
      onProgress({ stage: 'loading', progress: 0 });
      const state = await waitUntilReady();
      if (state !== 'ready' || !webView.current) {
        throw new OcrError('The text reader could not load', 'offline');
      }
      const id = createId();
      return new Promise<string>((resolve, reject) => {
        pending.current.set(id, { resolve, reject, onProgress });
        webView.current?.injectJavaScript(
          `window.plannerRead(${JSON.stringify(id)}, ${JSON.stringify(base64)}); true;`,
        );
      });
    },
    [waitUntilReady],
  );

  const host = (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.hidden}
    >
      <ReaderWebView
        ref={webView}
        source={{ html: OCR_HTML, baseUrl: 'https://localhost/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        onMessage={onMessage}
        onError={() => setReadiness('unavailable')}
        onHttpError={() => setReadiness('unavailable')}
        style={styles.web}
      />
    </View>
  );

  return { host, read };
}

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  web: {
    flex: 1,
  },
});
