import type {
  PlanHistoryEntry,
  PlanResult,
  Profile,
  SnapshotSummary
} from '../types';

export interface AppRepository {
  listProfiles(): Promise<Profile[]>;
  saveProfile(profile: Profile): Promise<Profile>;
  listSnapshots(profileId: string, containerKind?: 'inventory' | 'storage'): Promise<SnapshotSummary[]>;
  saveSnapshot(snapshot: SnapshotSummary): Promise<SnapshotSummary>;
  listPlanHistory(profileId: string): Promise<PlanHistoryEntry[]>;
  savePlan(profileId: string, plan: PlanResult): Promise<PlanHistoryEntry>;
  bootstrap(): Promise<void>;
}
