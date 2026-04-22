import type { AppRepository } from './repository';
import { createDefaultProfile, defaultInventorySnapshot, defaultPlanHistory, defaultStorageSnapshot } from './sampleData';
import type { PlanHistoryEntry, PlanResult, Profile, SnapshotSummary } from '../types';

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export class MemoryAppRepository implements AppRepository {
  private profiles: Profile[] = [createDefaultProfile()];

  private snapshots: SnapshotSummary[] = [
    defaultInventorySnapshot,
    defaultStorageSnapshot
  ];

  private planHistory: Record<string, PlanHistoryEntry[]> = {
    'profile-main': defaultPlanHistory()
  };

  async bootstrap() {
    return;
  }

  async listProfiles() {
    return clone(this.profiles);
  }

  async saveProfile(profile: Profile) {
    const existingIndex = this.profiles.findIndex((entry) => entry.id === profile.id);
    if (existingIndex >= 0) {
      this.profiles[existingIndex] = clone(profile);
    } else {
      this.profiles.push(clone(profile));
    }
    return clone(profile);
  }

  async listSnapshots(profileId: string, containerKind?: 'inventory' | 'storage') {
    return clone(
      this.snapshots.filter(
        (snapshot) =>
          snapshot.profileId === profileId &&
          (!containerKind || snapshot.containerKind === containerKind)
      )
    );
  }

  async saveSnapshot(snapshot: SnapshotSummary) {
    const index = this.snapshots.findIndex((entry) => entry.id === snapshot.id);
    if (index >= 0) {
      this.snapshots[index] = clone(snapshot);
    } else {
      this.snapshots.unshift(clone(snapshot));
    }
    return clone(snapshot);
  }

  async listPlanHistory(profileId: string) {
    return clone(this.planHistory[profileId] ?? []);
  }

  async savePlan(profileId: string, plan: PlanResult) {
    const entry: PlanHistoryEntry = {
      id: plan.id,
      generatedAt: plan.generatedAt,
      summary: plan.sections
        .find((section) => section.name === 'Do now')
        ?.steps.slice(0, 2)
        .map((step) => step.title)
        .join(', ') ?? 'Session plan',
      sessionMinutes: plan.sessionMinutes
    };
    this.planHistory[profileId] = [entry, ...(this.planHistory[profileId] ?? [])].slice(0, 12);
    return clone(entry);
  }
}
