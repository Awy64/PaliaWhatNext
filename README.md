# Palia Pathmaker

Cross-platform, local-first Palia companion app built with `Tauri 2 + React + TypeScript + Tailwind + SQLite`.

## What this repository contains

- Typed session-planning engine with explainable ranking
- Gift optimizer and crafting prep checker
- Scanner workflow for inventory/storage capture, import, and manual review
- Local profile, snapshot, and plan history architecture
- Native Tauri command layer for safe capture, scan draft handling, and temp asset cleanup
- SQLite migration-backed persistence for desktop runtime

## Guardrails

This project is intentionally read-only:

- no overlays that interact with the game
- no memory reading or packet inspection
- no macroing or input automation
- no passive monitoring
- user-triggered capture, import, and manual entry only

## Run

```bash
npm install
npm test
npm run dev
```

For the desktop shell:

```bash
npm run tauri:dev
```

## Structure

- `src/app` — desktop app shell
- `src/features` — planner, scanner, profiles, gifts, crafting, history UI
- `src/shared/game-data` — repo-owned items, villagers, recipes, tasks, layouts
- `src/shared/planner` — deterministic planning, gifting, and crafting engines
- `src/shared/db` — repository abstractions with Tauri SQLite and in-memory fallbacks
- `src/shared/tauri` — frontend wrappers for native command contracts
- `src-tauri` — Rust commands, migrations, capabilities, and desktop config
- `game-data` — layout-profile and scanner fixture pack

## Current scan implementation note

The scanner pipeline is implemented as a guided-layout v1 foundation:

- shipped fixtures and fixture sidecars are fully supported for tests and demo flow
- manual review is first-class
- imported images without a matching fixture sidecar degrade to low-confidence guided slot drafts

That keeps the architecture and safety boundaries in place while leaving room for stronger icon matching and OCR tuning in later passes.
