import { items } from '../../shared/game-data';
import { findCraftingPrep } from '../../shared/planner/crafting';
import { useAppStore } from '../../shared/state/appStore';

export const CraftingPrepPanel = () => {
  const inventorySnapshot = useAppStore((state) => state.inventorySnapshot);
  const storageSnapshot = useAppStore((state) => state.storageSnapshot);

  const prep = findCraftingPrep(
    inventorySnapshot?.items ?? [],
    storageSnapshot?.items ?? []
  );

  return (
    <section className="glass-card p-6">
      <p className="pill mb-3">Crafting</p>
      <h2 className="panel-title">Crafting prep checker</h2>
      <p className="mt-2 text-sm text-spruce/70">
        Recipes already craftable, plus near-miss recipes that only need a short gather loop.
      </p>

      <div className="mt-5 space-y-3">
        {prep.length === 0 ? (
          <div className="rounded-2xl bg-mist p-4 text-sm text-spruce/70">
            No ready or near-miss recipes from the current stock yet.
          </div>
        ) : (
          prep.map((entry) => (
            <div key={entry.recipeId} className="rounded-2xl bg-mist p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-spruce">
                    {items.find((item) => item.id === entry.outputItemId)?.name ?? entry.outputItemId}
                  </div>
                  <div className="text-sm text-spruce/70">
                    {entry.status === 'ready'
                      ? 'Ready to craft now'
                      : entry.missingIngredients
                          .map((ingredient) => `${ingredient.quantity} ${ingredient.itemId}`)
                          .join(', ')}
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                    entry.status === 'ready'
                      ? 'bg-spruce text-white'
                      : 'bg-goldleaf/30 text-spruce'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
