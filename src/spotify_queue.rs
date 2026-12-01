use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::PathBuf;
use std::sync::Arc;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;
use tokio::sync::Mutex;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct QueueTrack {
    pub title: String,
    pub artist: String,
    pub album: String,
    pub cover_url: Option<String>,
}

#[derive(Debug, Clone, Default)]
pub struct SpotifyAuthState {
    pub access_token: Option<String>,
    pub refresh_token: Option<String>,
    pub client_id: Option<String>,
    pub token_file_path: Option<PathBuf>,
}

pub type SharedSpotifyAuth = Arc<Mutex<SpotifyAuthState>>;

#[derive(Deserialize)]
struct TokenResponse {
    access_token: String,
    refresh_token: Option<String>,
}

#[derive(Deserialize, Serialize)]
struct CompanionTokenFile {
    access_token: Option<String>,
    refresh_token: Option<String>,
    client_id: Option<String>,
    expires_at: Option<u64>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CompanionConfigFile {
    client_id: Option<String>,
}

#[derive(Deserialize)]
struct QueueApiResponse {
    queue: Vec<ApiTrack>,
}

#[derive(Deserialize)]
struct ApiTrack {
    name: Option<String>,
    artists: Option<Vec<ApiArtist>>,
    album: Option<ApiAlbum>,
}

#[derive(Deserialize)]
struct ApiArtist {
    name: Option<String>,
}

#[derive(Deserialize)]
struct ApiAlbum {
    name: Option<String>,
    images: Option<Vec<ApiImage>>,
}

#[derive(Deserialize)]
struct ApiImage {
    url: String,
}

fn candidate_companion_dirs() -> Vec<PathBuf> {
    let mut dirs = Vec::new();
    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            dirs.push(parent.join("companion"));
            dirs.push(parent.to_path_buf());
        }
    }
    if let Ok(cwd) = std::env::current_dir() {
        dirs.push(cwd.join("companion"));
        dirs.push(cwd);
    }
    dirs.push(PathBuf::from(
        r"D:\Projekan Ai\Plugin After Effect\Plugin\SpotifyAE2022-CEP11-Windows-v1.1.0\SpotifyAE2022\companion",
    ));
    dirs
}

fn try_load_companion_tokens(auth: &mut SpotifyAuthState) -> bool {
    for dir in candidate_companion_dirs() {
        let token_path = dir.join(".spotify_tokens.json");
        if token_path.exists() {
            if let Ok(raw) = std::fs::read_to_string(&token_path) {
                if let Ok(parsed) = serde_json::from_str::<CompanionTokenFile>(&raw) {
                    if let Some(acc) = parsed.access_token {
                        auth.access_token = Some(acc);
                        auth.refresh_token = parsed.refresh_token;
                        if let Some(cid) = parsed.client_id {
                            if !cid.trim().is_empty() && cid != "YOUR_SPOTIFY_CLIENT_ID" {
                                auth.client_id = Some(cid);
                            }
                        }
                        auth.token_file_path = Some(token_path);

                        if auth.client_id.is_none() {
                            let cfg_path = dir.join("config.json");
                            if let Ok(cfg_raw) = std::fs::read_to_string(&cfg_path) {
                                if let Ok(cfg) = serde_json::from_str::<CompanionConfigFile>(&cfg_raw) {
                                    if cfg.client_id.as_deref().unwrap_or("") != "YOUR_SPOTIFY_CLIENT_ID" {
                                        auth.client_id = cfg.client_id;
                                    }
                                }
                            }
                        }
                        return true;
                    }
                }
            }
        }
    }
    false
}

fn generate_verifier() -> String {
    let mut bytes = [0u8; 32];
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(123456789);
    for (i, b) in bytes.iter_mut().enumerate() {
        *b = ((now >> ((i % 16) * 4)) ^ (i as u128 * 37)) as u8;
    }
    URL_SAFE_NO_PAD.encode(bytes)
}

pub async fn start_oauth_pkce(
    client: reqwest::Client,
    auth: SharedSpotifyAuth,
    client_id: String,
) -> Result<String, String> {
    let verifier = generate_verifier();
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));

    // Try companion port 43821 first (so 1 Redirect URI works for both), fallback to 43822
    let (listener, port) = match TcpListener::bind("127.0.0.1:43821").await {
        Ok(l) => (l, 43821),
        Err(_) => {
            let l = TcpListener::bind("127.0.0.1:43822")
                .await
                .map_err(|e| format!("Gagal membuka port callback 43821/43822: {}", e))?;
            (l, 43822)
        }
    };
    let redirect_uri = format!("http://127.0.0.1:{}/callback", port);

    let auth_url = format!(
        "https://accounts.spotify.com/authorize?response_type=code&client_id={}&scope={}&redirect_uri={}&code_challenge_method=S256&code_challenge={}",
        urlencoding::encode(&client_id),
        urlencoding::encode("user-read-currently-playing user-read-playback-state"),
        urlencoding::encode(&redirect_uri),
        urlencoding::encode(&challenge)
    );

    #[cfg(target_os = "windows")]
    {
        let _ = std::process::Command::new("rundll32.exe")
            .args(["url.dll,FileProtocolHandler", &auth_url])
            .spawn();
    }

    let (mut socket, _) = tokio::time::timeout(
        std::time::Duration::from_secs(120),
        listener.accept(),
    )
    .await
    .map_err(|_| "Timeout menunggu login Spotify (120 detik).".to_string())?
    .map_err(|e| e.to_string())?;

    let mut buf = vec![0u8; 4096];
    let n = socket.read(&mut buf).await.map_err(|e| e.to_string())?;
    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let path = first_line.split_whitespace().nth(1).unwrap_or("");

    let code = path
        .split('?')
        .nth(1)
        .and_then(|q| {
            q.split('&')
                .find_map(|kv| kv.strip_prefix("code="))
                .map(|v| urlencoding::decode(v).unwrap_or_default().into_owned())
        });

    let html = if code.is_some() {
        "<html><body style='background:#121212;color:#1DB954;font-family:sans-serif;text-align:center;padding-top:60px'><h2>Spotify Terhubung!</h2><p style='color:#fff'>Kamu bisa menutup tab ini dan kembali ke Spotify Mini Widget.</p></body></html>"
    } else {
        "<html><body style='background:#121212;color:#ff4444;font-family:sans-serif;text-align:center;padding-top:60px'><h2>Login Dibatalkan</h2></body></html>"
    };

    let resp = format!(
        "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
        html.len(),
        html
    );
    let _ = socket.write_all(resp.as_bytes()).await;

    let code = code.ok_or_else(|| "Kode otorisasi Spotify tidak ditemukan.".to_string())?;

    let token_resp = client
        .post("https://accounts.spotify.com/api/token")
        .form(&[
            ("client_id", client_id.as_str()),
            ("grant_type", "authorization_code"),
            ("code", code.as_str()),
            ("redirect_uri", redirect_uri.as_str()),
            ("code_verifier", verifier.as_str()),
        ])
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !token_resp.status().is_success() {
        let status = token_resp.status();
        let body = token_resp.text().await.unwrap_or_default();
        return Err(format!("Spotify token error ({}): {}", status, body));
    }

    let parsed: TokenResponse = token_resp.json().await.map_err(|e| e.to_string())?;
    let save_dir = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|d| d.join("companion")))
        .unwrap_or_else(|| PathBuf::from("companion"));
    let _ = std::fs::create_dir_all(&save_dir);
    let token_path = save_dir.join(".spotify_tokens.json");
    let file_obj = CompanionTokenFile {
        access_token: Some(parsed.access_token.clone()),
        refresh_token: parsed.refresh_token.clone(),
        client_id: Some(client_id.clone()),
        expires_at: None,
    };
    if let Ok(json_str) = serde_json::to_string_pretty(&file_obj) {
        let _ = std::fs::write(&token_path, json_str);
    }

    {
        let mut guard = auth.lock().await;
        guard.client_id = Some(client_id);
        guard.access_token = Some(parsed.access_token.clone());
        guard.refresh_token = parsed.refresh_token;
        guard.token_file_path = Some(token_path);
    }

    Ok("Connected".to_string())
}

async fn try_refresh_token(client: &reqwest::Client, auth: &SharedSpotifyAuth) -> Result<String, String> {
    let (refresh_tok, client_id, token_path) = {
        let guard = auth.lock().await;
        (
            guard.refresh_token.clone().ok_or("No refresh token")?,
            guard.client_id.clone().ok_or("No client ID")?,
            guard.token_file_path.clone(),
        )
    };

    let resp = client
        .post("https://accounts.spotify.com/api/token")
        .form(&[
            ("grant_type", "refresh_token"),
            ("refresh_token", refresh_tok.as_str()),
            ("client_id", client_id.as_str()),
        ])
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !resp.status().is_success() {
        return Err("Gagal refresh token Spotify.".to_string());
    }

    let parsed: TokenResponse = resp.json().await.map_err(|e| e.to_string())?;
    let new_access = parsed.access_token.clone();
    let new_refresh = parsed.refresh_token.unwrap_or(refresh_tok);

    {
        let mut guard = auth.lock().await;
        guard.access_token = Some(new_access.clone());
        guard.refresh_token = Some(new_refresh.clone());
    }

    if let Some(path) = token_path {
        let file_obj = CompanionTokenFile {
            access_token: Some(new_access.clone()),
            refresh_token: Some(new_refresh),
            client_id: Some(client_id),
            expires_at: None,
        };
        if let Ok(json_str) = serde_json::to_string_pretty(&file_obj) {
            let _ = std::fs::write(path, json_str);
        }
    }

    Ok(new_access)
}

pub async fn fetch_queue(
    client: &reqwest::Client,
    auth: &SharedSpotifyAuth,
) -> Result<Vec<QueueTrack>, String> {
    let mut token = {
        let mut guard = auth.lock().await;
        if guard.access_token.is_none() {
            try_load_companion_tokens(&mut guard);
        }
        guard
            .access_token
            .clone()
            .ok_or_else(|| "NOT_CONNECTED".to_string())?
    };

    let mut resp = client
        .get("https://api.spotify.com/v1/me/player/queue")
        .bearer_auth(&token)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if resp.status().as_u16() == 401 {
        if let Ok(refreshed) = try_refresh_token(client, auth).await {
            token = refreshed;
            resp = client
                .get("https://api.spotify.com/v1/me/player/queue")
                .bearer_auth(&token)
                .send()
                .await
                .map_err(|e| e.to_string())?;
        } else {
            return Err("TOKEN_EXPIRED".to_string());
        }
    }

    if !resp.status().is_success() {
        return Err(format!("Spotify API error: {}", resp.status()));
    }

    let data: QueueApiResponse = resp.json().await.map_err(|e| e.to_string())?;
    let tracks = data
        .queue
        .into_iter()
        .take(12)
        .map(|t| {
            let title = t.name.unwrap_or_else(|| "Unknown".to_string());
            let artist = t
                .artists
                .unwrap_or_default()
                .into_iter()
                .filter_map(|a| a.name)
                .collect::<Vec<_>>()
                .join(", ");
            let album = t
                .album
                .as_ref()
                .and_then(|a| a.name.clone())
                .unwrap_or_default();
            let cover_url = t
                .album
                .and_then(|a| a.images)
                .and_then(|imgs| imgs.last().or_else(|| imgs.first()).map(|i| i.url.clone()));
            QueueTrack {
                title,
                artist,
                album,
                cover_url,
            }
        })
        .collect();

    Ok(tracks)
}
