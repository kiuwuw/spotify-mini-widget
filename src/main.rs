#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod audio;
mod lyrics;
mod smtc;
mod spotify_queue;

use lyrics::{LyricsCache, LyricsResult};
use smtc::PlayerState;
use spotify_queue::{QueueTrack, SharedSpotifyAuth, SpotifyAuthState};
use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, OnceLock};
use std::time::Duration;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{Emitter, Manager, State};
use tokio::sync::Mutex;

#[cfg(target_os = "windows")]
use window_vibrancy::{apply_acrylic, apply_blur, clear_acrylic, clear_blur};
#[cfg(target_os = "windows")]
use windows::Win32::Foundation::{CloseHandle, BOOL, HWND, LPARAM};
#[cfg(target_os = "windows")]
use windows::Win32::Graphics::Dwm::{
    DwmSetWindowAttribute, DWMWA_BORDER_COLOR, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND,
};
#[cfg(target_os = "windows")]
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
#[cfg(target_os = "windows")]
use windows::Win32::UI::Input::KeyboardAndMouse::{
    RegisterHotKey, MOD_ALT, MOD_NOREPEAT, MOD_SHIFT,
};
#[cfg(target_os = "windows")]
use windows::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetClassNameW, GetMessageW, GetWindow, GetWindowTextLengthW,
    GetWindowThreadProcessId, IsWindowVisible, SetForegroundWindow, SetWindowPos, ShowWindow,
    GW_OWNER, MSG, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOZORDER, SW_HIDE, SW_RESTORE, SW_SHOW,
    WM_HOTKEY,
};

struct AppState {
    http: reqwest::Client,
    lyrics_cache: LyricsCache,
    ghost_mode: Arc<AtomicBool>,
    anim_gen: Arc<AtomicU64>,
    spotify_auth: SharedSpotifyAuth,
    hidden_spotify_hwnds: Arc<std::sync::Mutex<Vec<isize>>>,
}

static TRAY_THEME_ITEMS: OnceLock<Vec<(&'static str, CheckMenuItem<tauri::Wry>)>> = OnceLock::new();

fn update_tray_theme_checks(active_style: &str) {
    if let Some(items) = TRAY_THEME_ITEMS.get() {
        for (style_id, item) in items {
            let _ = item.set_checked(*style_id == active_style);
        }
    }
}

#[tauri::command]
async fn get_player_state() -> Result<PlayerState, String> {
    tokio::task::spawn_blocking(|| {
        let mut key = String::new();
        let mut thumb = None;
        smtc::get_spotify_state(&mut key, &mut thumb)
    })
    .await
    .map_err(|e| e.to_string())
}

#[tauri::command]
async fn control_playback(action: String, position_ms: Option<u64>) -> Result<(), String> {
    tokio::task::spawn_blocking(move || smtc::control_spotify(&action, position_ms))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn fetch_lyrics(
    state: State<'_, AppState>,
    artist: String,
    title: String,
    album: String,
    duration_ms: u64,
) -> Result<LyricsResult, String> {
    Ok(lyrics::fetch_lyrics(
        &state.http,
        &state.lyrics_cache,
        &artist,
        &title,
        &album,
        duration_ms,
    )
    .await)
}

#[tauri::command]
async fn set_always_on_top(window: tauri::Window, on_top: bool) -> Result<(), String> {
    window.set_always_on_top(on_top).map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_fullscreen_mode(
    state: State<'_, AppState>,
    window: tauri::Window,
    fullscreen: bool,
) -> Result<(), String> {
    state.anim_gen.fetch_add(1, Ordering::SeqCst);
    #[cfg(target_os = "windows")]
    if fullscreen {
        if let Ok(hwnd_raw) = window.hwnd() {
            unsafe {
                let pref = windows::Win32::Graphics::Dwm::DWMWCP_DONOTROUND;
                let _ = DwmSetWindowAttribute(
                    HWND(hwnd_raw.0),
                    DWMWA_WINDOW_CORNER_PREFERENCE,
                    &pref as *const _ as *const _,
                    std::mem::size_of_val(&pref) as u32,
                );
            }
        }
        if let Ok(Some(monitor)) = window.current_monitor() {
            let mpos = monitor.position();
            let msize = monitor.size();
            let _ = window.set_position(tauri::Position::Physical(tauri::PhysicalPosition::new(
                mpos.x, mpos.y,
            )));
            let _ = window.set_size(tauri::Size::Physical(tauri::PhysicalSize::new(
                msize.width,
                msize.height,
            )));
        }
    }
    let _ = window.set_fullscreen(fullscreen);
    Ok(())
}

#[tauri::command]
async fn set_window_compact(
    window: tauri::Window,
    compact: bool,
    extra_height: Option<f64>,
) -> Result<(), String> {
    let current_width = window
        .inner_size()
        .ok()
        .map(|s| s.width as f64 / window.scale_factor().unwrap_or(1.0))
        .unwrap_or(400.0)
        .max(320.0);

    let extra = extra_height.unwrap_or(0.0);
    let size = if compact {
        tauri::LogicalSize::new(current_width, 178.0 + extra)
    } else {
        tauri::LogicalSize::new(current_width, 540.0 + extra)
    };
    window.set_size(size).map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_ghost_mode(
    state: State<'_, AppState>,
    window: tauri::Window,
    enabled: bool,
) -> Result<(), String> {
    state.ghost_mode.store(enabled, Ordering::Relaxed);
    window
        .set_ignore_cursor_events(enabled)
        .map_err(|e| e.to_string())?;
    let _ = window.emit("ghost-mode-changed", enabled);
    Ok(())
}

#[tauri::command]
async fn restore_window_bounds(
    window: tauri::Window,
    x: i32,
    y: i32,
    width: u32,
    height: u32,
) -> Result<(), String> {
    if width >= 280 && height >= 150 {
        let _ = window.set_size(tauri::PhysicalSize::new(width, height));
    }
    // Guard against off-screen positions
    if x > -2000 && x < 8000 && y > -2000 && y < 5000 {
        let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
    }
    Ok(())
}

#[tauri::command]
async fn get_window_bounds(window: tauri::Window) -> Result<(i32, i32, u32, u32), String> {
    let pos = window.outer_position().map_err(|e| e.to_string())?;
    let size = window.inner_size().map_err(|e| e.to_string())?;
    Ok((pos.x, pos.y, size.width, size.height))
}

/// Cubic Bezier evaluation for smooth After Effects-style motion curves.
fn cubic_bezier_sample(t: f64, p1x: f64, p1y: f64, p2x: f64, p2y: f64) -> f64 {
    // Approximate x(u) = t using Newton-Raphson then return y(u)
    let mut u = t;
    for _ in 0..5 {
        let inv = 1.0 - u;
        let x = 3.0 * inv * inv * u * p1x + 3.0 * inv * u * u * p2x + u * u * u;
        let dx = 3.0 * inv * inv * p1x + 6.0 * inv * u * (p2x - p1x) + 3.0 * u * u * (1.0 - p2x);
        if dx.abs() < 1e-5 {
            break;
        }
        u = (u - (x - t) / dx).clamp(0.0, 1.0);
    }
    let inv = 1.0 - u;
    3.0 * inv * inv * u * p1y + 3.0 * inv * u * u * p2y + u * u * u
}

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

#[tauri::command]
async fn ensure_spotify_running() -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        let check = std::process::Command::new("powershell")
            .args([
                "-NoProfile",
                "-Command",
                "if (Get-Process Spotify -ErrorAction SilentlyContinue) { 'RUNNING' } else { 'STOPPED' }",
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
            .map_err(|e| e.to_string())?;

        let stdout = String::from_utf8_lossy(&check.stdout);
        if stdout.contains("RUNNING") {
            return Ok(false);
        }

        // 1. Standard desktop installer path (%APPDATA%\Spotify\Spotify.exe)
        if let Ok(appdata) = std::env::var("APPDATA") {
            let exe_path = std::path::PathBuf::from(appdata)
                .join("Spotify")
                .join("Spotify.exe");
            if exe_path.exists() {
                let _ = std::process::Command::new(exe_path)
                    .arg("--minimized")
                    .spawn();
                return Ok(true);
            }
        }

        // 2. Microsoft Store Spotify UWP app
        let _ = std::process::Command::new("explorer.exe")
            .arg(r"shell:AppsFolder\SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify")
            .spawn();
        return Ok(true);
    }
    #[cfg(not(target_os = "windows"))]
    Ok(false)
}

#[tauri::command]
async fn connect_spotify_queue(state: State<'_, AppState>, client_id: String) -> Result<String, String> {
    spotify_queue::start_oauth_pkce(state.http.clone(), state.spotify_auth.clone(), client_id).await
}

#[tauri::command]
async fn get_spotify_queue(state: State<'_, AppState>) -> Result<Vec<QueueTrack>, String> {
    spotify_queue::fetch_queue(&state.http, &state.spotify_auth).await
}

#[tauri::command]
async fn get_system_fonts() -> Result<Vec<String>, String> {
    #[cfg(target_os = "windows")]
    {
        use std::collections::BTreeSet;
        use std::ffi::OsString;
        use std::os::windows::ffi::OsStringExt;
        use windows::Win32::Graphics::Gdi::{
            EnumFontFamiliesExW, GetDC, ReleaseDC, DEFAULT_CHARSET, ENUMLOGFONTEXW, LOGFONTW,
            TEXTMETRICW,
        };

        unsafe extern "system" fn enum_proc(
            lpelfe: *const LOGFONTW,
            _lpntme: *const TEXTMETRICW,
            _font_type: u32,
            lparam: windows::Win32::Foundation::LPARAM,
        ) -> i32 {
            if lpelfe.is_null() || lparam.0 == 0 {
                return 1;
            }
            let ex = &*(lpelfe as *const ENUMLOGFONTEXW);
            let face = &ex.elfLogFont.lfFaceName;
            let len = face.iter().position(|&c| c == 0).unwrap_or(face.len());
            if len > 0 {
                let name = OsString::from_wide(&face[..len]).to_string_lossy().into_owned();
                if !name.starts_with('@') && !name.is_empty() {
                    let set = &mut *(lparam.0 as *mut BTreeSet<String>);
                    set.insert(name);
                }
            }
            1
        }

        let mut fonts = BTreeSet::new();
        unsafe {
            let hdc = GetDC(HWND::default());
            if !hdc.is_invalid() {
                let mut lf = LOGFONTW::default();
                lf.lfCharSet = DEFAULT_CHARSET;
                let ptr = &mut fonts as *mut BTreeSet<String> as isize;
                EnumFontFamiliesExW(
                    hdc,
                    &lf,
                    Some(enum_proc),
                    windows::Win32::Foundation::LPARAM(ptr),
                    0,
                );
                ReleaseDC(HWND::default(), hdc);
            }
        }
        Ok(fonts.into_iter().collect())
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(vec![])
    }
}

#[tauri::command]
async fn set_notch_layout(
    state: State<'_, AppState>,
    window: tauri::Window,
    anchor: String,
    width: f64,
    height: f64,
    is_expanded: bool,
    animate: Option<bool>,
    spring: Option<bool>,
    island_shape: Option<String>,
) -> Result<(), String> {
    let my_gen = state.anim_gen.fetch_add(1, Ordering::SeqCst) + 1;
    let scale = window.scale_factor().unwrap_or(1.0);
    let is_island = island_shape.as_deref() == Some("island");
    let target_w = (width * scale).round() as i32;
    let target_h = (height * scale).round() as i32;

    #[cfg(target_os = "windows")]
    if let Ok(hwnd_raw) = window.hwnd() {
        unsafe {
            let corner_pref = DWMWCP_ROUND;
            let _ = DwmSetWindowAttribute(
                HWND(hwnd_raw.0),
                DWMWA_WINDOW_CORNER_PREFERENCE,
                &corner_pref as *const _ as *const _,
                std::mem::size_of_val(&corner_pref) as u32,
            );
            let no_border: u32 = 0xFFFFFFFE; // DWMWA_COLOR_NONE
            let _ = DwmSetWindowAttribute(
                HWND(hwnd_raw.0),
                DWMWA_BORDER_COLOR,
                &no_border as *const _ as *const _,
                std::mem::size_of_val(&no_border) as u32,
            );
        }
    }

    let start_size = window
        .inner_size()
        .map(|s| (s.width as i32, s.height as i32))
        .unwrap_or((target_w, target_h));
    let start_pos = window
        .outer_position()
        .map(|p| (p.x, p.y))
        .unwrap_or((0, 0));

    let (target_x, target_y) = if anchor == "free" {
        start_pos
    } else if let Ok(Some(monitor)) = window.current_monitor() {
        let mpos = monitor.position();
        let msize = monitor.size();
        let margin = (10.0 * scale).round() as i32;
        let taskbar_h = (50.0 * scale).round() as i32;
        let top_notch_y = if is_island {
            mpos.y + (8.0 * scale).round() as i32
        } else {
            mpos.y
        };

        match anchor.as_str() {
            "top-center" => (mpos.x + (msize.width as i32 - target_w) / 2, top_notch_y),
            "top-left" => (mpos.x + margin, top_notch_y),
            "top-right" => (mpos.x + msize.width as i32 - target_w - margin, top_notch_y),
            "bottom-left" => {
                let y_pos = if is_expanded {
                    mpos.y + msize.height as i32 - target_h - taskbar_h
                } else {
                    mpos.y + msize.height as i32 - target_h - (4.0 * scale).round() as i32
                };
                (mpos.x + margin, y_pos)
            }
            "bottom-right" => {
                let y_pos = if is_expanded {
                    mpos.y + msize.height as i32 - target_h - taskbar_h
                } else {
                    mpos.y + msize.height as i32 - target_h - (4.0 * scale).round() as i32
                };
                (mpos.x + msize.width as i32 - target_w - margin, y_pos)
            }
            _ => start_pos,
        }
    } else {
        start_pos
    };

    let should_animate = animate.unwrap_or(true);
    let use_spring = spring.unwrap_or(true);

    if !should_animate {
        let _ = window.set_size(tauri::PhysicalSize::new(target_w.max(1) as u32, target_h.max(1) as u32));
        if anchor != "free" {
            let _ = window.set_position(tauri::PhysicalPosition::new(target_x, target_y));
        }
        return Ok(());
    }

    let steps = 12;
    let step_delay = Duration::from_millis(11);
    #[cfg(target_os = "windows")]
    let hwnd_raw_opt = window.hwnd().ok().map(|h| h.0 as isize);

    for i in 1..=steps {
        if state.anim_gen.load(Ordering::SeqCst) != my_gen {
            return Ok(());
        }
        let t = i as f64 / steps as f64;
        // After Effects-style curve: gentle overshoot or smooth Easy Ease Out
        let ease = if use_spring {
            cubic_bezier_sample(t, 0.22, 1.18, 0.36, 1.0)
        } else {
            cubic_bezier_sample(t, 0.22, 1.0, 0.36, 1.0)
        };

        let cur_w = (start_size.0 as f64 + (target_w - start_size.0) as f64 * ease)
            .round()
            .max(180.0) as i32;
        let cur_h = (start_size.1 as f64 + (target_h - start_size.1) as f64 * ease)
            .round()
            .max(36.0) as i32;
        let cur_x = (start_pos.0 as f64 + (target_x - start_pos.0) as f64 * ease).round() as i32;
        let cur_y = (start_pos.1 as f64 + (target_y - start_pos.1) as f64 * ease).round() as i32;

        #[cfg(target_os = "windows")]
        if let Some(raw) = hwnd_raw_opt {
            let flags = if anchor == "free" {
                SWP_NOZORDER | SWP_NOACTIVATE | SWP_NOMOVE
            } else {
                SWP_NOZORDER | SWP_NOACTIVATE
            };
            unsafe {
                let _ = SetWindowPos(HWND(raw as *mut _), None, cur_x, cur_y, cur_w, cur_h, flags);
            }
        }
        #[cfg(not(target_os = "windows"))]
        {
            let _ = window.set_size(tauri::PhysicalSize::new(cur_w as u32, cur_h as u32));
            if anchor != "free" {
                let _ = window.set_position(tauri::PhysicalPosition::new(cur_x, cur_y));
            }
        }

        if i < steps {
            tokio::time::sleep(step_delay).await;
        }
    }

    Ok(())
}

#[tauri::command]
async fn set_frosted_effect(
    window: tauri::Window,
    mode: String,
    r: u8,
    g: u8,
    b: u8,
    alpha: u8,
) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let _ = clear_acrylic(&window);
        let _ = clear_blur(&window);
        match mode.as_str() {
            "acrylic" => {
                apply_acrylic(&window, Some((r, g, b, alpha))).map_err(|e| e.to_string())?;
            }
            "blur" => {
                apply_blur(&window, Some((r, g, b, alpha))).map_err(|e| e.to_string())?;
            }
            "texture" | "webgl" => {
                let tex_alpha = alpha.min(165);
                apply_acrylic(&window, Some((r, g, b, tex_alpha))).map_err(|e| e.to_string())?;
            }
            _ => {}
        }
    }
    Ok(())
}

#[tauri::command]
async fn get_spotify_mute() -> Result<bool, String> {
    audio::get_spotify_muted()
}

#[tauri::command]
async fn toggle_spotify_mute() -> Result<bool, String> {
    audio::toggle_spotify_muted()
}

#[tauri::command]
async fn get_spotify_volume() -> Result<(u8, bool), String> {
    audio::get_spotify_volume()
}

#[tauri::command]
async fn set_spotify_volume(volume: u8) -> Result<u8, String> {
    audio::set_spotify_volume(volume)
}

#[cfg(target_os = "windows")]
fn run_hidden_shutdown(args: &[&str]) -> Result<(), String> {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    let output = std::process::Command::new("shutdown")
        .args(args)
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| format!("Gagal menjalankan shutdown.exe: {e}"))?;
    if output.status.success() {
        Ok(())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        Err(if stderr.is_empty() {
            format!("Exit code: {:?}", output.status.code())
        } else {
            stderr
        })
    }
}

#[tauri::command]
async fn schedule_sleep_shutdown(seconds: u64) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let clamped = seconds.max(5);
        let _ = run_hidden_shutdown(&["/a"]);
        let sec_str = clamped.to_string();
        run_hidden_shutdown(&["/s", "/t", &sec_str])
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = seconds;
        Err("Shutdown timer hanya tersedia di Windows".to_string())
    }
}

#[tauri::command]
async fn cancel_sleep_shutdown() -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let _ = run_hidden_shutdown(&["/a"]);
        Ok(())
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(())
    }
}

#[cfg(target_os = "windows")]
fn find_spotify_main_windows() -> Vec<(isize, bool)> {
    struct SearchCtx {
        found: Vec<(isize, bool)>,
    }

    unsafe extern "system" fn enum_proc(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let ctx = &mut *(lparam.0 as *mut SearchCtx);

        // Only top-level unowned windows with a title and Chromium widget class
        if let Ok(owner) = GetWindow(hwnd, GW_OWNER) {
            if !owner.0.is_null() {
                return BOOL(1);
            }
        }
        if GetWindowTextLengthW(hwnd) == 0 {
            return BOOL(1);
        }

        let mut class_buf = [0u16; 64];
        let class_len = GetClassNameW(hwnd, &mut class_buf);
        if class_len <= 0 {
            return BOOL(1);
        }
        let class_name = String::from_utf16_lossy(&class_buf[..class_len as usize]);
        if !class_name.starts_with("Chrome_WidgetWin_") {
            return BOOL(1);
        }

        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 {
            return BOOL(1);
        }

        if let Ok(proc_handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
            let mut path_buf = [0u16; 512];
            let mut len = path_buf.len() as u32;
            let ok = QueryFullProcessImageNameW(
                proc_handle,
                PROCESS_NAME_WIN32,
                windows::core::PWSTR(path_buf.as_mut_ptr()),
                &mut len,
            );
            let _ = CloseHandle(proc_handle);
            if ok.is_ok() && len > 0 {
                let exe = String::from_utf16_lossy(&path_buf[..len as usize]).to_lowercase();
                if exe.ends_with("\\spotify.exe") {
                    let visible = IsWindowVisible(hwnd).as_bool();
                    ctx.found.push((hwnd.0 as isize, visible));
                }
            }
        }
        BOOL(1)
    }

    let mut ctx = SearchCtx { found: Vec::new() };
    unsafe {
        let _ = EnumWindows(Some(enum_proc), LPARAM(&mut ctx as *mut _ as isize));
    }
    ctx.found
}

fn toggle_spotify_tray_windows(hidden_store: &Arc<std::sync::Mutex<Vec<isize>>>) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        let windows = find_spotify_main_windows();
        let visible_hwnds: Vec<isize> = windows
            .iter()
            .filter(|(_, vis)| *vis)
            .map(|(h, _)| *h)
            .collect();

        if !visible_hwnds.is_empty() {
            unsafe {
                for &raw in &visible_hwnds {
                    let _ = ShowWindow(HWND(raw as *mut _), SW_HIDE);
                }
            }
            if let Ok(mut guard) = hidden_store.lock() {
                *guard = visible_hwnds;
            }
            return Ok(true);
        }

        // Restore previously hidden HWNDs or any hidden Spotify main window
        let mut to_restore: Vec<isize> = hidden_store
            .lock()
            .map(|mut g| std::mem::take(&mut *g))
            .unwrap_or_default();
        if to_restore.is_empty() {
            to_restore = windows.into_iter().map(|(h, _)| h).collect();
        }
        if to_restore.is_empty() {
            return Err("Jendela Spotify Desktop tidak ditemukan".to_string());
        }
        unsafe {
            for &raw in &to_restore {
                let hwnd = HWND(raw as *mut _);
                let _ = ShowWindow(hwnd, SW_SHOW);
                let _ = ShowWindow(hwnd, SW_RESTORE);
                let _ = SetForegroundWindow(hwnd);
            }
        }
        Ok(false)
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = hidden_store;
        Err("Hanya tersedia di Windows".to_string())
    }
}

#[tauri::command]
async fn toggle_spotify_to_tray(state: State<'_, AppState>) -> Result<bool, String> {
    let store = state.hidden_spotify_hwnds.clone();
    tokio::task::spawn_blocking(move || toggle_spotify_tray_windows(&store))
        .await
        .map_err(|e| format!("Task gagal: {e}"))?
}

#[tauri::command]
async fn get_spotify_tray_state(state: State<'_, AppState>) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        let store = state.hidden_spotify_hwnds.clone();
        tokio::task::spawn_blocking(move || {
            let windows = find_spotify_main_windows();
            if windows.iter().any(|(_, vis)| *vis) {
                return false;
            }
            if !windows.is_empty() {
                return true;
            }
            store.lock().map(|g| !g.is_empty()).unwrap_or(false)
        })
        .await
        .map_err(|e| format!("Task gagal: {e}"))
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = state;
        Ok(false)
    }
}

#[tauri::command]
fn sync_tray_theme(style: String) {
    update_tray_theme_checks(&style);
}

#[tauri::command]
async fn open_shutdown_timer_app() -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let exe_path = r"d:\Projekan Ai\shutdown-timer\target\release\shutdown-timer.exe";
        if !std::path::Path::new(exe_path).exists() {
            return Err("shutdown-timer.exe tidak ditemukan".to_string());
        }
        std::process::Command::new(exe_path)
            .spawn()
            .map_err(|e| format!("Gagal membuka shutdown-timer.exe: {e}"))?;
        Ok(())
    }
    #[cfg(not(target_os = "windows"))]
    {
        Err("Hanya tersedia di Windows".to_string())
    }
}

fn main() {
    let http = reqwest::Client::builder()
        .timeout(Duration::from_secs(20))
        .build()
        .expect("Failed to build HTTP client");

    let ghost_mode = Arc::new(AtomicBool::new(false));

    let app_state = AppState {
        http,
        lyrics_cache: Arc::new(Mutex::new(HashMap::new())),
        ghost_mode: ghost_mode.clone(),
        anim_gen: Arc::new(AtomicU64::new(0)),
        spotify_auth: Arc::new(Mutex::new(SpotifyAuthState::default())),
        hidden_spotify_hwnds: Arc::new(std::sync::Mutex::new(Vec::new())),
    };

    let tray_hidden_store = app_state.hidden_spotify_hwnds.clone();

    tauri::Builder::default()
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            get_player_state,
            control_playback,
            fetch_lyrics,
            set_always_on_top,
            set_fullscreen_mode,
            set_window_compact,
            set_ghost_mode,
            restore_window_bounds,
            get_window_bounds,
            set_notch_layout,
            get_system_fonts,
            set_frosted_effect,
            connect_spotify_queue,
            get_spotify_queue,
            ensure_spotify_running,
            get_spotify_mute,
            toggle_spotify_mute,
            get_spotify_volume,
            set_spotify_volume,
            schedule_sleep_shutdown,
            cancel_sleep_shutdown,
            open_shutdown_timer_app,
            toggle_spotify_to_tray,
            get_spotify_tray_state,
            sync_tray_theme,
        ])
        .setup(move |app| {
            #[cfg(target_os = "windows")]
            if let Some(win) = app.get_webview_window("main") {
                let _ = apply_acrylic(&win, Some((18, 18, 18, 180)));
                if let Ok(hwnd_raw) = win.hwnd() {
                    unsafe {
                        let pref = DWMWCP_ROUND;
                        let _ = DwmSetWindowAttribute(
                            HWND(hwnd_raw.0),
                            DWMWA_WINDOW_CORNER_PREFERENCE,
                            &pref as *const _ as *const _,
                            std::mem::size_of_val(&pref) as u32,
                        );
                        let no_border: u32 = 0xFFFFFFFE; // DWMWA_COLOR_NONE
                        let _ = DwmSetWindowAttribute(
                            HWND(hwnd_raw.0),
                            DWMWA_BORDER_COLOR,
                            &no_border as *const _ as *const _,
                            std::mem::size_of_val(&no_border) as u32,
                        );
                    }
                }
            }

            // Lightweight Windows System Tray Icon (Show/Hide, Spotify to Tray, Theme, Mute, Quit)
            let show_item = MenuItem::with_id(app, "show_hide", "Show / Hide Widget", true, None::<&str>)?;
            let spotify_tray_item = MenuItem::with_id(
                app,
                "spotify_to_tray",
                "Spotify ke Tray / Tampilkan",
                true,
                None::<&str>,
            )?;
            let mute_item = MenuItem::with_id(app, "mute_spotify", "Mute / Unmute Spotify (Alt+Shift+M)", true, None::<&str>)?;

            let theme_spotify = CheckMenuItem::with_id(app, "theme_spotify", "Spotify (Green)", true, true, None::<&str>)?;
            let theme_apple = CheckMenuItem::with_id(app, "theme_apple", "Apple Music (Red)", true, false, None::<&str>)?;
            let theme_blue = CheckMenuItem::with_id(app, "theme_blue", "Windows 11 (Blue)", true, false, None::<&str>)?;
            let theme_color = CheckMenuItem::with_id(app, "theme_color", "Color (Dynamic)", true, false, None::<&str>)?;
            let theme_yellowing = CheckMenuItem::with_id(app, "theme_yellowing", "Yellowing (Warm)", true, false, None::<&str>)?;
            let _ = TRAY_THEME_ITEMS.set(vec![
                ("spotify", theme_spotify.clone()),
                ("apple", theme_apple.clone()),
                ("blue", theme_blue.clone()),
                ("color", theme_color.clone()),
                ("yellowing", theme_yellowing.clone()),
            ]);
            let theme_submenu = Submenu::with_items(
                app,
                "Tema Widget",
                true,
                &[
                    &theme_spotify,
                    &theme_apple,
                    &theme_blue,
                    &theme_color,
                    &theme_yellowing,
                ],
            )?;

            let sep = PredefinedMenuItem::separator(app)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let tray_menu = Menu::with_items(
                app,
                &[
                    &show_item,
                    &spotify_tray_item,
                    &mute_item,
                    &theme_submenu,
                    &sep,
                    &quit_item,
                ],
            )?;

            let tray_icon = tauri::image::Image::new_owned(
                include_bytes!("../icons/tray_64.rgba").to_vec(),
                64,
                64,
            );
            let tray_builder = TrayIconBuilder::new()
                .icon(tray_icon)
                .menu(&tray_menu)
                .tooltip("Spotify Mini Widget")
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "show_hide" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let visible = win.is_visible().unwrap_or(true);
                            if visible {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                                let _ = win.set_focus();
                            }
                        }
                    }
                    "spotify_to_tray" => {
                        if let Ok(hidden) = toggle_spotify_tray_windows(&tray_hidden_store) {
                            if let Some(win) = app.get_webview_window("main") {
                                let _ = win.emit("spotify-tray-changed", hidden);
                            }
                        }
                    }
                    "mute_spotify" => {
                        if let Ok(muted) = audio::toggle_spotify_muted() {
                            if let Some(win) = app.get_webview_window("main") {
                                let _ = win.emit("spotify-mute-changed", muted);
                            }
                        }
                    }
                    id if id.starts_with("theme_") => {
                        let style = id.trim_start_matches("theme_");
                        update_tray_theme_checks(style);
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.emit("tray-set-style", style);
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(win) = app.get_webview_window("main") {
                            let visible = win.is_visible().unwrap_or(true);
                            if visible {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                                let _ = win.set_focus();
                            }
                        }
                    }
                });
            let _tray = tray_builder.build(app)?;

            // SMTC background polling thread
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                let mut last_track_key = String::new();
                let mut cached_thumb: Option<String> = None;

                loop {
                    let state = smtc::get_spotify_state(&mut last_track_key, &mut cached_thumb);
                    if let Some(win) = handle.get_webview_window("main") {
                        let _ = win.emit("player-state", &state);
                    }
                    std::thread::sleep(Duration::from_millis(300));
                }
            });

            // Windows Global Hotkeys thread:
            // Alt+Shift+L -> Toggle Show/Hide widget
            // Alt+Shift+G -> Toggle Ghost Mode (Click-Through)
            // Alt+Shift+M -> Toggle Mute/Unmute Spotify
            #[cfg(target_os = "windows")]
            {
                let hk_handle = app.handle().clone();
                let hk_ghost = ghost_mode.clone();
                std::thread::spawn(move || unsafe {
                    const HK_TOGGLE_VISIBLE: i32 = 1;
                    const HK_TOGGLE_GHOST: i32 = 2;
                    const HK_TOGGLE_MUTE: i32 = 3;
                    let mods = MOD_ALT | MOD_SHIFT | MOD_NOREPEAT;
                    let _ = RegisterHotKey(HWND::default(), HK_TOGGLE_VISIBLE, mods, b'L' as u32);
                    let _ = RegisterHotKey(HWND::default(), HK_TOGGLE_GHOST, mods, b'G' as u32);
                    let _ = RegisterHotKey(HWND::default(), HK_TOGGLE_MUTE, mods, b'M' as u32);

                    let mut msg = MSG::default();
                    while GetMessageW(&mut msg, HWND::default(), 0, 0).as_bool() {
                        if msg.message == WM_HOTKEY {
                            if let Some(win) = hk_handle.get_webview_window("main") {
                                match msg.wParam.0 as i32 {
                                    HK_TOGGLE_VISIBLE => {
                                        let visible = win.is_visible().unwrap_or(true);
                                        if visible {
                                            let _ = win.hide();
                                        } else {
                                            let _ = win.show();
                                        }
                                    }
                                    HK_TOGGLE_GHOST => {
                                        let next = !hk_ghost.load(Ordering::Relaxed);
                                        hk_ghost.store(next, Ordering::Relaxed);
                                        let _ = win.set_ignore_cursor_events(next);
                                        let _ = win.emit("ghost-mode-changed", next);
                                    }
                                    HK_TOGGLE_MUTE => {
                                        if let Ok(muted) = audio::toggle_spotify_muted() {
                                            let _ = win.emit("spotify-mute-changed", muted);
                                        }
                                    }
                                    _ => {}
                                }
                            }
                        }
                    }
                });
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
