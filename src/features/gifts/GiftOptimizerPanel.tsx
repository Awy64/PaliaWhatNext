import { items } from '../../shared/game-data';
import { recommendGifts } from '../../shared/planner/gifts';
import { useAppStore } from '../../shared/state/appStore';

export const GiftOptimizerPanel = () => {
  const inventorySnapshot = useAppStore((state) => state.inventorySnapshot);
  const storageSnapshot = useAppStore((state) => state.storageSnapshot);
  const currentProfile = useAppStore((state) => state.currentProfile);

  const gifts = recommendGifts(
    inventorySnapshot?.items ?? [],
    storageSnapshot?.items ?? [],
    currentProfile?.preferences.villagerTargets ?? []
  );

  return (
    <section className="glass-card p-6">
      <p className="pill mb-3">Gifts</p>
      <h2 className="panel-title">Gift optimizer</h2>
      <p className="mt-2 text-sm text-spruce/70">
        Best owned gifts right now from your latest inventory and storage snapshots.
      </p>

      <div className="mt-5 space-y-3">
        {gifts.length === 0 ? (
          <div className="rounded-2xl bg-mist p-4 text-sm text-spruce/70">
            Scan or enter inventory first to unlock gift suggestions.
          </div>
        ) : (
          gifts.map((gift) => (
            <div key={`${gift.villagerId}-${gift.itemId}`} className="rounded-2xl bg-mist p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-spruce">{gift.villagerName}</div>
                  <div className="text-sm text-spruce/70">
                    {gift.itemName} • owned {gift.quantityOwned}
                  </div>
                </div>
                <div className="text-right text-sm text-spruce">
                  <div className="font-semibold">{gift.score}</div>
                  <div>{items.find((item) => item.id === gift.itemId)?.category}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
