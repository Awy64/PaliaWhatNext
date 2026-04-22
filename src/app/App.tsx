import { useEffect } from 'react';

import { CraftingPrepPanel } from '../features/crafting/CraftingPrepPanel';
import { GiftOptimizerPanel } from '../features/gifts/GiftOptimizerPanel';
import { HistoryPanel } from '../features/history/HistoryPanel';
import { PlanResults } from '../features/planner/PlanResults';
import { ProfilesPanel } from '../features/profiles/ProfilesPanel';
import { ScannerHub } from '../features/scanner/ScannerHub';
import { ScanReviewPanel } from '../features/scanner/ScanReviewPanel';
import { SessionBuilderPanel } from '../features/session-builder/SessionBuilderPanel';
import { useAppStore } from '../shared/state/appStore';

export const App = () => {
  const bootstrap = useAppStore((state) => state.bootstrap);
  const bootstrapped = useAppStore((state) => state.bootstrapped);
  const loading = useAppStore((state) => state.loading);
  const error = useAppStore((state) => state.error);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <main className="mx-auto flex min-h-screen max-w-[1480px] flex-col gap-6 px-4 py-6 md:px-6 xl:px-8">
      <section className="relative overflow-hidden rounded-[36px] bg-spruce px-6 py-8 text-white shadow-float md:px-8">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle_at_center,_rgba(209,168,74,0.22),_transparent_50%)] lg:block" />
        <div className="relative grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div>
            <div className="pill mb-4 inline-flex border-white/15 bg-white/10 text-white">Palia Pathmaker</div>
            <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight md:text-5xl">
              Local-first session planning for Palia, with scanner-assisted snapshots and a hard
              read-only line.
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-white/78 md:text-base">
              Capture or import inventory and storage screenshots, review uncertain slots, then
              build a deterministic session plan shaped by time, goals, gifting targets, and what
              you already own.
            </p>
          </div>

          <div className="grid gap-3 self-start rounded-[28px] bg-white/10 p-5 text-sm text-white/85">
            <div className="font-semibold uppercase tracking-[0.18em] text-white/65">Safety guardrails</div>
            <div>No overlay interaction, automation, memory inspection, packet sniffing, or macros.</div>
            <div>User-triggered capture/import/manual only.</div>
            <div>Offline-first SQLite persistence after install.</div>
          </div>
        </div>
      </section>

      {error ? (
        <section className="rounded-[28px] border border-ember/20 bg-ember/10 px-5 py-4 text-sm text-ember">
          {error}
        </section>
      ) : null}

      {!bootstrapped && loading ? (
        <section className="glass-card p-6 text-sm text-spruce/70">Bootstrapping local data…</section>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
            <ProfilesPanel />
            <SessionBuilderPanel />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <ScannerHub />
            <ScanReviewPanel />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
            <PlanResults />
            <div className="grid gap-6">
              <GiftOptimizerPanel />
              <CraftingPrepPanel />
            </div>
          </div>

          <HistoryPanel />
        </>
      )}
    </main>
  );
};
