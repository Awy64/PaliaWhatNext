mod capture;
mod scanner;
mod types;

use tauri::Manager;
use tauri_plugin_sql::{Migration, MigrationKind};

use crate::types::{
    CaptureSource, CapturedAsset, SaveReviewedSnapshotRequest, ScanDraft, ScanImageRequest,
    SnapshotSummary,
};

#[tauri::command]
fn list_capture_sources() -> Result<Vec<CaptureSource>, String> {
    capture::list_capture_sources()
}

#[tauri::command]
fn capture_source(app: tauri::AppHandle, source_id: String) -> Result<CapturedAsset, String> {
    capture::capture_source(&app, &source_id)
}

#[tauri::command]
fn scan_image(app: tauri::AppHandle, request: ScanImageRequest) -> Result<ScanDraft, String> {
    scanner::scan_image(&app, request)
}

#[tauri::command]
fn save_reviewed_snapshot(request: SaveReviewedSnapshotRequest) -> SnapshotSummary {
    scanner::save_reviewed_snapshot(request)
}

#[tauri::command]
fn delete_temp_asset(app: tauri::AppHandle, asset_id: String) -> Result<(), String> {
    scanner::delete_temp_asset(&app, &asset_id)
}

fn migrations() -> Vec<Migration> {
    vec![Migration {
        version: 1,
        description: "create_initial_tables",
        sql: include_str!("../migrations/0001_initial.sql"),
        kind: MigrationKind::Up,
    }]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:pathmaker.db", migrations())
                .build(),
        )
        .plugin(tauri_plugin_window_state::Builder::new().build())
        .setup(|app| {
            let app_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(app_dir.join("scan-assets"))?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            list_capture_sources,
            capture_source,
            scan_image,
            save_reviewed_snapshot,
            delete_temp_asset
        ])
        .run(tauri::generate_context!())
        .expect("error while running Palia Pathmaker");
}
