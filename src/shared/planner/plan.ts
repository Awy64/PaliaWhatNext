import { items, tasks, villagers } from '../game-data';
import type {
  InventoryEntry,
  PlannerContext,
  PlanResult,
  PlanSection,
  PlanStep,
  Task
} from '../types';
import { findCraftingPrep } from './crafting';
import { recommendGifts } from './gifts';
import { clamp, entriesToMap } from './helpers';

interface ScoreState {
  inventory: Record<string, number>;
  minutesUsed: number;
  lastZone: string | null;
  selectedTaskIds: Set<string>;
}

const routeBonus = (task: Task, state: ScoreState) => {
  if (!state.lastZone) return 0;
  return task.zone === state.lastZone ? 5 : task.routeGroup === 'home-prep' ? -1 : -4;
};

const hasItems = (
  task: Task,
  inventory: Record<string, number>
) => (task.prereq.items ?? []).every((ingredient) => (inventory[ingredient.itemId] ?? 0) >= ingredient.quantity);

const applyInventoryDelta = (
  inventory: Record<string, number>,
  entries: Array<{ itemId: string; quantity: number }> | undefined,
  modifier: 1 | -1
) => {
  for (const entry of entries ?? []) {
    inventory[entry.itemId] = Math.max(0, (inventory[entry.itemId] ?? 0) + modifier * entry.quantity);
  }
};

const scoreTask = (task: Task, context: PlannerContext, state: ScoreState) => {
  const rationale: string[] = [];
  const rewards = Object.entries(task.rewards).reduce((sum, [goal, reward]) => {
    return sum + reward * (context.request.goalWeights[goal as keyof typeof context.request.goalWeights] ?? 0);
  }, 0);

  if (rewards > 0) rationale.push('Supports your selected priorities');

  const activityPenalty = task.tags.some((tag) =>
    context.request.avoidedActivities.includes(tag as never)
  )
    ? 12
    : 0;
  if (activityPenalty > 0) rationale.push('Penalized because this activity is on your avoid list');

  const toolsOk = (task.prereq.tools ?? []).every((tool) => context.profile.unlockState.unlockedTools.includes(tool));
  const zonesOk = (task.prereq.zones ?? []).every((zone) => context.profile.unlockState.unlockedZones.includes(zone));
  const prereqPenalty = toolsOk && zonesOk && hasItems(task, state.inventory) ? 0 : 14;
  if (prereqPenalty > 0) rationale.push('Prerequisites are missing or not unlocked');

  const villagerBoost = task.villagers?.some((villagerId) => context.request.villagerTargets.includes(villagerId))
    ? 9
    : task.villagers?.length
      ? 3
      : 0;
  if (villagerBoost > 0) rationale.push('Matches your friendship targets');

  const routeSynergy = routeBonus(task, state);
  if (routeSynergy > 0) rationale.push('Fits the current zone route efficiently');
  if (routeSynergy < 0) rationale.push('Adds extra travel overhead');

  const inventoryFit = context.request.useOwnedFirst && hasItems(task, state.inventory) ? 7 : 0;
  if (inventoryFit > 0) rationale.push('Uses what you already own');

  const timeRemaining = context.request.sessionMinutes - state.minutesUsed;
  const timeOverflowPenalty = Math.max(0, task.estimatedMinutes - timeRemaining) * 2;
  if (timeOverflowPenalty > 0) rationale.push('Would crowd the remaining session time');

  const quickWinsBias = context.request.playstyle === 'quick-wins'
    ? clamp(8 - task.estimatedMinutes / 2, 0, 6)
    : context.request.playstyle === 'efficient'
      ? task.estimatedMinutes / 6
      : context.request.playstyle === 'low-stress'
        ? task.tags.includes('long-travel')
          ? -4
          : 2
        : context.request.quickWinsBias;

  const score =
    rewards +
    inventoryFit +
    villagerBoost +
    routeSynergy +
    quickWinsBias -
    activityPenalty -
    prereqPenalty -
    timeOverflowPenalty -
    (task.repeatable || !state.selectedTaskIds.has(task.id) ? 0 : 1000);

  return {
    score,
    rationale
  };
};

const buildGiftSection = (context: PlannerContext): PlanSection => {
  const gifts = recommendGifts(
    context.inventorySnapshot?.items ?? [],
    context.storageSnapshot?.items ?? [],
    context.request.villagerTargets
  );

  return {
    name: 'Gift now',
    steps: gifts.map((gift) => ({
      id: `gift-${gift.villagerId}-${gift.itemId}`,
      title: `${gift.villagerName}: give ${gift.itemName}`,
      minutes: 0,
      score: gift.score,
      rationale: ['Best owned gift match right now'],
      outcomes: [`Uses ${gift.quantityOwned} owned ${gift.itemName}`]
    }))
  };
};

const buildCraftingSection = (context: PlannerContext): PlanSection => {
  const crafting = findCraftingPrep(
    context.inventorySnapshot?.items ?? [],
    context.storageSnapshot?.items ?? []
  );

  return {
    name: 'Prep first',
    steps: crafting.slice(0, 4).map((result) => {
      const item = items.find((entry) => entry.id === result.outputItemId);
      return {
        id: `craft-${result.recipeId}`,
        title:
          result.status === 'ready'
            ? `Craft ${item?.name ?? result.outputItemId} before heading out`
            : `Gather ${result.missingIngredients.map((ingredient) => ingredient.itemId).join(', ')} to unlock ${item?.name ?? result.outputItemId}`,
        minutes: result.status === 'ready' ? 6 : 8,
        score: result.status === 'ready' ? 12 : 8,
        rationale: [
          result.status === 'ready'
            ? 'Recipe is already complete from your current stock'
            : 'Only a short gather detour would unlock this recipe'
        ],
        outcomes:
          result.status === 'ready'
            ? [`Improves gifting and crafting flexibility`]
            : result.missingIngredients.map((ingredient) => `Need ${ingredient.quantity} more ${ingredient.itemId}`)
      };
    })
  };
};

const buildGatherSection = (steps: PlanStep[]): PlanSection => ({
  name: 'Gather on the way',
  steps: steps.filter((step) => step.title.toLowerCase().includes('loop') || step.title.toLowerCase().includes('gather'))
});

const buildSkipSection = (context: PlannerContext, selectedTaskIds: Set<string>): PlanSection => {
  const skipped = tasks
    .filter((task) => !selectedTaskIds.has(task.id))
    .filter((task) => task.tags.some((tag) => context.request.avoidedActivities.includes(tag as never)) || task.tags.includes('long-travel'))
    .slice(0, 4)
    .map((task) => ({
      id: `skip-${task.id}`,
      title: task.title,
      minutes: task.estimatedMinutes,
      score: 0,
      rationale: [
        task.tags.some((tag) => context.request.avoidedActivities.includes(tag as never))
          ? 'Skipped because it conflicts with your avoid list'
          : 'Skipped because the travel overhead is high for this session'
      ],
      outcomes: ['Leaving this out keeps the plan tighter']
    }));

  return { name: 'Skip today', steps: skipped };
};

export const generatePlan = (context: PlannerContext): PlanResult => {
  const inventory = entriesToMap([
    ...(context.inventorySnapshot?.items ?? []),
    ...(context.storageSnapshot?.items ?? [])
  ]);
  const doNow: PlanStep[] = [];
  const selectedTaskIds = new Set<string>();
  const state: ScoreState = {
    inventory,
    minutesUsed: 0,
    lastZone: null,
    selectedTaskIds
  };

  while (state.minutesUsed < context.request.sessionMinutes) {
    const ranked = tasks
      .map((task) => ({
        task,
        ...scoreTask(task, context, state)
      }))
      .sort((left, right) => right.score - left.score);

    const chosen = ranked.find((entry) => {
      if (!entry.task.repeatable && selectedTaskIds.has(entry.task.id)) return false;
      return state.minutesUsed + entry.task.estimatedMinutes <= context.request.sessionMinutes && entry.score > 0;
    });

    if (!chosen) break;

    doNow.push({
      id: chosen.task.id,
      taskId: chosen.task.id,
      title: chosen.task.title,
      minutes: chosen.task.estimatedMinutes,
      score: Math.round(chosen.score),
      rationale: chosen.rationale,
      outcomes: [
        ...((chosen.task.produces ?? []).map((entry) => `Gain ${entry.quantity} ${items.find((item) => item.id === entry.itemId)?.name ?? entry.itemId}`)),
        ...(chosen.task.villagers ?? []).map((villagerId) => `Progress friendship with ${villagers.find((villager) => villager.id === villagerId)?.name ?? villagerId}`)
      ]
    });

    applyInventoryDelta(state.inventory, chosen.task.consumes, -1);
    applyInventoryDelta(state.inventory, chosen.task.produces, 1);
    state.minutesUsed += chosen.task.estimatedMinutes;
    state.lastZone = chosen.task.zone;
    selectedTaskIds.add(chosen.task.id);

    if (context.request.sessionMinutes - state.minutesUsed < 5) break;
  }

  const sections: PlanSection[] = [
    { name: 'Do now', steps: doNow.slice(0, 6) },
    buildCraftingSection(context),
    buildGiftSection(context),
    buildGatherSection(doNow),
    buildSkipSection(context, selectedTaskIds)
  ];

  return {
    id: globalThis.crypto?.randomUUID?.() ?? `plan-${Date.now()}`,
    sessionMinutes: context.request.sessionMinutes,
    estimatedUsedMinutes: state.minutesUsed,
    sections,
    generatedAt: new Date().toISOString()
  };
};
