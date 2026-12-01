#[cfg(target_os = "windows")]
mod win_capture {
    use windows::Win32::Foundation::{HWND, RECT};
    use windows::Win32::Graphics::Gdi::{
        BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DeleteDC, DeleteObject, GetDC,
        GetDIBits, ReleaseDC, SelectObject, SetStretchBltMode, StretchBlt, BITMAPINFO,
        BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS, HALFTONE, SRCCOPY,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        GetWindowRect, SetWindowDisplayAffinity, WDA_EXCLUDEFROMCAPTURE, WDA_NONE,
    };

    pub fn set_exclude_from_capture(hwnd_val: isize, exclude: bool) {
        unsafe {
            let hwnd = HWND(hwnd_val as *mut _);
            let affinity = if exclude {
                WDA_EXCLUDEFROMCAPTURE
            } else {
                WDA_NONE
            };
            let _ = SetWindowDisplayAffinity(hwnd, affinity);
        }
    }

    /// Captures the screen region directly behind `hwnd` as RGBA bytes,
    /// prefixed with 4-byte little-endian width (u16) and height (u16).
    pub fn capture_behind(hwnd_val: isize, max_dim: i32) -> Result<Vec<u8>, String> {
        unsafe {
            let hwnd = HWND(hwnd_val as *mut _);
            let mut rect = RECT::default();
            GetWindowRect(hwnd, &mut rect)
                .map_err(|e| format!("GetWindowRect failed: {e}"))?;

            let src_w = (rect.right - rect.left).max(1);
            let src_h = (rect.bottom - rect.top).max(1);

            let scale = if src_w > max_dim || src_h > max_dim {
                (max_dim as f32) / (src_w.max(src_h) as f32)
            } else {
                1.0
            };
            let dst_w = ((src_w as f32 * scale).round() as i32).max(2);
            let dst_h = ((src_h as f32 * scale).round() as i32).max(2);

            let screen_dc = GetDC(HWND::default());
            if screen_dc.is_invalid() {
                return Err("GetDC failed".to_string());
            }

            let mem_dc = CreateCompatibleDC(screen_dc);
            if mem_dc.is_invalid() {
                ReleaseDC(HWND::default(), screen_dc);
                return Err("CreateCompatibleDC failed".to_string());
            }

            let bmp = CreateCompatibleBitmap(screen_dc, dst_w, dst_h);
            if bmp.is_invalid() {
                let _ = DeleteDC(mem_dc);
                ReleaseDC(HWND::default(), screen_dc);
                return Err("CreateCompatibleBitmap failed".to_string());
            }

            let old_obj = SelectObject(mem_dc, bmp);
            let ok = if dst_w == src_w && dst_h == src_h {
                BitBlt(
                    mem_dc,
                    0,
                    0,
                    dst_w,
                    dst_h,
                    screen_dc,
                    rect.left,
                    rect.top,
                    SRCCOPY,
                )
                .is_ok()
            } else {
                let _ = SetStretchBltMode(mem_dc, HALFTONE);
                StretchBlt(
                    mem_dc,
                    0,
                    0,
                    dst_w,
                    dst_h,
                    screen_dc,
                    rect.left,
                    rect.top,
                    src_w,
                    src_h,
                    SRCCOPY,
                )
                .as_bool()
            };

            let mut pixels = vec![0u8; (dst_w * dst_h * 4) as usize];
            if ok {
                let mut bmi = BITMAPINFO::default();
                bmi.bmiHeader.biSize = std::mem::size_of::<BITMAPINFOHEADER>() as u32;
                bmi.bmiHeader.biWidth = dst_w;
                bmi.bmiHeader.biHeight = -dst_h; // top-down
                bmi.bmiHeader.biPlanes = 1;
                bmi.bmiHeader.biBitCount = 32;
                bmi.bmiHeader.biCompression = BI_RGB.0;

                let lines = GetDIBits(
                    mem_dc,
                    bmp,
                    0,
                    dst_h as u32,
                    Some(pixels.as_mut_ptr() as *mut _),
                    &mut bmi,
                    DIB_RGB_COLORS,
                );
                if lines == 0 {
                    SelectObject(mem_dc, old_obj);
                    let _ = DeleteObject(bmp);
                    let _ = DeleteDC(mem_dc);
                    ReleaseDC(HWND::default(), screen_dc);
                    return Err("GetDIBits failed".to_string());
                }

                // Convert BGRA -> RGBA
                for chunk in pixels.chunks_exact_mut(4) {
                    chunk.swap(0, 2);
                    chunk[3] = 255;
                }
            }

            SelectObject(mem_dc, old_obj);
            let _ = DeleteObject(bmp);
            let _ = DeleteDC(mem_dc);
            ReleaseDC(HWND::default(), screen_dc);

            if !ok {
                return Err("BitBlt/StretchBlt failed".to_string());
            }

            let mut out = Vec::with_capacity(4 + pixels.len());
            out.extend_from_slice(&(dst_w as u16).to_le_bytes());
            out.extend_from_slice(&(dst_h as u16).to_le_bytes());
            out.extend_from_slice(&pixels);
            Ok(out)
        }
    }
}

#[cfg(target_os = "windows")]
pub fn set_exclude_from_capture(hwnd_val: isize, exclude: bool) {
    win_capture::set_exclude_from_capture(hwnd_val, exclude);
}

#[cfg(target_os = "windows")]
pub fn capture_behind(hwnd_val: isize, max_dim: i32) -> Result<Vec<u8>, String> {
    win_capture::capture_behind(hwnd_val, max_dim)
}

#[cfg(not(target_os = "windows"))]
pub fn set_exclude_from_capture(_hwnd_val: isize, _exclude: bool) {}

#[cfg(not(target_os = "windows"))]
pub fn capture_behind(_hwnd_val: isize, _max_dim: i32) -> Result<Vec<u8>, String> {
    Err("Only supported on Windows".to_string())
}
