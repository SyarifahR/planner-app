import { create } from 'zustand';

export const UNDO_DURATION = 5000;

export type UndoToast = {
  id: number;
  message: string;
  undo: () => void;
  onExpire?: () => void;
};

type UndoState = {
  toast: UndoToast | null;
  show: (message: string, undo: () => void, onExpire?: () => void) => void;
  undoNow: () => void;
  dismiss: () => void;
};

let timer: ReturnType<typeof setTimeout> | null = null;
let nextId = 1;

function stopTimer() {
  if (timer) clearTimeout(timer);
  timer = null;
}

export const useUndoStore = create<UndoState>()((set, get) => ({
  toast: null,
  show: (message, undo, onExpire) => {
    get().dismiss();
    const toast = { id: nextId++, message, undo, onExpire };
    set({ toast });
    timer = setTimeout(() => {
      if (get().toast?.id === toast.id) get().dismiss();
    }, UNDO_DURATION);
  },
  undoNow: () => {
    const { toast } = get();
    stopTimer();
    set({ toast: null });
    toast?.undo();
  },
  dismiss: () => {
    const { toast } = get();
    stopTimer();
    if (!toast) return;
    set({ toast: null });
    toast.onExpire?.();
  },
}));
