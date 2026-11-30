use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(target_os = "windows")]
use windows::{
    Media::Control::{
        GlobalSystemMediaTransportControlsSession,
        GlobalSystemMediaTransportControlsSessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus,
    },
    Storage::Streams::DataReader,
};

#[derive(Debug, Clone, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct PlayerState {
    pub connected: bool,
    pub is_playing: bool,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub position_ms: u64,
    pub duration_ms: u64,
    pub thumbnail_data_url: Option<String>,
}

/// Convert current UTC SystemTime to Windows FILETIME (100ns intervals since 1601-01-01).
fn now_filetime_100ns() -> i64 {
    let unix_ns = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos() as i64)
        .unwrap_or(0);
    // Difference between 1601-01-01 and 1970-01-01 in 100ns ticks
    const EPOCH_DIFF_100NS: i64 = 116_444_736_000_000_000;
    (unix_ns / 100) + EPOCH_DIFF_100NS
}

#[cfg(target_os = "windows")]
fn find_spotify_session() -> Option<GlobalSystemMediaTransportControlsSession> {
    let manager = GlobalSystemMediaTransportControlsSessionManager::RequestAsync()
        .ok()?
        .get()
        .ok()?;
    let sessions = manager.GetSessions().ok()?;
    let count = sessions.Size().ok()?;

    let mut fallback: Option<GlobalSystemMediaTransportControlsSession> = None;
    for i in 0..count {
        if let Ok(session) = sessions.GetAt(i) {
            if let Ok(app_id) = session.SourceAppUserModelId() {
                let id_lower = app_id.to_string_lossy().to_lowercase();
                if id_lower.contains("spotify") {
                    return Some(session);
                }
            }
            if fallback.is_none() {
                fallback = Some(session);
            }
        }
    }
    // Only use Spotify session; don't hijack random browser tabs if Spotify isn't open
    None
}

#[cfg(target_os = "windows")]
fn read_thumbnail_data_url(
    session: &GlobalSystemMediaTransportControlsSession,
) -> Option<String> {
    let props = session.TryGetMediaPropertiesAsync().ok()?.get().ok()?;
    let thumb_ref = props.Thumbnail().ok()?;
    let stream = thumb_ref.OpenReadAsync().ok()?.get().ok()?;
    let size = stream.Size().ok()? as usize;
    if size == 0 || size > 5_000_000 {
        return None;
    }

    let content_type = stream
        .ContentType()
        .map(|s| s.to_string_lossy())
        .unwrap_or_else(|_| "image/jpeg".to_string());
    let mime = if content_type.is_empty() {
        "image/jpeg".to_string()
    } else {
        content_type
    };

    let reader = DataReader::CreateDataReader(&stream).ok()?;
    reader.LoadAsync(size as u32).ok()?.get().ok()?;
    let mut buf = vec![0u8; size];
    reader.ReadBytes(&mut buf).ok()?;

    let b64 = STANDARD.encode(&buf);
    Some(format!("data:{};base64,{}", mime, b64))
}

#[cfg(target_os = "windows")]
pub fn get_spotify_state(last_track_key: &mut String, cached_thumb: &mut Option<String>) -> PlayerState {
    let Some(session) = find_spotify_session() else {
        *last_track_key = String::new();
        *cached_thumb = None;
        return PlayerState::default();
    };

    let props = match session.TryGetMediaPropertiesAsync().and_then(|op| op.get()) {
        Ok(p) => p,
        Err(_) => return PlayerState::default(),
    };

    let title = props
        .Title()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default();
    let artist = props
        .Artist()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default();
    let album = props
        .AlbumTitle()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default();

    let track_key = format!("{} - {}", artist, title);
    if track_key != *last_track_key {
        *last_track_key = track_key;
        *cached_thumb = read_thumbnail_data_url(&session);
    }

    let is_playing = session
        .GetPlaybackInfo()
        .and_then(|info| info.PlaybackStatus())
        .map(|status| status == GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing)
        .unwrap_or(false);

    let (position_ms, duration_ms) = if let Ok(timeline) = session.GetTimelineProperties() {
        let end_100ns = timeline.EndTime().map(|t| t.Duration).unwrap_or(0);
        let pos_100ns = timeline.Position().map(|t| t.Duration).unwrap_or(0);
        let last_updated = timeline
            .LastUpdatedTime()
            .map(|dt| dt.UniversalTime)
            .unwrap_or(0);

        let dur_ms = (end_100ns.max(0) / 10_000) as u64;
        let mut pos_ms = (pos_100ns.max(0) / 10_000) as u64;

        if is_playing && last_updated > 0 {
            let elapsed_100ns = (now_filetime_100ns() - last_updated).max(0);
            let elapsed_ms = (elapsed_100ns / 10_000) as u64;
            // Guard against huge stale timestamps
            if elapsed_ms < 3_600_000 {
                pos_ms = pos_ms.saturating_add(elapsed_ms);
            }
        }
        if dur_ms > 0 {
            pos_ms = pos_ms.min(dur_ms);
        }
        (pos_ms, dur_ms)
    } else {
        (0, 0)
    };

    PlayerState {
        connected: !title.is_empty() || !artist.is_empty(),
        is_playing,
        title,
        artist,
        album,
        position_ms,
        duration_ms,
        thumbnail_data_url: cached_thumb.clone(),
    }
}

#[cfg(target_os = "windows")]
pub fn control_spotify(action: &str, position_ms: Option<u64>) -> Result<(), String> {
    let session = find_spotify_session().ok_or_else(|| "Spotify session not found".to_string())?;
    match action {
        "play" => {
            session
                .TryPlayAsync()
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        "pause" => {
            session
                .TryPauseAsync()
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        "toggle" => {
            session
                .TryTogglePlayPauseAsync()
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        "next" => {
            session
                .TrySkipNextAsync()
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        "prev" => {
            session
                .TrySkipPreviousAsync()
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        "seek" => {
            let ms = position_ms.ok_or_else(|| "Missing positionMs".to_string())?;
            let ticks = (ms as i64) * 10_000;
            session
                .TryChangePlaybackPositionAsync(ticks)
                .map_err(|e| e.to_string())?
                .get()
                .map_err(|e| e.to_string())?;
        }
        _ => return Err(format!("Unknown action: {}", action)),
    }
    Ok(())
}

#[cfg(not(target_os = "windows"))]
pub fn get_spotify_state(_last_track_key: &mut String, _cached_thumb: &mut Option<String>) -> PlayerState {
    PlayerState::default()
}

#[cfg(not(target_os = "windows"))]
pub fn control_spotify(_action: &str, _position_ms: Option<u64>) -> Result<(), String> {
    Err("SMTC is only supported on Windows".to_string())
}
