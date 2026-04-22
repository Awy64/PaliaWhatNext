import { open } from '@tauri-apps/plugin-dialog';
import { useRef } from 'react';

import { layoutProfiles } from '../../shared/game-data';
import { useAppStore } from '../../shared/state/appStore';
import { captureSource, listCaptureSources } from '../../shared/tauri/native';

export const ScannerHub = () => {
  const startScan = useAppStore((state) => state.startScan);
  const addDraft = useAppStore((state) => state.addDraft);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const launchCapture = async (containerKind: 'inventory' | 'storage') => {
    const sources = await listCaptureSources();
    const source = sources.find((entry) => entry.supported);
    if (!source) return;
    const asset = await captureSource(source.id);
    const profileId = containerKind === 'inventory' ? 'inventory-standard' : 'storage-standard';
    await startScan(asset.path, containerKind, profileId);
  };

  const launchImport = async (containerKind: 'inventory' | 'storage') => {
    if ('__TAURI_INTERNALS__' in window) {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'ppm'] }]
      });
      if (typeof selected === 'string') {
        await startScan(selected, containerKind, containerKind === 'inventory' ? 'inventory-standard' : 'storage-standard');
      }
      return;
    }

    fileInputRef.current?.click();
  };

  return (
    <section className="glass-card p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="pill mb-3">Scanner</p>
          <h2 className="panel-title">Scanner hub</h2>
          <p className="mt-2 max-w-2xl text-sm text-spruce/70">
            Triggered capture or import only. Every scan opens review before it becomes a saved
            snapshot.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => void launchCapture('inventory')}
          className="rounded-[28px] bg-spruce px-5 py-5 text-left text-white transition hover:bg-fern"
        >
          <div className="text-xs uppercase tracking-[0.18em] text-white/70">Capture</div>
          <div className="mt-2 font-display text-lg">Scan inventory</div>
          <div className="mt-2 text-sm text-white/75">Current monitor capture with guided layout.</div>
        </button>

        <button
          type="button"
          onClick={() => void launchCapture('storage')}
          className="rounded-[28px] bg-dusk px-5 py-5 text-left text-white transition hover:opacity-90"
        >
          <div className="text-xs uppercase tracking-[0.18em] text-white/70">Capture</div>
          <div className="mt-2 font-display text-lg">Scan storage</div>
          <div className="mt-2 text-sm text-white/75">Repeat page-by-page, then merge during review.</div>
        </button>

        <button
          type="button"
          onClick={() => void launchImport('inventory')}
          className="rounded-[28px] border border-spruce/15 bg-white px-5 py-5 text-left text-spruce transition hover:border-goldleaf"
        >
          <div className="text-xs uppercase tracking-[0.18em] text-fern/70">Import</div>
          <div className="mt-2 font-display text-lg">Import screenshot</div>
          <div className="mt-2 text-sm text-spruce/70">Desktop or console screenshot import.</div>
        </button>

        <button
          type="button"
          onClick={() =>
            addDraft({
              id: crypto.randomUUID(),
              containerKind: 'inventory',
              sourceKind: 'manual',
              layoutProfileId: 'inventory-standard',
              createdAt: new Date().toISOString(),
              pages: [
                {
                  pageIndex: 0,
                  assetId: 'manual',
                  path: 'manual',
                  detections: layoutProfiles
                    .find((profile) => profile.id === 'inventory-standard')!
                    .slots.slice(0, 8)
                    .map((slot) => ({
                      slotIndex: slot.index,
                      itemId: null,
                      quantity: 0,
                      quality: 'normal',
                      confidence: 0.15,
                      corrected: true,
                      bbox: { x: slot.x, y: slot.y, width: slot.width, height: slot.height },
                      candidates: []
                    }))
                }
              ]
            })
          }
          className="rounded-[28px] border border-dashed border-spruce/25 bg-mist px-5 py-5 text-left text-spruce transition hover:border-fern"
        >
          <div className="text-xs uppercase tracking-[0.18em] text-fern/70">Manual</div>
          <div className="mt-2 font-display text-lg">Manual snapshot</div>
          <div className="mt-2 text-sm text-spruce/70">Fallback for unsupported layouts or low confidence.</div>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void startScan('fixture:inventory-basic', 'inventory', 'inventory-standard')}
          className="rounded-full border border-spruce/15 bg-white px-4 py-2 text-sm font-medium text-spruce"
        >
          Load sample inventory fixture
        </button>
        <button
          type="button"
          onClick={() => void startScan('fixture:storage-page-1', 'storage', 'storage-standard')}
          className="rounded-full border border-spruce/15 bg-white px-4 py-2 text-sm font-medium text-spruce"
        >
          Load storage fixture page 1
        </button>
        <button
          type="button"
          onClick={() => void startScan('fixture:storage-page-2', 'storage', 'storage-standard')}
          className="rounded-full border border-spruce/15 bg-white px-4 py-2 text-sm font-medium text-spruce"
        >
          Load storage fixture page 2
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="image/*,.ppm"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          void startScan(
            `import:${file.name}`,
            'inventory',
            'inventory-standard'
          );
        }}
      />
    </section>
  );
};
