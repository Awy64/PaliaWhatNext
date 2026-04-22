import Database from '@tauri-apps/plugin-sql';

import type { AppRepository } from './repository';
import { createDefaultProfile, defaultInventorySnapshot, defaultStorageSnapshot } from './sampleData';
import type {
  PlanHistoryEntry,
  PlanResult,
  Profile,
  SnapshotSummary
} from '../types';
import { items, recipes, tasks, villagers } from '../game-data';

const DB_URL = 'sqlite:pathmaker.db';

const toJson = (value: unknown) => JSON.stringify(value);

const fromJson = <T,>(value: string | null, fallback: T): T =>
  value ? (JSON.parse(value) as T) : fallback;

export class TauriSqlAppRepository implements AppRepository {
  private dbPromise = Database.load(DB_URL);

  private async db() {
    return this.dbPromise;
  }

  async bootstrap() {
    const db = await this.db();

    const [{ count }] = await db.select<Array<{ count: number }>>('SELECT COUNT(*) as count FROM items');
    if (count > 0) return;

    for (const item of items) {
      await db.execute(
        'INSERT INTO items (id, slug, name, category, rarity, sell_value, icon_key, tags_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [item.id, item.slug, item.name, item.category, item.rarity, item.sellValue, item.iconKey, toJson(item.tags)]
      );
    }

    for (const villager of villagers) {
      await db.execute(
        'INSERT INTO villagers (id, slug, name, home_zone, route_tags_json) VALUES (?, ?, ?, ?, ?)',
        [villager.id, villager.slug, villager.name, villager.homeZone, toJson(villager.routeTags)]
      );
      for (const itemId of villager.likedItemIds) {
        await db.execute(
          'INSERT INTO villager_preferences (villager_id, item_id, preference_level) VALUES (?, ?, ?)',
          [villager.id, itemId, 'liked']
        );
      }
      for (const itemId of villager.lovedItemIds) {
        await db.execute(
          'INSERT INTO villager_preferences (villager_id, item_id, preference_level) VALUES (?, ?, ?)',
          [villager.id, itemId, 'loved']
        );
      }
    }

    for (const recipe of recipes) {
      await db.execute(
        'INSERT INTO recipes (id, output_item_id, station, output_qty, craft_minutes) VALUES (?, ?, ?, ?, ?)',
        [recipe.id, recipe.outputItemId, recipe.station, recipe.outputQty, recipe.craftMinutes]
      );
      for (const ingredient of recipe.ingredients) {
        await db.execute(
          'INSERT INTO recipe_ingredients (recipe_id, item_id, quantity) VALUES (?, ?, ?)',
          [recipe.id, ingredient.itemId, ingredient.quantity]
        );
      }
    }

    for (const task of tasks) {
      await db.execute(
        'INSERT INTO tasks (id, title, type, zone, estimated_minutes, repeatable, tags_json, prereq_json, reward_json, route_group) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          task.id,
          task.title,
          task.type,
          task.zone,
          task.estimatedMinutes,
          task.repeatable ? 1 : 0,
          toJson(task.tags),
          toJson(task.prereq),
          toJson(task.rewards),
          task.routeGroup
        ]
      );
    }

    await this.saveProfile(createDefaultProfile());
    await this.saveSnapshot(defaultInventorySnapshot);
    await this.saveSnapshot(defaultStorageSnapshot);
  }

  async listProfiles() {
    const db = await this.db();
    const defaultProfile = createDefaultProfile();
    const rows = await db.select<
      Array<{
        id: string;
        name: string;
        unlock_state_json: string;
        skill_levels_json: string;
        created_at: string;
        updated_at: string;
      }>
    >('SELECT * FROM profiles ORDER BY updated_at DESC');

    const prefRows = await db.select<
      Array<{
        profile_id: string;
        default_minutes: number;
        priorities_json: string;
        avoided_activities_json: string;
        villager_targets_json: string;
        use_owned_first: number;
        playstyle: string;
        quick_wins_bias: number;
      }>
    >('SELECT * FROM profile_preferences');

    return rows.map((row) => {
      const prefs = prefRows.find((entry) => entry.profile_id === row.id);
      return {
        id: row.id,
        name: row.name,
        unlockState: {
          unlockedZones: fromJson<Profile['unlockState']>(row.unlock_state_json, defaultProfile.unlockState).unlockedZones,
          unlockedTools: fromJson<Profile['unlockState']>(row.unlock_state_json, defaultProfile.unlockState).unlockedTools,
          skillLevels: fromJson<Record<string, number>>(row.skill_levels_json, defaultProfile.unlockState.skillLevels)
        },
        preferences: prefs
          ? {
              defaultMinutes: prefs.default_minutes,
              priorities: fromJson<Profile['preferences']['priorities']>(prefs.priorities_json, defaultProfile.preferences.priorities),
              avoidedActivities: fromJson<Profile['preferences']['avoidedActivities']>(prefs.avoided_activities_json, defaultProfile.preferences.avoidedActivities),
              villagerTargets: fromJson<string[]>(prefs.villager_targets_json, defaultProfile.preferences.villagerTargets),
              useOwnedFirst: Boolean(prefs.use_owned_first),
              playstyle: prefs.playstyle as Profile['preferences']['playstyle'],
              quickWinsBias: prefs.quick_wins_bias
            }
          : defaultProfile.preferences,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      };
    });
  }

  async saveProfile(profile: Profile) {
    const db = await this.db();
    await db.execute(
      'INSERT OR REPLACE INTO profiles (id, name, unlock_state_json, skill_levels_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        profile.id,
        profile.name,
        toJson(profile.unlockState),
        toJson(profile.unlockState.skillLevels),
        profile.createdAt,
        profile.updatedAt
      ]
    );
    await db.execute(
      'INSERT OR REPLACE INTO profile_preferences (profile_id, default_minutes, priorities_json, avoided_activities_json, villager_targets_json, use_owned_first, playstyle, quick_wins_bias) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        profile.id,
        profile.preferences.defaultMinutes,
        toJson(profile.preferences.priorities),
        toJson(profile.preferences.avoidedActivities),
        toJson(profile.preferences.villagerTargets),
        profile.preferences.useOwnedFirst ? 1 : 0,
        profile.preferences.playstyle,
        profile.preferences.quickWinsBias
      ]
    );
    return profile;
  }

  async listSnapshots(profileId: string, containerKind?: 'inventory' | 'storage'): Promise<SnapshotSummary[]> {
    const db = await this.db();
    const query =
      containerKind === 'inventory'
        ? 'SELECT * FROM inventory_snapshots WHERE profile_id = ? ORDER BY accepted_at DESC'
        : containerKind === 'storage'
          ? 'SELECT * FROM storage_snapshots WHERE profile_id = ? ORDER BY accepted_at DESC'
          : null;

    if (!query) {
      const inventory: SnapshotSummary[] = await this.listSnapshots(profileId, 'inventory');
      const storage: SnapshotSummary[] = await this.listSnapshots(profileId, 'storage');
      return [...inventory, ...storage].sort((left, right) => right.acceptedAt.localeCompare(left.acceptedAt));
    }

    const rows = await db.select<Array<Record<string, unknown>>>(query, [profileId]);

    return Promise.all(
      rows.map(async (row) => {
        const isInventory = containerKind === 'inventory';
        const slots = await db.select<Array<{ item_id: string; quantity: number; quality: 'normal' | 'star' }>>(
          isInventory
            ? 'SELECT item_id, quantity, quality FROM inventory_snapshot_slots WHERE snapshot_id = ?'
            : 'SELECT storage_snapshot_slots.item_id, storage_snapshot_slots.quantity, storage_snapshot_slots.quality FROM storage_snapshot_slots INNER JOIN storage_snapshot_pages ON storage_snapshot_slots.page_id = storage_snapshot_pages.id WHERE storage_snapshot_pages.snapshot_id = ?',
          [row.id]
        );

        return {
          id: row.id as string,
          profileId,
          containerKind: containerKind!,
          sourceKind: row.source_kind as SnapshotSummary['sourceKind'],
          layoutProfileId: row.layout_profile_id as string,
          capturedAt: row.captured_at as string,
          acceptedAt: row.accepted_at as string,
          pageCount: Number(row.page_count ?? 1),
          items: slots.map((slot) => ({
            itemId: slot.item_id,
            quantity: slot.quantity,
            quality: slot.quality
          }))
        } satisfies SnapshotSummary;
      })
    );
  }

  async saveSnapshot(snapshot: SnapshotSummary) {
    const db = await this.db();

    if (snapshot.containerKind === 'inventory') {
      await db.execute(
        'INSERT OR REPLACE INTO inventory_snapshots (id, profile_id, asset_id, source_kind, layout_profile_id, captured_at, accepted_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          snapshot.id,
          snapshot.profileId,
          snapshot.id,
          snapshot.sourceKind,
          snapshot.layoutProfileId,
          snapshot.capturedAt,
          snapshot.acceptedAt
        ]
      );
      await db.execute('DELETE FROM inventory_snapshot_slots WHERE snapshot_id = ?', [snapshot.id]);
      for (const [index, item] of snapshot.items.entries()) {
        await db.execute(
          'INSERT INTO inventory_snapshot_slots (snapshot_id, slot_index, item_id, quantity, quality, confidence, corrected, bbox_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [snapshot.id, index, item.itemId, item.quantity, item.quality, 1, 1, toJson({})]
        );
      }
    } else {
      await db.execute(
        'INSERT OR REPLACE INTO storage_snapshots (id, profile_id, source_kind, layout_profile_id, captured_at, accepted_at, page_count) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          snapshot.id,
          snapshot.profileId,
          snapshot.sourceKind,
          snapshot.layoutProfileId,
          snapshot.capturedAt,
          snapshot.acceptedAt,
          snapshot.pageCount
        ]
      );
      await db.execute('DELETE FROM storage_snapshot_pages WHERE snapshot_id = ?', [snapshot.id]);
      const pageId = `${snapshot.id}-page-0`;
      await db.execute(
        'INSERT INTO storage_snapshot_pages (id, snapshot_id, page_index, asset_id) VALUES (?, ?, ?, ?)',
        [pageId, snapshot.id, 0, snapshot.id]
      );
      await db.execute('DELETE FROM storage_snapshot_slots WHERE page_id = ?', [pageId]);
      for (const [index, item] of snapshot.items.entries()) {
        await db.execute(
          'INSERT INTO storage_snapshot_slots (page_id, slot_index, item_id, quantity, quality, confidence, corrected, bbox_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [pageId, index, item.itemId, item.quantity, item.quality, 1, 1, toJson({})]
        );
      }
    }

    return snapshot;
  }

  async listPlanHistory(profileId: string) {
    const db = await this.db();
    const rows = await db.select<Array<{ id: string; created_at: string; total_minutes: number; session_request_json: string }>>(
      'SELECT id, created_at, total_minutes, session_request_json FROM session_plans WHERE profile_id = ? ORDER BY created_at DESC',
      [profileId]
    );

    return rows.map((row) => ({
      id: row.id,
      generatedAt: row.created_at,
      summary: JSON.parse(row.session_request_json).priorities.join(', '),
      sessionMinutes: row.total_minutes
    }));
  }

  async savePlan(profileId: string, plan: PlanResult) {
    const db = await this.db();
    await db.execute(
      'INSERT OR REPLACE INTO session_plans (id, profile_id, inventory_snapshot_id, storage_snapshot_id, session_request_json, total_minutes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [plan.id, profileId, null, null, toJson({ priorities: plan.sections[0]?.steps.map((step) => step.title) ?? [] }), plan.sessionMinutes, plan.generatedAt]
    );
    await db.execute('DELETE FROM session_plan_steps WHERE plan_id = ?', [plan.id]);

    for (const section of plan.sections) {
      for (const [index, step] of section.steps.entries()) {
        await db.execute(
          'INSERT INTO session_plan_steps (plan_id, section, step_index, task_id, title, minutes, score, rationale_json, outcomes_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [plan.id, section.name, index, step.taskId ?? null, step.title, step.minutes, step.score, toJson(step.rationale), toJson(step.outcomes)]
        );
      }
    }

    return {
      id: plan.id,
      generatedAt: plan.generatedAt,
      summary: plan.sections.find((section) => section.name === 'Do now')?.steps.slice(0, 2).map((step) => step.title).join(', ') ?? 'Session plan',
      sessionMinutes: plan.sessionMinutes
    };
  }
}
