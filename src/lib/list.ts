export function insertAt<T>(list: T[], item: T, index: number): T[] {
  const at = Math.max(0, Math.min(index, list.length));
  return [...list.slice(0, at), item, ...list.slice(at)];
}

export function moveIndex<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}

export function reorderByIds<T extends { id: string }>(list: T[], orderedIds: string[]): T[] {
  const wanted = new Set(orderedIds);
  const byId = new Map(list.map((item) => [item.id, item]));
  const queue = orderedIds.filter((id) => byId.has(id)).map((id) => byId.get(id) as T);
  if (queue.length !== orderedIds.length || queue.length !== wanted.size) return list;
  let next = 0;
  return list.map((item) => (wanted.has(item.id) ? queue[next++] : item));
}

export function dropTarget(heights: number[], from: number, offset: number): number {
  'worklet';
  let top = 0;
  for (let i = 0; i < from; i++) top += heights[i];
  const center = top + heights[from] / 2 + offset;
  let target = 0;
  let y = 0;
  for (let i = 0; i < heights.length; i++) {
    if (i !== from && y + heights[i] / 2 < center) target++;
    y += heights[i];
  }
  return target;
}
