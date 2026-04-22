import { items } from '../../shared/game-data';
import { useAppStore } from '../../shared/state/appStore';

export const ScanReviewPanel = () => {
  const drafts = useAppStore((state) => state.activeDrafts);
  const applyCorrection = useAppStore((state) => state.applyCorrection);
  const saveCurrentDrafts = useAppStore((state) => state.saveCurrentDrafts);
  const clearDrafts = useAppStore((state) => state.clearDrafts);

  return (
    <section className="glass-card p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="pill mb-3">Review</p>
          <h2 className="panel-title">Scan review</h2>
          <p className="mt-2 text-sm text-spruce/70">
            Low-confidence slots are highlighted so you can correct them before saving.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void saveCurrentDrafts()}
            disabled={drafts.length === 0}
            className="rounded-full bg-spruce px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save reviewed snapshot
          </button>
          <button
            type="button"
            onClick={clearDrafts}
            disabled={drafts.length === 0}
            className="rounded-full border border-spruce/15 bg-white px-4 py-2 text-sm font-semibold text-spruce disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-spruce/20 bg-mist/60 p-8 text-sm text-spruce/70">
          No active scans yet. Start from capture, import, or manual mode.
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.map((draft) => (
            <article key={draft.id} className="rounded-[28px] bg-mist p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display text-base font-semibold text-spruce">
                    {draft.containerKind} draft
                  </div>
                  <div className="text-sm text-spruce/65">
                    {draft.sourceKind} • {draft.pages.length} page{draft.pages.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-2 text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-[0.18em] text-fern/70">
                      <th className="px-3">Slot</th>
                      <th className="px-3">Item</th>
                      <th className="px-3">Count</th>
                      <th className="px-3">Quality</th>
                      <th className="px-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.pages.flatMap((page) => page.detections).map((detection) => (
                      <tr
                        key={`${draft.id}-${detection.slotIndex}`}
                        className={`rounded-2xl ${
                          detection.confidence < 0.75 ? 'bg-goldleaf/20' : 'bg-white'
                        }`}
                      >
                        <td className="rounded-l-2xl px-3 py-3 font-medium text-spruce">
                          #{detection.slotIndex + 1}
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={detection.itemId ?? ''}
                            onChange={(event) =>
                              applyCorrection(draft.id, detection.slotIndex, { itemId: event.target.value || null })
                            }
                            className="w-full rounded-xl border border-spruce/10 bg-white px-3 py-2"
                          >
                            <option value="">Empty</option>
                            {items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3">
                          <input
                            type="number"
                            min={0}
                            value={detection.quantity}
                            onChange={(event) =>
                              applyCorrection(draft.id, detection.slotIndex, { quantity: Number(event.target.value) })
                            }
                            className="w-24 rounded-xl border border-spruce/10 bg-white px-3 py-2"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={detection.quality}
                            onChange={(event) =>
                              applyCorrection(draft.id, detection.slotIndex, {
                                quality: event.target.value as 'normal' | 'star'
                              })
                            }
                            className="rounded-xl border border-spruce/10 bg-white px-3 py-2"
                          >
                            <option value="normal">normal</option>
                            <option value="star">star</option>
                          </select>
                        </td>
                        <td className="rounded-r-2xl px-3 py-3 text-spruce/75">
                          {(detection.confidence * 100).toFixed(0)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
