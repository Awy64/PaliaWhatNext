import { describe, expect, it } from 'vitest';

import { defaultInventorySnapshot, defaultStorageSnapshot } from '../db/sampleData';
import { recommendGifts } from './gifts';

describe('recommendGifts', () => {
  it('returns inventory-backed or storage-backed gifting options', () => {
    const results = recommendGifts(
      defaultInventorySnapshot.items,
      defaultStorageSnapshot.items,
      ['jina', 'kenli']
    );

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result.quantityOwned > 0)).toBe(true);
    expect(results.some((result) => result.villagerName === 'Jina')).toBe(true);
  });
});
