import type { InventoryEntry } from '../types';

export const quantityFor = (entries: InventoryEntry[], itemId: string) =>
  entries
    .filter((entry) => entry.itemId === itemId)
    .reduce((sum, entry) => sum + entry.quantity, 0);

export const entriesToMap = (entries: InventoryEntry[]) =>
  entries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.itemId] = (acc[entry.itemId] ?? 0) + entry.quantity;
    return acc;
  }, {});

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));
