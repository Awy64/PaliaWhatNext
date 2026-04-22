export type GoalTag =
  | 'money'
  | 'friendship'
  | 'gifting'
  | 'crafting'
  | 'gathering'
  | 'quests'
  | 'collections'
  | 'cozy';

export type ActivityTag =
  | 'fishing'
  | 'hunting'
  | 'bug-catching'
  | 'cooking'
  | 'long-travel'
  | 'crafting'
  | 'gathering'
  | 'social'
  | 'home';

export type SourceKind = 'capture' | 'import' | 'manual';
export type ContainerKind = 'inventory' | 'storage';
export type PlanSectionName =
  | 'Do now'
  | 'Prep first'
  | 'Gift now'
  | 'Gather on the way'
  | 'Skip today';
export type Quality = 'normal' | 'star';
export type Playstyle = 'quick-wins' | 'balanced' | 'efficient' | 'low-stress';

export interface UnlockState {
  unlockedZones: string[];
  unlockedTools: string[];
  skillLevels: Record<string, number>;
}

export interface ProfilePreferences {
  defaultMinutes: number;
  priorities: GoalTag[];
  avoidedActivities: ActivityTag[];
  villagerTargets: string[];
  useOwnedFirst: boolean;
  playstyle: Playstyle;
  quickWinsBias: number;
}

export interface Profile {
  id: string;
  name: string;
  unlockState: UnlockState;
  preferences: ProfilePreferences;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  slug: string;
  name: string;
  category: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  sellValue: number;
  iconKey: string;
  tags: string[];
  scannerColor: string;
}

export interface Villager {
  id: string;
  slug: string;
  name: string;
  homeZone: string;
  routeTags: string[];
  likedItemIds: string[];
  lovedItemIds: string[];
}

export interface Recipe {
  id: string;
  outputItemId: string;
  station: string;
  outputQty: number;
  craftMinutes: number;
  ingredients: Array<{ itemId: string; quantity: number }>;
}

export interface Task {
  id: string;
  title: string;
  type: 'gift' | 'gather' | 'craft' | 'quest' | 'sell' | 'collection';
  zone: string;
  estimatedMinutes: number;
  repeatable: boolean;
  tags: string[];
  prereq: {
    tools?: string[];
    zones?: string[];
    items?: Array<{ itemId: string; quantity: number }>;
  };
  rewards: Partial<Record<GoalTag, number>>;
  routeGroup: string;
  villagers?: string[];
  consumes?: Array<{ itemId: string; quantity: number }>;
  produces?: Array<{ itemId: string; quantity: number }>;
}

export interface SessionRequest {
  sessionMinutes: number;
  goalWeights: Record<GoalTag, number>;
  priorities: GoalTag[];
  avoidedActivities: ActivityTag[];
  villagerTargets: string[];
  useOwnedFirst: boolean;
  playstyle: Playstyle;
  quickWinsBias: number;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  quality: Quality;
}

export interface SnapshotSummary {
  id: string;
  profileId: string;
  containerKind: ContainerKind;
  sourceKind: SourceKind;
  layoutProfileId: string;
  capturedAt: string;
  acceptedAt: string;
  pageCount: number;
  items: InventoryEntry[];
}

export interface PlannerContext {
  profile: Profile;
  request: SessionRequest;
  inventorySnapshot?: SnapshotSummary;
  storageSnapshot?: SnapshotSummary;
}

export interface PlanStep {
  id: string;
  taskId?: string;
  title: string;
  minutes: number;
  score: number;
  rationale: string[];
  outcomes: string[];
}

export interface PlanSection {
  name: PlanSectionName;
  steps: PlanStep[];
}

export interface PlanResult {
  id: string;
  sessionMinutes: number;
  estimatedUsedMinutes: number;
  sections: PlanSection[];
  generatedAt: string;
}

export interface LayoutSlotDefinition {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutProfile {
  id: string;
  name: string;
  containerKind: ContainerKind;
  width: number;
  height: number;
  rows: number;
  cols: number;
  slots: LayoutSlotDefinition[];
}

export interface SlotCandidate {
  itemId: string;
  confidence: number;
}

export interface SlotDetection {
  slotIndex: number;
  itemId: string | null;
  quantity: number;
  quality: Quality;
  confidence: number;
  bbox: { x: number; y: number; width: number; height: number };
  candidates: SlotCandidate[];
  corrected: boolean;
}

export interface ScanPage {
  pageIndex: number;
  assetId: string;
  path: string;
  detections: SlotDetection[];
}

export interface ScanDraft {
  id: string;
  profileId?: string;
  containerKind: ContainerKind;
  sourceKind: SourceKind;
  layoutProfileId: string;
  createdAt: string;
  pages: ScanPage[];
}

export interface CaptureSource {
  id: string;
  label: string;
  kind: 'monitor' | 'window';
  supported: boolean;
}

export interface CapturedAsset {
  assetId: string;
  path: string;
  width: number;
  height: number;
  sourceKind: SourceKind;
  sha256?: string;
}

export interface ScanImageRequest {
  imageRef: string;
  containerKind: ContainerKind;
  layoutProfileId: string;
  pageIndex?: number;
}

export interface SaveReviewedSnapshotRequest {
  draftId: string;
  profileId: string;
  corrections: SlotDetection[];
}

export interface CraftableRecipeResult {
  recipeId: string;
  outputItemId: string;
  status: 'ready' | 'near-miss';
  missingIngredients: Array<{ itemId: string; quantity: number }>;
}

export interface GiftRecommendation {
  villagerId: string;
  villagerName: string;
  itemId: string;
  itemName: string;
  quantityOwned: number;
  score: number;
}

export interface PlanHistoryEntry {
  id: string;
  generatedAt: string;
  summary: string;
  sessionMinutes: number;
}
