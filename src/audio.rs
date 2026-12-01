#[cfg(target_os = "windows")]
mod win_audio {
    use std::ffi::OsString;
    use std::os::windows::ffi::OsStringExt;
    use windows::core::{Interface, PWSTR};
    use windows::Win32::Foundation::{CloseHandle, BOOL};
    use windows::Win32::Media::Audio::{
        eMultimedia, eRender, IAudioSessionControl2, IAudioSessionEnumerator,
        IAudioSessionManager2, IMMDeviceEnumerator, ISimpleAudioVolume, MMDeviceEnumerator,
    };
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_MULTITHREADED,
    };
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };

    fn is_spotify_pid(pid: u32) -> bool {
        if pid == 0 {
            return false;
        }
        unsafe {
            let Ok(handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else {
                return false;
            };
            let mut buf = [0u16; 260];
            let mut size = buf.len() as u32;
            let ok = QueryFullProcessImageNameW(
                handle,
                PROCESS_NAME_WIN32,
                PWSTR(buf.as_mut_ptr()),
                &mut size,
            )
            .is_ok();
            let _ = CloseHandle(handle);
            if !ok || size == 0 {
                return false;
            }
            let path = OsString::from_wide(&buf[..size as usize])
                .to_string_lossy()
                .to_lowercase();
            path.ends_with("\\spotify.exe") || path == "spotify.exe"
        }
    }

    fn with_spotify_volumes<F>(mut cb: F) -> Result<usize, String>
    where
        F: FnMut(&ISimpleAudioVolume),
    {
        unsafe {
            let hr = CoInitializeEx(None, COINIT_MULTITHREADED);
            let should_uninit = hr.is_ok();

            let res = (|| -> Result<usize, String> {
                let enumerator: IMMDeviceEnumerator =
                    CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)
                        .map_err(|e| format!("IMMDeviceEnumerator error: {e}"))?;
                let device = enumerator
                    .GetDefaultAudioEndpoint(eRender, eMultimedia)
                    .map_err(|e| format!("GetDefaultAudioEndpoint error: {e}"))?;
                let manager: IAudioSessionManager2 = device
                    .Activate(CLSCTX_ALL, None)
                    .map_err(|e| format!("IAudioSessionManager2 error: {e}"))?;
                let sessions: IAudioSessionEnumerator = manager
                    .GetSessionEnumerator()
                    .map_err(|e| format!("GetSessionEnumerator error: {e}"))?;
                let count = sessions
                    .GetCount()
                    .map_err(|e| format!("GetCount error: {e}"))?;

                let mut matched = 0usize;
                for i in 0..count {
                    let Ok(ctrl) = sessions.GetSession(i) else {
                        continue;
                    };
                    let Ok(ctrl2) = ctrl.cast::<IAudioSessionControl2>() else {
                        continue;
                    };
                    let Ok(pid) = ctrl2.GetProcessId() else {
                        continue;
                    };
                    if is_spotify_pid(pid) {
                        if let Ok(vol) = ctrl.cast::<ISimpleAudioVolume>() {
                            cb(&vol);
                            matched += 1;
                        }
                    }
                }
                Ok(matched)
            })();

            if should_uninit {
                CoUninitialize();
            }
            res
        }
    }

    pub fn get_muted() -> Result<bool, String> {
        let mut any_muted = false;
        with_spotify_volumes(|vol| unsafe {
            if let Ok(m) = vol.GetMute() {
                if m.as_bool() {
                    any_muted = true;
                }
            }
        })?;
        Ok(any_muted)
    }

    pub fn set_muted(muted: bool) -> Result<bool, String> {
        let count = with_spotify_volumes(|vol| unsafe {
            let _ = vol.SetMute(BOOL::from(muted), std::ptr::null());
        })?;
        if count == 0 {
            return Err("Session audio Spotify tidak ditemukan".to_string());
        }
        Ok(muted)
    }

    pub fn toggle_muted() -> Result<bool, String> {
        let current = get_muted().unwrap_or(false);
        set_muted(!current)
    }

    pub fn get_volume() -> Result<(u8, bool), String> {
        let mut vol_pct: u8 = 100;
        let mut muted = false;
        let count = with_spotify_volumes(|vol| unsafe {
            if let Ok(v) = vol.GetMasterVolume() {
                vol_pct = (v.clamp(0.0, 1.0) * 100.0).round() as u8;
            }
            if let Ok(m) = vol.GetMute() {
                if m.as_bool() {
                    muted = true;
                }
            }
        })?;
        if count == 0 {
            return Err("Session audio Spotify tidak ditemukan".to_string());
        }
        Ok((vol_pct, muted))
    }

    pub fn set_volume(volume_pct: u8) -> Result<u8, String> {
        let clamped = volume_pct.min(100);
        let level = (clamped as f32) / 100.0;
        let count = with_spotify_volumes(|vol| unsafe {
            let _ = vol.SetMasterVolume(level, std::ptr::null());
            if clamped > 0 {
                let _ = vol.SetMute(BOOL::from(false), std::ptr::null());
            }
        })?;
        if count == 0 {
            return Err("Session audio Spotify tidak ditemukan".to_string());
        }
        Ok(clamped)
    }
}

#[cfg(target_os = "windows")]
pub fn get_spotify_muted() -> Result<bool, String> {
    win_audio::get_muted()
}

#[cfg(target_os = "windows")]
pub fn toggle_spotify_muted() -> Result<bool, String> {
    win_audio::toggle_muted()
}

#[cfg(target_os = "windows")]
pub fn get_spotify_volume() -> Result<(u8, bool), String> {
    win_audio::get_volume()
}

#[cfg(target_os = "windows")]
pub fn set_spotify_volume(volume: u8) -> Result<u8, String> {
    win_audio::set_volume(volume)
}

#[cfg(not(target_os = "windows"))]
pub fn get_spotify_muted() -> Result<bool, String> {
    Ok(false)
}

#[cfg(not(target_os = "windows"))]
pub fn toggle_spotify_muted() -> Result<bool, String> {
    Ok(false)
}

#[cfg(not(target_os = "windows"))]
pub fn get_spotify_volume() -> Result<(u8, bool), String> {
    Ok((100, false))
}

#[cfg(not(target_os = "windows"))]
pub fn set_spotify_volume(volume: u8) -> Result<u8, String> {
    Ok(volume.min(100))
}
