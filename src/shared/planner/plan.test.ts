import { describe, expect, it } from 'vitest';

import { createDefaultProfile, defaultInventorySnapshot, defaultStorageSnapshot } from '../db/sampleData';
import { generatePlan } from './plan';

describe('generatePlan', () => {
  it('builds a bounded session plan with the required sections', () => {
    const plan = generatePlan({
      profile: createDefaultProfile(),
      inventorySnapshot: defaultInventorySnapshot,
      storageSnapshot: defaultStorageSnapshot,
      request: {
        sessionMinutes: 60,
        goalWeights: {
          money: 0.8,
          friendship: 1,
          gifting: 0.9,
          crafting: 0.5,
          gathering: 0.4,
          quests: 0.2,
          collections: 0.3,
          cozy: 0.2
        },
        priorities: ['friendship', 'money'],
        avoidedActivities: ['fishing'],
        villagerTargets: ['jina', 'kenli'],
        useOwnedFirst: true,
        playstyle: 'balanced',
        quickWinsBias: 2
      }
    });

    expect(plan.estimatedUsedMinutes).toBeLessThanOrEqual(60);
    expect(plan.sections.map((section) => section.name)).toEqual([
      'Do now',
      'Prep first',
      'Gift now',
      'Gather on the way',
      'Skip today'
    ]);

    const doNow = plan.sections.find((section) => section.name === 'Do now');
    expect(doNow?.steps.length).toBeGreaterThan(0);
    expect(doNow?.steps.filter((step) => step.taskId === 'gift-jina')).toHaveLength(1);
  });
});
