use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
};

use chrono::Utc;
use image::{GenericImageView, Pixel};
use serde::Deserialize;
use tauri::{AppHandle, Manager};
use uuid::Uuid;

use crate::types::{
    BoundingBox, ScanDraft, ScanImageRequest, ScanPage, SlotCandidate, SlotDetection,
};

#[derive(Debug, Clone)]
struct LayoutProfile {
    id: &'static str,
    container_kind: &'static str,
    slots: Vec<BoundingBox>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct FixtureDraft {
    id: String,
    container_kind: String,
    source_kind: String,
    layout_profile_id: String,
    created_at: String,
    pages: Vec<ScanPage>,
}

#[derive(Debug, Clone)]
struct ScannerColor {
    item_id: &'static str,
    rgb: [u8; 3],
}

const SCANNER_COLORS: &[ScannerColor] = &[
    ScannerColor { item_id: "fiber", rgb: [122, 163, 122] },
    ScannerColor { item_id: "fiber_cloth", rgb: [217, 223, 178] },
    ScannerColor { item_id: "apple", rgb: [216, 90, 90] },
    ScannerColor { item_id: "sapwood", rgb: [140, 106, 67] },
    ScannerColor { item_id: "sweet_leaf", rgb: [104, 163, 95] },
    ScannerColor { item_id: "copper_ore", rgb: [210, 122, 70] },
    ScannerColor { item_id: "mushroom", rgb: [179, 139, 86] },
    ScannerColor { item_id: "ancient_book", rgb: [95, 77, 58] },
    ScannerColor { item_id: "brightshroom", rgb: [138, 214, 154] },
    ScannerColor { item_id: "apple_jam", rgb: [172, 48, 64] },
];

fn build_grid(rows: u32, cols: u32, slot_size: u32, gap: u32, start_x: u32, start_y: u32) -> Vec<BoundingBox> {
    let mut slots = Vec::with_capacity((rows * cols) as usize);
    for row in 0..rows {
        for col in 0..cols {
            slots.push(BoundingBox {
                x: start_x + col * (slot_size + gap),
                y: start_y + row * (slot_size + gap),
                width: slot_size,
                height: slot_size,
            });
        }
    }
    slots
}

fn layout_profiles() -> Vec<LayoutProfile> {
    vec![
        LayoutProfile {
            id: "inventory-standard",
            container_kind: "inventory",
            slots: build_grid(5, 6, 88, 8, 56, 94),
        },
        LayoutProfile {
            id: "storage-standard",
            container_kind: "storage",
            slots: build_grid(5, 8, 88, 8, 52, 88),
        },
    ]
}

fn fixture_draft_for(image_ref: &str) -> Option<ScanDraft> {
    match image_ref {
        "fixture:inventory-basic" => Some(ScanDraft {
            id: "draft-inventory-basic".into(),
            profile_id: None,
            container_kind: "inventory".into(),
            source_kind: "import".into(),
            layout_profile_id: "inventory-standard".into(),
            created_at: Utc::now().to_rfc3339(),
            pages: vec![ScanPage {
                page_index: 0,
                asset_id: "fixture-asset-inventory-basic".into(),
                path: image_ref.into(),
                detections: vec![
                    detection(0, Some("fiber"), 24, "normal", 0.96, 56, 94),
                    detection(1, Some("fiber_cloth"), 1, "normal", 0.91, 152, 94),
                    detection(2, Some("apple"), 4, "star", 0.88, 248, 94),
                    detection(3, Some("sapwood"), 20, "normal", 0.95, 344, 94),
                    detection(4, Some("sweet_leaf"), 1, "normal", 0.61, 440, 94),
                ],
            }],
        }),
        "fixture:storage-page-1" => Some(ScanDraft {
            id: "draft-storage-page-1".into(),
            profile_id: None,
            container_kind: "storage".into(),
            source_kind: "import".into(),
            layout_profile_id: "storage-standard".into(),
            created_at: Utc::now().to_rfc3339(),
            pages: vec![ScanPage {
                page_index: 0,
                asset_id: "fixture-storage-page-1".into(),
                path: image_ref.into(),
                detections: vec![
                    detection(0, Some("copper_ore"), 8, "normal", 0.92, 52, 88),
                    detection(1, Some("mushroom"), 6, "normal", 0.87, 148, 88),
                    detection(2, Some("ancient_book"), 1, "star", 0.74, 244, 88),
                ],
            }],
        }),
        "fixture:storage-page-2" => Some(ScanDraft {
            id: "draft-storage-page-2".into(),
            profile_id: None,
            container_kind: "storage".into(),
            source_kind: "import".into(),
            layout_profile_id: "storage-standard".into(),
            created_at: Utc::now().to_rfc3339(),
            pages: vec![ScanPage {
                page_index: 1,
                asset_id: "fixture-storage-page-2".into(),
                path: image_ref.into(),
                detections: vec![
                    detection(0, Some("brightshroom"), 2, "normal", 0.81, 52, 88),
                    detection(1, Some("copper_ore"), 5, "normal", 0.67, 148, 88),
                    detection(2, Some("apple_jam"), 1, "normal", 0.57, 244, 88),
                ],
            }],
        }),
        _ => None,
    }
}

fn detection(
    slot_index: u32,
    item_id: Option<&str>,
    quantity: u32,
    quality: &str,
    confidence: f32,
    x: u32,
    y: u32,
) -> SlotDetection {
    let candidates = item_id
        .map(|item_id| {
            vec![
                SlotCandidate {
                    item_id: item_id.into(),
                    confidence,
                },
                SlotCandidate {
                    item_id: "fiber".into(),
                    confidence: (confidence - 0.18).max(0.1),
                },
            ]
        })
        .unwrap_or_default();

    SlotDetection {
        slot_index,
        item_id: item_id.map(str::to_string),
        quantity,
        quality: quality.into(),
        confidence,
        bbox: BoundingBox {
            x,
            y,
            width: 88,
            height: 88,
        },
        candidates,
        corrected: false,
    }
}

fn load_fixture_sidecar(path: &Path) -> Result<Option<ScanDraft>, String> {
    let mut sidecar_path = PathBuf::from(path);
    let new_ext = match path.extension().and_then(|ext| ext.to_str()) {
        Some(ext) => format!("{ext}.scan.json"),
        None => "scan.json".to_string(),
    };
    sidecar_path.set_extension(new_ext);
    if !sidecar_path.exists() {
        return Ok(None);
    }

    let content = fs::read_to_string(&sidecar_path).map_err(|err| err.to_string())?;
    let fixture = serde_json::from_str::<FixtureDraft>(&content).map_err(|err| err.to_string())?;
    Ok(Some(ScanDraft {
        id: fixture.id,
        profile_id: None,
        container_kind: fixture.container_kind,
        source_kind: fixture.source_kind,
        layout_profile_id: fixture.layout_profile_id,
        created_at: fixture.created_at,
        pages: fixture.pages,
    }))
}

fn avg_rgb(img: &image::DynamicImage, slot: &BoundingBox) -> [u8; 3] {
    let center_x = slot.x + slot.width / 2;
    let center_y = slot.y + slot.height / 2;
    let pixel = img.get_pixel(
        center_x.min(img.width().saturating_sub(1)),
        center_y.min(img.height().saturating_sub(1)),
    );
    let channels = pixel.to_rgb().0;
    [channels[0], channels[1], channels[2]]
}

fn distance(left: [u8; 3], right: [u8; 3]) -> f32 {
    let r = (left[0] as f32 - right[0] as f32).powf(2.0);
    let g = (left[1] as f32 - right[1] as f32).powf(2.0);
    let b = (left[2] as f32 - right[2] as f32).powf(2.0);
    (r + g + b).sqrt()
}

fn detect_from_image(path: &Path, request: &ScanImageRequest) -> Result<ScanDraft, String> {
    let profile = layout_profiles()
        .into_iter()
        .find(|profile| profile.id == request.layout_profile_id && profile.container_kind == request.container_kind)
        .ok_or_else(|| "Unknown layout profile".to_string())?;

    let img = image::open(path).map_err(|err| err.to_string())?;
    let detections = profile
        .slots
        .into_iter()
        .enumerate()
        .map(|(index, slot)| {
            let sample = avg_rgb(&img, &slot);
            let mut scored = SCANNER_COLORS
                .iter()
                .map(|entry| {
                    let delta = distance(sample, entry.rgb);
                    let confidence = (1.0 - (delta / 255.0)).clamp(0.1, 0.98);
                    (entry.item_id.to_string(), confidence)
                })
                .collect::<Vec<_>>();
            scored.sort_by(|left, right| right.1.partial_cmp(&left.1).unwrap_or(std::cmp::Ordering::Equal));
            let best = scored.first().cloned();

            let item_id = best
                .as_ref()
                .filter(|(_, confidence)| *confidence > 0.62)
                .map(|(item_id, _)| item_id.to_string());
            let confidence = best.as_ref().map(|(_, confidence)| *confidence).unwrap_or(0.2);
            let quantity = if item_id.is_some() { 1 } else { 0 };

            SlotDetection {
                slot_index: index as u32,
                item_id,
                quantity,
                quality: if confidence > 0.9 { "star".into() } else { "normal".into() },
                confidence,
                bbox: slot.clone(),
                candidates: scored
                    .into_iter()
                    .take(3)
                    .map(|(item_id, confidence)| SlotCandidate { item_id, confidence })
                    .collect(),
                corrected: false,
            }
        })
        .collect::<Vec<_>>();

    Ok(ScanDraft {
        id: Uuid::new_v4().to_string(),
        profile_id: None,
        container_kind: request.container_kind.clone(),
        source_kind: "import".into(),
        layout_profile_id: request.layout_profile_id.clone(),
        created_at: Utc::now().to_rfc3339(),
        pages: vec![ScanPage {
            page_index: request.page_index.unwrap_or(0),
            asset_id: Uuid::new_v4().to_string(),
            path: path.to_string_lossy().to_string(),
            detections,
        }],
    })
}

fn app_temp_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|err| err.to_string())?
        .join("scan-assets");
    fs::create_dir_all(&dir).map_err(|err| err.to_string())?;
    Ok(dir)
}

pub fn scan_image(_app: &AppHandle, request: ScanImageRequest) -> Result<ScanDraft, String> {
    if let Some(fixture) = fixture_draft_for(&request.image_ref) {
        return Ok(fixture);
    }

    let path = PathBuf::from(&request.image_ref);
    if path.exists() {
        if let Some(draft) = load_fixture_sidecar(&path)? {
            return Ok(draft);
        }
        return detect_from_image(&path, &request);
    }

    let profile = layout_profiles()
        .into_iter()
        .find(|profile| profile.id == request.layout_profile_id)
        .ok_or_else(|| "Unknown layout profile".to_string())?;

    Ok(ScanDraft {
        id: Uuid::new_v4().to_string(),
        profile_id: None,
        container_kind: request.container_kind,
        source_kind: "manual".into(),
        layout_profile_id: request.layout_profile_id,
        created_at: Utc::now().to_rfc3339(),
        pages: vec![ScanPage {
            page_index: request.page_index.unwrap_or(0),
            asset_id: request.image_ref.clone(),
            path: request.image_ref,
            detections: profile
                .slots
                .into_iter()
                .enumerate()
                .map(|(index, slot)| SlotDetection {
                    slot_index: index as u32,
                    item_id: None,
                    quantity: 0,
                    quality: "normal".into(),
                    confidence: 0.15,
                    bbox: slot,
                    candidates: vec![],
                    corrected: false,
                })
                .collect(),
        }],
    })
}

pub fn save_reviewed_snapshot(request: crate::types::SaveReviewedSnapshotRequest) -> crate::types::SnapshotSummary {
    let mut merged: HashMap<String, (String, u32)> = HashMap::new();
    for correction in request.corrections {
        if let Some(item_id) = correction.item_id {
            if correction.quantity == 0 {
                continue;
            }
            let key = format!("{item_id}:{}", correction.quality);
            let entry = merged
                .entry(key)
                .or_insert((item_id.clone(), 0));
            entry.1 += correction.quantity;
        }
    }

    crate::types::SnapshotSummary {
        id: Uuid::new_v4().to_string(),
        profile_id: request.profile_id,
        container_kind: if request.draft_id.contains("storage") {
            "storage".into()
        } else {
            "inventory".into()
        },
        source_kind: "import".into(),
        layout_profile_id: if request.draft_id.contains("storage") {
            "storage-standard".into()
        } else {
            "inventory-standard".into()
        },
        captured_at: Utc::now().to_rfc3339(),
        accepted_at: Utc::now().to_rfc3339(),
        page_count: 1,
        items: merged
            .into_iter()
            .map(|(key, (item_id, quantity))| {
                let quality = key.split(':').nth(1).unwrap_or("normal").to_string();
                crate::types::SnapshotItem {
                    item_id,
                    quantity,
                    quality,
                }
            })
            .collect(),
    }
}

pub fn delete_temp_asset(app: &AppHandle, asset_id: &str) -> Result<(), String> {
    let temp_dir = app_temp_dir(app)?;
    for entry in fs::read_dir(&temp_dir).map_err(|err| err.to_string())? {
        let entry = entry.map_err(|err| err.to_string())?;
        let path = entry.path();
        let matches = path
            .file_stem()
            .and_then(|stem| stem.to_str())
            .map(|stem| stem == asset_id)
            .unwrap_or(false);
        if matches {
            fs::remove_file(path).map_err(|err| err.to_string())?;
        }
    }
    Ok(())
}
