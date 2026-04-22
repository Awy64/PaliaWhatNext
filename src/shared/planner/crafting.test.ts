import { describe, expect, it } from 'vitest';

import { defaultInventorySnapshot, defaultStorageSnapshot } from '../db/sampleData';
import { findCraftingPrep } from './crafting';

describe('findCraftingPrep', () => {
  it('finds ready and near-miss recipes from owned resources', () => {
    const results = findCraftingPrep(
      defaultInventorySnapshot.items,
      defaultStorageSnapshot.items
    );

    expect(results.some((entry) => entry.status === 'ready')).toBe(true);
    expect(results.some((entry) => entry.outputItemId === 'apple_jam')).toBe(true);
  });
});
