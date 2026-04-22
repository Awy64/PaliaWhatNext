import { useEffect, useState } from 'react';

import { villagers } from '../../shared/game-data';
import { useAppStore } from '../../shared/state/appStore';
import type { ActivityTag, GoalTag, Playstyle, SessionRequest } from '../../shared/types';

const goals: GoalTag[] = [
  'money',
  'friendship',
  'gifting',
  'crafting',
  'gathering',
  'quests',
  'collections',
  'cozy'
];

const avoidableActivities: ActivityTag[] = [
  'fishing',
  'hunting',
  'bug-catching',
  'cooking',
  'long-travel'
];

const playstyles: Playstyle[] = ['balanced', 'quick-wins', 'efficient', 'low-stress'];

const buildGoalWeights = (selectedGoals: GoalTag[]) =>
  goals.reduce<Record<GoalTag, number>>((acc, goal) => {
    acc[goal] = selectedGoals.includes(goal) ? (goal === selectedGoals[0] ? 1 : 0.72) : 0.15;
    return acc;
  }, {} as Record<GoalTag, number>);

export const SessionBuilderPanel = () => {
  const currentProfile = useAppStore((state) => state.currentProfile);
  const createPlan = useAppStore((state) => state.createPlan);
  const loading = useAppStore((state) => state.loading);

  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [selectedGoals, setSelectedGoals] = useState<GoalTag[]>(['friendship', 'money']);
  const [avoidedActivities, setAvoidedActivities] = useState<ActivityTag[]>(['fishing']);
  const [villagerTargets, setVillagerTargets] = useState<string[]>(['jina', 'kenli']);
  const [useOwnedFirst, setUseOwnedFirst] = useState(true);
  const [playstyle, setPlaystyle] = useState<Playstyle>('balanced');

  useEffect(() => {
    if (!currentProfile) return;
    setSessionMinutes(currentProfile.preferences.defaultMinutes);
    setSelectedGoals(currentProfile.preferences.priorities);
    setAvoidedActivities(currentProfile.preferences.avoidedActivities);
    setVillagerTargets(currentProfile.preferences.villagerTargets);
    setUseOwnedFirst(currentProfile.preferences.useOwnedFirst);
    setPlaystyle(currentProfile.preferences.playstyle);
  }, [currentProfile]);

  const toggle = <T,>(value: T, collection: T[], max = Infinity) =>
    collection.includes(value)
      ? collection.filter((entry) => entry !== value)
      : collection.length >= max
        ? [...collection.slice(1), value]
        : [...collection, value];

  const onGenerate = async () => {
    const request: SessionRequest = {
      sessionMinutes,
      goalWeights: buildGoalWeights(selectedGoals),
      priorities: selectedGoals,
      avoidedActivities,
      villagerTargets,
      useOwnedFirst,
      playstyle,
      quickWinsBias: playstyle === 'quick-wins' ? 5 : playstyle === 'efficient' ? 1 : 2
    };

    await createPlan(request);
  };

  return (
    <section className="glass-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="pill mb-3">Planner</p>
          <h2 className="panel-title">Session builder</h2>
          <p className="mt-2 max-w-2xl text-sm text-spruce/70">
            Choose time, priorities, friction to avoid, and target villagers. The planner stays
            deterministic and explainable.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-spruce">Session length</label>
            <div className="flex flex-wrap gap-2">
              {[15, 30, 60, 90].map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    sessionMinutes === minutes
                      ? 'bg-spruce text-white'
                      : 'border border-spruce/15 bg-white text-spruce'
                  }`}
                  onClick={() => setSessionMinutes(minutes)}
                >
                  {minutes} min
                </button>
              ))}
              <input
                type="number"
                min={10}
                step={5}
                value={sessionMinutes}
                onChange={(event) => setSessionMinutes(Number(event.target.value))}
                className="w-28 rounded-full border border-spruce/15 bg-white px-4 py-2 text-sm text-spruce"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-spruce">Top goals</label>
            <div className="flex flex-wrap gap-2">
              {goals.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedGoals.includes(goal)
                      ? 'bg-goldleaf text-spruce'
                      : 'border border-spruce/15 bg-white text-spruce'
                  }`}
                  onClick={() => setSelectedGoals((current) => toggle(goal, current, 3))}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-spruce">Avoid this session</label>
            <div className="flex flex-wrap gap-2">
              {avoidableActivities.map((activity) => (
                <button
                  key={activity}
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    avoidedActivities.includes(activity)
                      ? 'bg-ember text-white'
                      : 'border border-spruce/15 bg-white text-spruce'
                  }`}
                  onClick={() => setAvoidedActivities((current) => toggle(activity, current))}
                >
                  {activity}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 rounded-[28px] bg-mist p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-spruce">Target villagers</label>
            <div className="flex flex-wrap gap-2">
              {villagers.map((villager) => (
                <button
                  key={villager.id}
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    villagerTargets.includes(villager.id)
                      ? 'bg-fern text-white'
                      : 'border border-spruce/15 bg-white text-spruce'
                  }`}
                  onClick={() => setVillagerTargets((current) => toggle(villager.id, current, 3))}
                >
                  {villager.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-spruce">
              <input
                type="checkbox"
                checked={useOwnedFirst}
                onChange={(event) => setUseOwnedFirst(event.target.checked)}
              />
              Use what I already own first
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-spruce">Playstyle</span>
              <select
                className="w-full rounded-2xl border border-spruce/15 bg-white px-4 py-3 text-spruce"
                value={playstyle}
                onChange={(event) => setPlaystyle(event.target.value as Playstyle)}
              >
                {playstyles.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={() => void onGenerate()}
            disabled={loading}
            className="w-full rounded-2xl bg-spruce px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-fern disabled:cursor-not-allowed disabled:opacity-50"
          >
            Build session plan
          </button>
        </div>
      </div>
    </section>
  );
};
