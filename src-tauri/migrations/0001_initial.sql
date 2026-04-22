CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  unlock_state_json TEXT NOT NULL,
  skill_levels_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profile_preferences (
  profile_id TEXT PRIMARY KEY,
  default_minutes INTEGER NOT NULL,
  priorities_json TEXT NOT NULL,
  avoided_activities_json TEXT NOT NULL,
  villager_targets_json TEXT NOT NULL,
  use_owned_first INTEGER NOT NULL,
  playstyle TEXT NOT NULL,
  quick_wins_bias INTEGER NOT NULL,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  rarity TEXT NOT NULL,
  sell_value INTEGER NOT NULL,
  icon_key TEXT NOT NULL,
  tags_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS villagers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  home_zone TEXT NOT NULL,
  route_tags_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS villager_preferences (
  villager_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  preference_level TEXT NOT NULL,
  PRIMARY KEY (villager_id, item_id),
  FOREIGN KEY (villager_id) REFERENCES villagers(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  output_item_id TEXT NOT NULL,
  station TEXT NOT NULL,
  output_qty INTEGER NOT NULL,
  craft_minutes INTEGER NOT NULL,
  FOREIGN KEY (output_item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  recipe_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  PRIMARY KEY (recipe_id, item_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  zone TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL,
  repeatable INTEGER NOT NULL,
  tags_json TEXT NOT NULL,
  prereq_json TEXT NOT NULL,
  reward_json TEXT NOT NULL,
  route_group TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS scan_assets (
  id TEXT PRIMARY KEY,
  relative_path TEXT NOT NULL,
  sha256 TEXT,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  source_kind TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory_snapshots (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  asset_id TEXT,
  source_kind TEXT NOT NULL,
  layout_profile_id TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  accepted_at TEXT NOT NULL,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (asset_id) REFERENCES scan_assets(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS inventory_snapshot_slots (
  snapshot_id TEXT NOT NULL,
  slot_index INTEGER NOT NULL,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  quality TEXT NOT NULL,
  confidence REAL NOT NULL,
  corrected INTEGER NOT NULL,
  bbox_json TEXT NOT NULL,
  PRIMARY KEY (snapshot_id, slot_index),
  FOREIGN KEY (snapshot_id) REFERENCES inventory_snapshots(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS storage_snapshots (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  source_kind TEXT NOT NULL,
  layout_profile_id TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  accepted_at TEXT NOT NULL,
  page_count INTEGER NOT NULL,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS storage_snapshot_pages (
  id TEXT PRIMARY KEY,
  snapshot_id TEXT NOT NULL,
  page_index INTEGER NOT NULL,
  asset_id TEXT,
  FOREIGN KEY (snapshot_id) REFERENCES storage_snapshots(id) ON DELETE CASCADE,
  FOREIGN KEY (asset_id) REFERENCES scan_assets(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS storage_snapshot_slots (
  page_id TEXT NOT NULL,
  slot_index INTEGER NOT NULL,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  quality TEXT NOT NULL,
  confidence REAL NOT NULL,
  corrected INTEGER NOT NULL,
  bbox_json TEXT NOT NULL,
  PRIMARY KEY (page_id, slot_index),
  FOREIGN KEY (page_id) REFERENCES storage_snapshot_pages(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS session_plans (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  inventory_snapshot_id TEXT,
  storage_snapshot_id TEXT,
  session_request_json TEXT NOT NULL,
  total_minutes INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (inventory_snapshot_id) REFERENCES inventory_snapshots(id) ON DELETE SET NULL,
  FOREIGN KEY (storage_snapshot_id) REFERENCES storage_snapshots(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS session_plan_steps (
  plan_id TEXT NOT NULL,
  section TEXT NOT NULL,
  step_index INTEGER NOT NULL,
  task_id TEXT,
  title TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  score INTEGER NOT NULL,
  rationale_json TEXT NOT NULL,
  outcomes_json TEXT NOT NULL,
  PRIMARY KEY (plan_id, section, step_index),
  FOREIGN KEY (plan_id) REFERENCES session_plans(id) ON DELETE CASCADE
);
