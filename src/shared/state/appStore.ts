import { create } from 'zustand';

import { generatePlan } from '../planner/plan';
import type {
  PlanHistoryEntry,
  PlanResult,
  Profile,
  ScanDraft,
  SessionRequest,
  SnapshotSummary,
  SlotDetection
} from '../types';
import { getRepository } from '../db';
import { createDefaultProfile, defaultInventorySnapshot, defaultStorageSnapshot } from '../db/sampleData';
import { mergeDraftPages, scanImage } from '../tauri/native';

interface AppState {
  bootstrapped: boolean;
  loading: boolean;
  currentProfile: Profile | null;
  profiles: Profile[];
  inventorySnapshot: SnapshotSummary | null;
  storageSnapshot: SnapshotSummary | null;
  currentPlan: PlanResult | null;
  planHistory: PlanHistoryEntry[];
  activeDrafts: ScanDraft[];
  error: string | null;
  bootstrap: () => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  createPlan: (request: SessionRequest) => Promise<void>;
  startScan: (imageRef: string, containerKind: 'inventory' | 'storage', layoutProfileId: string) => Promise<void>;
  addDraft: (draft: ScanDraft) => void;
  applyCorrection: (draftId: string, slotIndex: number, next: Partial<SlotDetection>) => void;
  saveCurrentDrafts: () => Promise<void>;
  clearDrafts: () => void;
}

const repository = getRepository();

export const useAppStore = create<AppState>((set, get) => ({
  bootstrapped: false,
  loading: false,
  currentProfile: null,
  profiles: [],
  inventorySnapshot: null,
  storageSnapshot: null,
  currentPlan: null,
  planHistory: [],
  activeDrafts: [],
  error: null,

  bootstrap: async () => {
    set({ loading: true, error: null });
    try {
      await repository.bootstrap();
      const profiles = await repository.listProfiles();
      const currentProfile = profiles[0] ?? createDefaultProfile();
      if (profiles.length === 0) {
        await repository.saveProfile(currentProfile);
      }

      const inventorySnapshots = await repository.listSnapshots(currentProfile.id, 'inventory');
      const storageSnapshots = await repository.listSnapshots(currentProfile.id, 'storage');
      const planHistory = await repository.listPlanHistory(currentProfile.id);

      set({
        bootstrapped: true,
        loading: false,
        currentProfile,
        profiles: profiles.length ? profiles : [currentProfile],
        inventorySnapshot: inventorySnapshots[0] ?? defaultInventorySnapshot,
        storageSnapshot: storageSnapshots[0] ?? defaultStorageSnapshot,
        planHistory
      });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to bootstrap the app'
      });
    }
  },

  updateProfile: async (profile) => {
    await repository.saveProfile(profile);
    const profiles = await repository.listProfiles();
    set({ currentProfile: profile, profiles });
  },

  createPlan: async (request) => {
    const { currentProfile, inventorySnapshot, storageSnapshot } = get();
    if (!currentProfile) return;

    const plan = generatePlan({
      profile: currentProfile,
      request,
      inventorySnapshot: inventorySnapshot ?? undefined,
      storageSnapshot: storageSnapshot ?? undefined
    });

    const entry = await repository.savePlan(currentProfile.id, plan);
    set((state) => ({
      currentPlan: plan,
      planHistory: [entry, ...state.planHistory.filter((existing) => existing.id !== entry.id)].slice(0, 12)
    }));
  },

  startScan: async (imageRef, containerKind, layoutProfileId) => {
    const draft = await scanImage({ imageRef, containerKind, layoutProfileId });
    set((state) => ({ activeDrafts: [...state.activeDrafts, draft] }));
  },

  addDraft: (draft) =>
    set((state) => ({
      activeDrafts: [...state.activeDrafts, draft]
    })),

  applyCorrection: (draftId, slotIndex, next) =>
    set((state) => ({
      activeDrafts: state.activeDrafts.map((draft) =>
        draft.id !== draftId
          ? draft
          : {
              ...draft,
              pages: draft.pages.map((page) => ({
                ...page,
                detections: page.detections.map((detection) =>
                  detection.slotIndex !== slotIndex
                    ? detection
                    : { ...detection, ...next, corrected: true }
                )
              }))
            }
      )
    })),

  saveCurrentDrafts: async () => {
    const { currentProfile, activeDrafts } = get();
    if (!currentProfile || activeDrafts.length === 0) return;

    const corrections = mergeDraftPages(activeDrafts);
    const grouped = corrections.reduce<Record<string, { itemId: string; quantity: number; quality: 'normal' | 'star' }>>(
      (acc, detection) => {
        if (!detection.itemId || detection.quantity <= 0) return acc;
        const key = `${detection.itemId}:${detection.quality}`;
        if (!acc[key]) {
          acc[key] = {
            itemId: detection.itemId,
            quantity: 0,
            quality: detection.quality
          };
        }
        acc[key].quantity += detection.quantity;
        return acc;
      },
      {}
    );

    const leadDraft = activeDrafts[0];
    const snapshot = {
      id: crypto.randomUUID(),
      profileId: currentProfile.id,
      containerKind: leadDraft.containerKind,
      sourceKind: leadDraft.sourceKind,
      layoutProfileId: leadDraft.layoutProfileId,
      capturedAt: leadDraft.createdAt,
      acceptedAt: new Date().toISOString(),
      pageCount: activeDrafts.length,
      items: Object.values(grouped)
    } satisfies SnapshotSummary;
    await repository.saveSnapshot(snapshot);

    set((state) => ({
      inventorySnapshot:
        snapshot.containerKind === 'inventory' ? snapshot : state.inventorySnapshot,
      storageSnapshot:
        snapshot.containerKind === 'storage' ? snapshot : state.storageSnapshot,
      activeDrafts: []
    }));
  },

  clearDrafts: () => set({ activeDrafts: [] })
}));
