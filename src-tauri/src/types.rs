use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CaptureSource {
    pub id: String,
    pub label: String,
    pub kind: String,
    pub supported: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapturedAsset {
    pub asset_id: String,
    pub path: String,
    pub width: u32,
    pub height: u32,
    pub source_kind: String,
    pub sha256: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanImageRequest {
    pub image_ref: String,
    pub container_kind: String,
    pub layout_profile_id: String,
    pub page_index: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlotCandidate {
    pub item_id: String,
    pub confidence: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoundingBox {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlotDetection {
    pub slot_index: u32,
    pub item_id: Option<String>,
    pub quantity: u32,
    pub quality: String,
    pub confidence: f32,
    pub bbox: BoundingBox,
    pub candidates: Vec<SlotCandidate>,
    pub corrected: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanPage {
    pub page_index: u32,
    pub asset_id: String,
    pub path: String,
    pub detections: Vec<SlotDetection>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanDraft {
    pub id: String,
    pub profile_id: Option<String>,
    pub container_kind: String,
    pub source_kind: String,
    pub layout_profile_id: String,
    pub created_at: String,
    pub pages: Vec<ScanPage>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveReviewedSnapshotRequest {
    pub draft_id: String,
    pub profile_id: String,
    pub corrections: Vec<SlotDetection>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SnapshotItem {
    pub item_id: String,
    pub quantity: u32,
    pub quality: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SnapshotSummary {
    pub id: String,
    pub profile_id: String,
    pub container_kind: String,
    pub source_kind: String,
    pub layout_profile_id: String,
    pub captured_at: String,
    pub accepted_at: String,
    pub page_count: u32,
    pub items: Vec<SnapshotItem>,
}
