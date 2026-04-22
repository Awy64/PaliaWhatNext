import type { ChangeEvent } from 'react';

import { useAppStore } from '../../shared/state/appStore';
import type { Playstyle } from '../../shared/types';

const playstyles: Playstyle[] = ['balanced', 'quick-wins', 'efficient', 'low-stress'];

export const ProfilesPanel = () => {
  const currentProfile = useAppStore((state) => state.currentProfile);
  const updateProfile = useAppStore((state) => state.updateProfile);

  if (!currentProfile) {
    return (
      <section className="glass-card p-6">
        <p className="text-sm text-spruce/70">Loading profile…</p>
      </section>
    );
  }

  const onNameChange = async (event: ChangeEvent<HTMLInputElement>) => {
    await updateProfile({
      ...currentProfile,
      name: event.target.value,
      updatedAt: new Date().toISOString()
    });
  };

  const onPlaystyleChange = async (event: ChangeEvent<HTMLSelectElement>) => {
    await updateProfile({
      ...currentProfile,
      preferences: {
        ...currentProfile.preferences,
        playstyle: event.target.value as Playstyle
      },
      updatedAt: new Date().toISOString()
    });
  };

  return (
    <section className="glass-card p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="pill mb-3">Profile</p>
          <h2 className="panel-title">Player setup</h2>
          <p className="mt-2 text-sm text-spruce/70">
            This stays local. No account login, sync, or game-client connection.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-spruce">Profile name</span>
          <input
            className="w-full rounded-2xl border border-spruce/15 bg-white px-4 py-3 text-spruce outline-none ring-0 transition focus:border-goldleaf"
            value={currentProfile.name}
            onChange={(event) => void onNameChange(event)}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-spruce">Playstyle bias</span>
          <select
            className="w-full rounded-2xl border border-spruce/15 bg-white px-4 py-3 text-spruce outline-none transition focus:border-goldleaf"
            value={currentProfile.preferences.playstyle}
            onChange={(event) => void onPlaystyleChange(event)}
          >
            {playstyles.map((playstyle) => (
              <option key={playstyle} value={playstyle}>
                {playstyle}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-3 text-sm text-spruce/80 md:grid-cols-3">
        <div className="rounded-2xl bg-mist p-4">
          <div className="text-xs uppercase tracking-[0.16em] text-fern/70">Unlocked zones</div>
          <div className="mt-2 font-medium">{currentProfile.unlockState.unlockedZones.join(', ')}</div>
        </div>
        <div className="rounded-2xl bg-mist p-4">
          <div className="text-xs uppercase tracking-[0.16em] text-fern/70">Unlocked tools</div>
          <div className="mt-2 font-medium">{currentProfile.unlockState.unlockedTools.join(', ')}</div>
        </div>
        <div className="rounded-2xl bg-mist p-4">
          <div className="text-xs uppercase tracking-[0.16em] text-fern/70">Safety line</div>
          <div className="mt-2 font-medium">
            Read-only capture, import, and manual correction only.
          </div>
        </div>
      </div>
    </section>
  );
};
