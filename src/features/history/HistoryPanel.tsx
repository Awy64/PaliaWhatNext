import { useAppStore } from '../../shared/state/appStore';

export const HistoryPanel = () => {
  const planHistory = useAppStore((state) => state.planHistory);
  const inventorySnapshot = useAppStore((state) => state.inventorySnapshot);
  const storageSnapshot = useAppStore((state) => state.storageSnapshot);

  return (
    <section className="glass-card p-6">
      <p className="pill mb-3">History</p>
      <h2 className="panel-title">Recent snapshots and plans</h2>
      <p className="mt-2 text-sm text-spruce/70">
        Immutable local snapshots make it possible to compare runs later without any cloud account.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-[28px] bg-mist p-5">
          <h3 className="font-display text-base font-semibold text-spruce">Latest snapshots</h3>
          <div className="mt-3 space-y-3 text-sm text-spruce/75">
            {[inventorySnapshot, storageSnapshot].filter(Boolean).map((snapshot) => (
              <div key={snapshot!.id} className="rounded-2xl bg-white px-4 py-3">
                <div className="font-medium text-spruce">
                  {snapshot!.containerKind} • {snapshot!.items.length} stacks
                </div>
                <div>{new Date(snapshot!.acceptedAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] bg-mist p-5">
          <h3 className="font-display text-base font-semibold text-spruce">Recent plans</h3>
          <div className="mt-3 space-y-3 text-sm text-spruce/75">
            {planHistory.length === 0 ? (
              <div className="rounded-2xl bg-white px-4 py-3">
                No saved plans yet.
              </div>
            ) : (
              planHistory.map((entry) => (
                <div key={entry.id} className="rounded-2xl bg-white px-4 py-3">
                  <div className="font-medium text-spruce">{entry.summary}</div>
                  <div>
                    {entry.sessionMinutes} min • {new Date(entry.generatedAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
