import { invoke } from '@tauri-apps/api/core';

import { layoutProfiles } from '../game-data';
import type {
  CaptureSource,
  CapturedAsset,
  SaveReviewedSnapshotRequest,
  ScanDraft,
  ScanImageRequest,
  SlotDetection,
  SnapshotSummary
} from '../types';
import { scanFixtureCatalog } from '../../features/scanner/fixtureDrafts';

const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

const buildEmptyDraft = (request: ScanImageRequest): ScanDraft => {
  const profile = layoutProfiles.find((entry) => entry.id === request.layoutProfileId);

  return {
    id: globalThis.crypto?.randomUUID?.() ?? `draft-${Date.now()}`,
    containerKind: request.containerKind,
    sourceKind: 'manual',
    layoutProfileId: request.layoutProfileId,
    createdAt: new Date().toISOString(),
    pages: [
      {
        pageIndex: request.pageIndex ?? 0,
        assetId: request.imageRef,
        path: request.imageRef,
        detections: (profile?.slots ?? []).map((slot) => ({
          slotIndex: slot.index,
          itemId: null,
          quantity: 0,
          quality: 'normal',
          confidence: 0.15,
          corrected: false,
          bbox: { x: slot.x, y: slot.y, width: slot.width, height: slot.height },
          candidates: []
        }))
      }
    ]
  };
};

export const listCaptureSources = async (): Promise<CaptureSource[]> => {
  if (isTauri()) {
    return invoke('list_capture_sources');
  }

  return [
    { id: 'fixture-monitor', label: 'Sample monitor fixture', kind: 'monitor', supported: true }
  ];
};

export const captureSource = async (sourceId: string): Promise<CapturedAsset> => {
  if (isTauri()) {
    return invoke('capture_source', { sourceId });
  }

  return {
    assetId: `fixture-${sourceId}`,
    path: 'fixture:inventory-basic',
    width: 680,
    height: 620,
    sourceKind: 'capture'
  };
};

export const scanImage = async (request: ScanImageRequest): Promise<ScanDraft> => {
  if (isTauri()) {
    return invoke('scan_image', { request });
  }

  return scanFixtureCatalog[request.imageRef] ?? buildEmptyDraft(request);
};

export const saveReviewedSnapshot = async (
  request: SaveReviewedSnapshotRequest
): Promise<SnapshotSummary> => {
  if (isTauri()) {
    return invoke('save_reviewed_snapshot', { request });
  }

  const merged = request.corrections.reduce<Record<string, number>>((acc, correction) => {
    if (!correction.itemId) return acc;
    const key = `${correction.itemId}:${correction.quality}`;
    acc[key] = (acc[key] ?? 0) + correction.quantity;
    return acc;
  }, {});

  return {
    id: globalThis.crypto?.randomUUID?.() ?? `snapshot-${Date.now()}`,
    profileId: request.profileId,
    containerKind: request.draftId.includes('storage') ? 'storage' : 'inventory',
    sourceKind: 'import',
    layoutProfileId: request.draftId.includes('storage') ? 'storage-standard' : 'inventory-standard',
    capturedAt: new Date().toISOString(),
    acceptedAt: new Date().toISOString(),
    pageCount: 1,
    items: Object.entries(merged).map(([key, quantity]) => {
      const [itemId, quality] = key.split(':');
      return { itemId, quantity, quality: quality as 'normal' | 'star' };
    })
  };
};

export const deleteTempAsset = async (assetId: string) => {
  if (isTauri()) {
    await invoke('delete_temp_asset', { assetId });
  }
};

export const mergeDraftPages = (drafts: ScanDraft[]): SlotDetection[] =>
  drafts
    .flatMap((draft) => draft.pages.flatMap((page) => page.detections))
    .map((detection) => ({ ...detection }));
