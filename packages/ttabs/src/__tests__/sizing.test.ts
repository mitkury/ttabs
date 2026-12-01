import { describe, expect, it } from 'vitest';
import { createTtabs } from 'ttabs-svelte';
import { calculateSizes, parseSizeValue, resizeAdjacent } from '../lib/ttabs/utils/size-utils';

const panes = (...sizes: string[]) => sizes.map((size, index) => ({ id: String(index), size: parseSizeValue(size) }));
const pixels = (width: number, elements: ReturnType<typeof panes>) => calculateSizes(width, elements).map(tile => tile.computedSize);

describe('divider sizing', () => {
  it('allocates fixed and flexible panes in layout order', () => {
    const mixed = panes('40%', '180px', '60%');
    expect(pixels(980, mixed)).toEqual([320, 180, 480]);
    expect(pixels(980, resizeAdjacent(980, mixed, 0, 60))).toEqual([380, 120, 480]);
    expect(pixels(980, resizeAdjacent(980, mixed, 0, 500))).toEqual([450, 50, 480]);
  });

  it('preserves unrelated panes with oversubscribed pixel sizes', () => {
    const crowded = panes('800px', '100%', '400px');
    expect(pixels(600, crowded)).toEqual([400, 0, 200]);
    expect(pixels(600, resizeAdjacent(600, crowded, 0, -100))).toEqual([300, 100, 200]);
  });

  it('opens a zero-weight pane without claiming its container’s unused space', () => {
    const next = resizeAdjacent(430, panes('0%', '0%', '200px'), 1, 5);
    expect(pixels(430, next)).toEqual([0, 5, 195]);
  });

  it('keeps zero weights finite when a default pane is added', () => {
    expect(pixels(200, panes('0%', '0%'))).toEqual([0, 0]);
    const ttabs = createTtabs();
    const row = ttabs.addRow(ttabs.rootGridId, '0%');
    ttabs.addRow(ttabs.rootGridId);
    const col = ttabs.addColumn(row, '0%');
    ttabs.addColumn(row);
    expect(ttabs.getRow(row).height.value).toBe(0);
    expect(ttabs.getColumn(col).width.value).toBe(0);
  });

  it('preserves percentage weights when explicitly measuring a hidden row', () => {
    const ttabs = createTtabs();
    const row = ttabs.addRow(ttabs.rootGridId);
    const column = ttabs.addColumn(row, '40%');
    const element = document.createElement('div');
    element.dataset.tileId = row;
    document.body.append(element);
    try {
      ttabs.recalculateLayout(row);
      expect(ttabs.getColumn(column).width.value).toBe(40);
      expect(ttabs.getColumn(column).computedSize).toBe(0);
    } finally {
      element.remove();
    }
  });

  it('notifies persistence once with the complete divider movement', () => {
    const ttabs = createTtabs();
    const row = ttabs.addRow(ttabs.rootGridId);
    const ids = [ttabs.addColumn(row, '50%'), ttabs.addColumn(row, '50%')];
    const elements = ids.map(id => ({ id, size: ttabs.getColumn(id).width }));
    const seen: number[][] = [];
    const unsubscribe = ttabs.subscribe(() => seen.push(ids.map(id => ttabs.getColumn(id).width.value)));
    ttabs.resizeTiles(resizeAdjacent(500, elements, 0, 100));
    unsubscribe();
    expect(seen).toEqual([[50, 50], [70, 30]]);
  });
});
