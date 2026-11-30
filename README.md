# Spotify Mini Widget

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## 🇬🇧 English

A lightweight, always-on-top Spotify mini player and queue/lyrics widget for Windows, built with **Tauri (Rust)** and **Vanilla JS/CSS**.

> [!IMPORTANT]
> **Requirements & Disclaimer**
> - **Spotify Premium Required:** Controlling playback and managing the Spotify queue via the Spotify Web API requires an active **Spotify Premium** account.
> - **Spotify Developer API (Client ID) Required:** You must create your own free app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) to obtain a **Client ID** and paste it into the widget's settings.
> - **Windows Only (SMTC):** System media controls and track metadata integration use Windows System Media Transport Controls (SMTC).

### Features
- **Compact Mini Player:** Clean, frameless desktop widget with album art, track info, and playback controls.
- **Queue Management:** View and interact with your Spotify playback queue via the Spotify Web API.
- **Lyrics Support:** Built-in lyrics fetching and display.
- **OAuth PKCE Authentication:** Secure login flow using your own Spotify Client ID (no Client Secret required).

### Setup & Usage

#### 1. Create a Spotify Developer App
1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
3. Fill in the app name and description, then set the **Redirect URI** to:
   ```text
   http://127.0.0.1:8888/callback
   ```
   *(Check the app's OAuth settings if you use a custom port.)*
4. Save the app and copy your **Client ID**.

#### 2. Build & Run Locally
Make sure you have [Rust](https://www.rust-lang.org/tools/install) and [Tauri prerequisites](https://tauri.app/start/prerequisites/) installed on Windows.

```bash
git clone https://github.com/kiuwuw/spotify-mini-widget.git
cd spotify-mini-widget
cargo tauri dev
```

To build a release executable:
```bash
cargo tauri build
```

#### 3. Connect Your Account
1. Launch **Spotify Mini Widget**.
2. Open the widget settings and paste your **Spotify Client ID**.
3. Click **Connect** and authorize the app in your browser.

---

<a name="bahasa-indonesia"></a>
## 🇮🇩 Bahasa Indonesia

Widget mini player Spotify yang ringan dan *always-on-top* dengan fitur queue & lirik untuk Windows, dibangun menggunakan **Tauri (Rust)** dan **Vanilla JS/CSS**.

> [!IMPORTANT]
> **Persyaratan & Disclaimer**
> - **Wajib Spotify Premium:** Kontrol pemutaran lagu dan pengelolaan queue melalui Spotify Web API membutuhkan akun **Spotify Premium** yang aktif.
> - **Wajib Akses Spotify Developer API (Client ID):** Kamu harus membuat aplikasi sendiri (gratis) di [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) untuk mendapatkan **Client ID**, lalu memasukkannya ke pengaturan widget.
> - **Khusus Windows (SMTC):** Integrasi kontrol media sistem dan metadata lagu menggunakan Windows System Media Transport Controls (SMTC).

### Fitur
- **Mini Player Ringkas:** Widget desktop *frameless* yang bersih dengan cover album, info lagu, dan tombol kontrol.
- **Manajemen Queue:** Lihat dan atur antrean lagu Spotify langsung melalui Spotify Web API.
- **Dukungan Lirik:** Pengambilan dan tampilan lirik lagu bawaan.
- **Autentikasi OAuth PKCE:** Proses login aman menggunakan Client ID Spotify milikmu sendiri (tanpa perlu Client Secret).

### Cara Setup & Pemakaian

#### 1. Buat Aplikasi di Spotify Developer
1. Buka [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) dan login.
2. Klik **Create app**.
3. Isi nama dan deskripsi aplikasi, lalu atur **Redirect URI** ke:
   ```text
   http://127.0.0.1:8888/callback
   ```
   *(Sesuaikan jika menggunakan port custom di pengaturan OAuth.)*
4. Simpan aplikasi dan salin **Client ID** kamu.

#### 2. Build & Jalankan Secara Lokal
Pastikan kamu sudah menginstal [Rust](https://www.rust-lang.org/tools/install) dan [prasyarat Tauri](https://tauri.app/start/prerequisites/) di Windows.

```bash
git clone https://github.com/kiuwuw/spotify-mini-widget.git
cd spotify-mini-widget
cargo tauri dev
```

Untuk build file executable (`.exe`):
```bash
cargo tauri build
```

#### 3. Hubungkan Akun Spotify
1. Jalankan **Spotify Mini Widget**.
2. Buka pengaturan widget dan tempel **Spotify Client ID** kamu.
3. Klik **Connect** dan setujui otorisasi di browser.

---

## Tech Stack
- **Backend:** Rust, Tauri v2, Reqwest, Windows SMTC
- **Frontend:** HTML, CSS, Vanilla JavaScript
