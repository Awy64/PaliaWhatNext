import type {
  PlanHistoryEntry,
  Profile,
  ProfilePreferences,
  SnapshotSummary,
  UnlockState
} from '../types';

const defaultUnlockState: UnlockState = {
  unlockedZones: ['Home Plot', 'Kilima', 'Bahari Bay'],
  unlockedTools: ['loom', 'pickaxe', 'stove', 'preserves-jar'],
  skillLevels: {
    foraging: 8,
    mining: 7,
    furniture: 6,
    cooking: 5,
    fishing: 3
  }
};

const defaultPreferences: ProfilePreferences = {
  defaultMinutes: 60,
  priorities: ['friendship', 'money', 'crafting'],
  avoidedActivities: ['fishing'],
  villagerTargets: ['jina', 'kenli'],
  useOwnedFirst: true,
  playstyle: 'balanced',
  quickWinsBias: 2
};

export const createDefaultProfile = (): Profile => {
  const now = new Date().toISOString();
  return {
    id: 'profile-main',
    name: 'Main Save',
    unlockState: defaultUnlockState,
    preferences: defaultPreferences,
    createdAt: now,
    updatedAt: now
  };
};

export const defaultInventorySnapshot: SnapshotSummary = {
  id: 'inventory-sample',
  profileId: 'profile-main',
  containerKind: 'inventory',
  sourceKind: 'manual',
  layoutProfileId: 'inventory-standard',
  capturedAt: new Date().toISOString(),
  acceptedAt: new Date().toISOString(),
  pageCount: 1,
  items: [
    { itemId: 'fiber', quantity: 24, quality: 'normal' },
    { itemId: 'fiber_cloth', quantity: 1, quality: 'normal' },
    { itemId: 'apple', quantity: 4, quality: 'star' },
    { itemId: 'sapwood', quantity: 20, quality: 'normal' },
    { itemId: 'sweet_leaf', quantity: 1, quality: 'normal' }
  ]
};

export const defaultStorageSnapshot: SnapshotSummary = {
  id: 'storage-sample',
  profileId: 'profile-main',
  containerKind: 'storage',
  sourceKind: 'manual',
  layoutProfileId: 'storage-standard',
  capturedAt: new Date().toISOString(),
  acceptedAt: new Date().toISOString(),
  pageCount: 2,
  items: [
    { itemId: 'copper_ore', quantity: 8, quality: 'normal' },
    { itemId: 'mushroom', quantity: 6, quality: 'normal' },
    { itemId: 'ancient_book', quantity: 1, quality: 'star' },
    { itemId: 'brightshroom', quantity: 2, quality: 'normal' }
  ]
};

export const defaultPlanHistory = (): PlanHistoryEntry[] => [
  {
    id: 'history-demo',
    generatedAt: new Date().toISOString(),
    summary: 'Friendship and money sprint with home prep first',
    sessionMinutes: 60
  }
];
