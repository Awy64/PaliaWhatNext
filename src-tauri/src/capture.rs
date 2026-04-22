use std::{fs, path::PathBuf};

use sha2::{Digest, Sha256};
use tauri::{AppHandle, Manager};
use uuid::Uuid;

use crate::types::{CaptureSource, CapturedAsset};

fn app_temp_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|err| err.to_string())?
        .join("scan-assets");
    fs::create_dir_all(&dir).map_err(|err| err.to_string())?;
    Ok(dir)
}

pub fn list_capture_sources() -> Result<Vec<CaptureSource>, String> {
    #[cfg(target_os = "windows")]
    {
        return Ok(vec![CaptureSource {
            id: "windows-import-only".into(),
            label: "Windows v1 uses import/manual review".into(),
            kind: "monitor".into(),
            supported: false,
        }]);
    }

    #[cfg(not(target_os = "windows"))]
    {
        let screens = screenshots::Screen::all().map_err(|err| err.to_string())?;
        Ok(screens
            .iter()
            .enumerate()
            .map(|(index, screen)| CaptureSource {
                id: index.to_string(),
                label: format!(
                    "Monitor {} ({}x{})",
                    index + 1,
                    screen.display_info.width,
                    screen.display_info.height
                ),
                kind: "monitor".into(),
                supported: true,
            })
            .collect())
    }
}

pub fn capture_source(app: &AppHandle, source_id: &str) -> Result<CapturedAsset, String> {
    #[cfg(target_os = "windows")]
    {
        let _ = app;
        let _ = source_id;
        return Err("Windows native capture is intentionally deferred in v1; use import/manual mode.".into());
    }

    #[cfg(not(target_os = "windows"))]
    {
        let index = source_id.parse::<usize>().map_err(|err| err.to_string())?;
        let screens = screenshots::Screen::all().map_err(|err| err.to_string())?;
        let screen = screens
            .get(index)
            .ok_or_else(|| "Capture source not found".to_string())?;
        let image = screen.capture().map_err(|err| err.to_string())?;

        let temp_dir = app_temp_dir(app)?;
        let asset_id = Uuid::new_v4().to_string();
        let path = temp_dir.join(format!("{asset_id}.png"));
        image.save(&path).map_err(|err| err.to_string())?;

        let bytes = fs::read(&path).map_err(|err| err.to_string())?;
        let sha256 = format!("{:x}", Sha256::digest(&bytes));

        Ok(CapturedAsset {
            asset_id,
            path: path.to_string_lossy().to_string(),
            width: image.width(),
            height: image.height(),
            source_kind: "capture".into(),
            sha256: Some(sha256),
        })
    }
}
