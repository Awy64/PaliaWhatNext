import { describe, expect, it } from 'vitest';

import { mergeDraftPages, saveReviewedSnapshot, scanImage } from '../../shared/tauri/native';

describe('scanner pipeline', () => {
  it('loads shipped fixtures with confidence and quality metadata', async () => {
    const draft = await scanImage({
      imageRef: 'fixture:inventory-basic',
      containerKind: 'inventory',
      layoutProfileId: 'inventory-standard'
    });

    expect(draft.pages).toHaveLength(1);
    expect(draft.pages[0].detections[0].itemId).toBe('fiber');
    expect(draft.pages[0].detections.some((detection) => detection.quality === 'star')).toBe(true);
    expect(draft.pages[0].detections.some((detection) => detection.confidence < 0.75)).toBe(true);
  });

  it('merges multi-page storage scans by item and quality', async () => {
    const pageOne = await scanImage({
      imageRef: 'fixture:storage-page-1',
      containerKind: 'storage',
      layoutProfileId: 'storage-standard'
    });
    const pageTwo = await scanImage({
      imageRef: 'fixture:storage-page-2',
      containerKind: 'storage',
      layoutProfileId: 'storage-standard'
    });

    const snapshot = await saveReviewedSnapshot({
      draftId: 'storage-review',
      profileId: 'profile-main',
      corrections: mergeDraftPages([pageOne, pageTwo])
    });

    expect(snapshot.containerKind).toBe('storage');
    expect(snapshot.items.find((item) => item.itemId === 'copper_ore')?.quantity).toBe(13);
    expect(snapshot.items.find((item) => item.itemId === 'brightshroom')?.quantity).toBe(2);
  });

  it('falls back to an empty guided draft for unsupported imports', async () => {
    const draft = await scanImage({
      imageRef: 'import:custom-image.png',
      containerKind: 'inventory',
      layoutProfileId: 'inventory-standard'
    });

    expect(draft.pages[0].detections.length).toBeGreaterThan(10);
    expect(draft.pages[0].detections.every((detection) => detection.confidence <= 0.2)).toBe(true);
  });
});
