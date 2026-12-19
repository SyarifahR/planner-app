import { type RefObject, useEffect } from 'react';

const SLOP = 6;

export function useDragClickGuard(ref: RefObject<unknown>): void {
  useEffect(() => {
    const node = ref.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;
    let startX = 0;
    let startY = 0;
    const onDown = (event: PointerEvent) => {
      startX = event.clientX;
      startY = event.clientY;
    };
    const onClick = (event: MouseEvent) => {
      if (event.detail === 0) return;
      const moved =
        Math.abs(event.clientX - startX) > SLOP || Math.abs(event.clientY - startY) > SLOP;
      if (moved) {
        event.stopPropagation();
        event.preventDefault();
      }
    };
    node.addEventListener('pointerdown', onDown, true);
    node.addEventListener('click', onClick, true);
    return () => {
      node.removeEventListener('pointerdown', onDown, true);
      node.removeEventListener('click', onClick, true);
    };
  }, [ref]);
}
