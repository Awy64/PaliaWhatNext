import type { ScanDraft, SlotDetection } from '../../shared/types';

const slot = (
  slotIndex: number,
  itemId: string | null,
  quantity: number,
  quality: 'normal' | 'star',
  confidence: number
): SlotDetection => ({
  slotIndex,
  itemId,
  quantity,
  quality,
  confidence,
  corrected: false,
  bbox: { x: 0, y: 0, width: 88, height: 88 },
  candidates: itemId
    ? [
        { itemId, confidence },
        { itemId: 'fiber', confidence: Math.max(confidence - 0.2, 0.1) }
      ]
    : []
});

export const scanFixtureCatalog: Record<string, ScanDraft> = {
  'fixture:inventory-basic': {
    id: 'draft-inventory-basic',
    containerKind: 'inventory',
    sourceKind: 'import',
    layoutProfileId: 'inventory-standard',
    createdAt: new Date().toISOString(),
    pages: [
      {
        pageIndex: 0,
        assetId: 'fixture-asset-inventory-basic',
        path: 'fixture:inventory-basic',
        detections: [
          slot(0, 'fiber', 24, 'normal', 0.96),
          slot(1, 'fiber_cloth', 1, 'normal', 0.91),
          slot(2, 'apple', 4, 'star', 0.88),
          slot(3, 'sapwood', 20, 'normal', 0.95),
          slot(4, 'sweet_leaf', 1, 'normal', 0.61),
          slot(5, null, 0, 'normal', 0.2)
        ]
      }
    ]
  },
  'fixture:storage-page-1': {
    id: 'draft-storage-page-1',
    containerKind: 'storage',
    sourceKind: 'import',
    layoutProfileId: 'storage-standard',
    createdAt: new Date().toISOString(),
    pages: [
      {
        pageIndex: 0,
        assetId: 'fixture-storage-page-1',
        path: 'fixture:storage-page-1',
        detections: [
          slot(0, 'copper_ore', 8, 'normal', 0.92),
          slot(1, 'mushroom', 6, 'normal', 0.87),
          slot(2, 'ancient_book', 1, 'star', 0.74)
        ]
      }
    ]
  },
  'fixture:storage-page-2': {
    id: 'draft-storage-page-2',
    containerKind: 'storage',
    sourceKind: 'import',
    layoutProfileId: 'storage-standard',
    createdAt: new Date().toISOString(),
    pages: [
      {
        pageIndex: 1,
        assetId: 'fixture-storage-page-2',
        path: 'fixture:storage-page-2',
        detections: [
          slot(0, 'brightshroom', 2, 'normal', 0.81),
          slot(1, 'copper_ore', 5, 'normal', 0.67),
          slot(2, 'apple_jam', 1, 'normal', 0.57)
        ]
      }
    ]
  }
};
