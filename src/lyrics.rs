use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LyricLine {
    pub time_ms: u64,
    pub text: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LyricsResult {
    pub synced: bool,
    pub lines: Vec<LyricLine>,
    pub plain_lines: Vec<String>,
    pub source: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct LrcLibResponse {
    synced_lyrics: Option<String>,
    plain_lyrics: Option<String>,
    instrumental: Option<bool>,
}

pub type LyricsCache = Arc<Mutex<HashMap<String, LyricsResult>>>;

fn parse_lrc(lrc: &str) -> Vec<LyricLine> {
    let mut lines = Vec::new();
    for raw in lrc.lines() {
        let trimmed = raw.trim();
        if !trimmed.starts_with('[') {
            continue;
        }
        let Some(close_idx) = trimmed.find(']') else {
            continue;
        };
        let tag = &trimmed[1..close_idx];
        let text = trimmed[close_idx + 1..].trim().to_string();

        // Parse mm:ss.xx or mm:ss.xxx
        let parts: Vec<&str> = tag.split(':').collect();
        if parts.len() != 2 {
            continue;
        }
        let Ok(mins) = parts[0].parse::<u64>() else {
            continue;
        };
        let sec_parts: Vec<&str> = parts[1].split('.').collect();
        let Ok(secs) = sec_parts[0].parse::<u64>() else {
            continue;
        };
        let ms = if sec_parts.len() > 1 {
            let frac = sec_parts[1];
            match frac.len() {
                1 => frac.parse::<u64>().unwrap_or(0) * 100,
                2 => frac.parse::<u64>().unwrap_or(0) * 10,
                _ => frac[..3].parse::<u64>().unwrap_or(0),
            }
        } else {
            0
        };

        let time_ms = mins * 60_000 + secs * 1_000 + ms;
        lines.push(LyricLine { time_ms, text });
    }
    lines.sort_by_key(|l| l.time_ms);
    lines
}

fn format_response(resp: LrcLibResponse) -> Option<LyricsResult> {
    if resp.instrumental.unwrap_or(false) {
        return Some(LyricsResult {
            synced: false,
            lines: vec![],
            plain_lines: vec!["♪ Instrumental ♪".to_string()],
            source: "lrclib".to_string(),
        });
    }
    if let Some(synced) = resp.synced_lyrics {
        let parsed = parse_lrc(&synced);
        if !parsed.is_empty() {
            return Some(LyricsResult {
                synced: true,
                lines: parsed,
                plain_lines: vec![],
                source: "lrclib".to_string(),
            });
        }
    }
    if let Some(plain) = resp.plain_lyrics {
        let plain_lines: Vec<String> = plain.lines().map(|l| l.trim().to_string()).collect();
        if !plain_lines.is_empty() {
            return Some(LyricsResult {
                synced: false,
                lines: vec![],
                plain_lines,
                source: "lrclib".to_string(),
            });
        }
    }
    None
}

pub async fn fetch_lyrics(
    client: &reqwest::Client,
    cache: &LyricsCache,
    artist: &str,
    title: &str,
    album: &str,
    duration_ms: u64,
) -> LyricsResult {
    let key = format!("{}::{}", artist.to_lowercase(), title.to_lowercase());
    {
        let guard = cache.lock().await;
        if let Some(cached) = guard.get(&key) {
            return cached.clone();
        }
    }

    let duration_sec = duration_ms / 1000;
    let get_url = format!(
        "https://lrclib.net/api/get?artist_name={}&track_name={}&album_name={}&duration={}",
        urlencoding::encode(artist),
        urlencoding::encode(title),
        urlencoding::encode(album),
        duration_sec
    );

    let mut found: Option<LyricsResult> = None;

    if let Ok(resp) = client
        .get(&get_url)
        .header("User-Agent", "SpotifyMiniWidget/0.1.0")
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(parsed) = resp.json::<LrcLibResponse>().await {
                found = format_response(parsed);
            }
        }
    }

    if found.is_none() {
        let q = format!("{} {}", artist, title);
        let search_url = format!("https://lrclib.net/api/search?q={}", urlencoding::encode(&q));
        if let Ok(resp) = client
            .get(&search_url)
            .header("User-Agent", "SpotifyMiniWidget/0.1.0")
            .send()
            .await
        {
            if resp.status().is_success() {
                if let Ok(list) = resp.json::<Vec<LrcLibResponse>>().await {
                    for item in list {
                        if let Some(res) = format_response(item) {
                            found = Some(res);
                            break;
                        }
                    }
                }
            }
        }
    }

    let result = found.unwrap_or(LyricsResult {
        synced: false,
        lines: vec![],
        plain_lines: vec!["Lirik tidak ditemukan untuk lagu ini.".to_string()],
        source: "none".to_string(),
    });

    {
        let mut guard = cache.lock().await;
        guard.insert(key, result.clone());
    }

    result
}
