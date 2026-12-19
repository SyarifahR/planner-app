import { dropTarget, insertAt, moveIndex, reorderByIds } from '../list';

const items = ['a', 'b', 'c', 'd'].map((id) => ({ id }));

describe('insertAt', () => {
  it('puts an item back where it was', () => {
    expect(insertAt(['a', 'c'], 'b', 1)).toEqual(['a', 'b', 'c']);
    expect(insertAt(['a'], 'z', 9)).toEqual(['a', 'z']);
    expect(insertAt(['a'], 'z', -2)).toEqual(['z', 'a']);
  });
});

describe('moveIndex', () => {
  it('moves an item', () => {
    expect(moveIndex(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveIndex(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });

  it('ignores a bad index', () => {
    const list = ['a'];
    expect(moveIndex(list, 3, 0)).toBe(list);
  });
});

describe('reorderByIds', () => {
  it('reorders the listed items and keeps the others in place', () => {
    expect(reorderByIds(items, ['c', 'a']).map((item) => item.id)).toEqual(['c', 'b', 'a', 'd']);
    expect(reorderByIds(items, ['d', 'c', 'b', 'a']).map((item) => item.id)).toEqual([
      'd',
      'c',
      'b',
      'a',
    ]);
  });

  it('ignores an order that does not match', () => {
    expect(reorderByIds(items, ['a', 'x'])).toBe(items);
  });
});

describe('dropTarget', () => {
  const heights = [44, 44, 60, 44];

  it('stays put for a small drag', () => {
    expect(dropTarget(heights, 1, 10)).toBe(1);
  });

  it('moves past rows whose middle it crosses', () => {
    expect(dropTarget(heights, 0, 50)).toBe(1);
    expect(dropTarget(heights, 0, 200)).toBe(3);
    expect(dropTarget(heights, 3, -60)).toBe(2);
    expect(dropTarget(heights, 3, -500)).toBe(0);
  });
});
