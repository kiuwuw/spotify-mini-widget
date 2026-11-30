# Spotify Mini Widget

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## 🇬🇧 English

A lightweight, always-on-top Spotify mini player and queue/lyrics widget for Windows, built with **Tauri (Rust)** and **Vanilla JS/CSS**.

> [!IMPORTANT]
> **Requirements & Disclaimer**
> - **Spotify Must Be Running:** This widget is a **controller**, not a standalone audio player. You must have **Spotify Desktop** (or Spotify Web/another active Spotify Connect device) running alongside the widget—music playback still happens in Spotify, not inside the widget.
> - **Spotify Premium Required:** Controlling playback and managing the Spotify queue via the Spotify Web API requires an active **Spotify Premium** account.
> - **Spotify Developer API (Client ID) Required:** You must create your own free app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) to obtain a **Client ID** and paste it into the widget's settings.
> - **Windows Only (SMTC):** System media controls and track metadata integration use Windows System Media Transport Controls (SMTC).
> - **Use at Your Own Risk:** This software is provided *"as is"* without any warranty. The author is not responsible for any issues, account restrictions, or damages resulting from using this application.

### Features
- **Compact & Always-on-Top Mini Player:** Clean, frameless desktop widget with album art, track info, progress bar, and playback controls (Play/Pause, Next, Previous).
- **Queue Management:** View and interact with your Spotify playback queue directly via the Spotify Web API.
- **Synced / Built-in Lyrics:** Automatic lyrics fetching and display inside the widget.
- **Windows SMTC Integration:** Reads media metadata and playback state directly from Windows System Media Transport Controls.
- **OAuth PKCE Authentication:** Secure login flow using your own Spotify Client ID (no Client Secret required).
- **Customizable UI & 2 Themes:** Switch between 2 built-in themes, with custom font support and clean styling in `ui/`.

### Preview
| Spotify Theme (Player) | Spotify Theme (Settings) | Apple Music Theme (Player) | Apple Music Theme (Settings) |
| :---: | :---: | :---: | :---: |
| ![Spotify Player](screenshots/spotify-player.png) | ![Spotify Settings](screenshots/spotify-settings.jpg) | ![Apple Music Player](screenshots/apple-player.jpg) | ![Apple Music Settings](screenshots/apple-settings.jpg) |

### Project Structure
```text
spotify-mini-widget/
├── src/
│   ├── main.rs            # Tauri entry point & commands
│   ├── spotify_queue.rs   # Spotify Web API & OAuth PKCE flow
│   ├── lyrics.rs          # Lyrics fetching logic
│   └── smtc.rs            # Windows SMTC integration
├── ui/
│   ├── index.html         # Widget layout
│   ├── styles.css         # Widget styling
│   └── app.js             # Frontend logic & Tauri IPC
├── tauri.conf.json        # Tauri window & app configuration
└── Cargo.toml             # Rust dependencies
```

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
> - **Spotify Harus Tetap Berjalan:** Widget ini berfungsi sebagai **pengontrol (controller)**, bukan pemutar audio mandiri. Kamu harus tetap menjalankan **Spotify Desktop** (atau Spotify Web / perangkat Spotify Connect aktif lainnya) bersamaan dengan widget—pemutaran lagu tetap berlangsung di aplikasi Spotify, bukan di dalam widget.
> - **Wajib Spotify Premium:** Kontrol pemutaran lagu dan pengelolaan queue melalui Spotify Web API membutuhkan akun **Spotify Premium** yang aktif.
> - **Wajib Akses Spotify Developer API (Client ID):** Kamu harus membuat aplikasi sendiri (gratis) di [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) untuk mendapatkan **Client ID**, lalu memasukkannya ke pengaturan widget.
> - **Khusus Windows (SMTC):** Integrasi kontrol media sistem dan metadata lagu menggunakan Windows System Media Transport Controls (SMTC).
> - **Gunakan dengan Risiko Sendiri:** Software ini disediakan *"apa adanya"* (*as is*) tanpa jaminan apa pun. Pembuat tidak bertanggung jawab atas masalah, pembatasan akun, atau kerugian apa pun yang timbul dari penggunaan aplikasi ini.

### Fitur
- **Mini Player Ringkas & Always-on-Top:** Widget desktop *frameless* yang bersih dengan cover album, info lagu, progress bar, dan tombol kontrol (Play/Pause, Next, Previous).
- **Manajemen Queue:** Lihat dan atur antrean lagu Spotify langsung melalui Spotify Web API.
- **Dukungan Lirik:** Pengambilan dan tampilan lirik lagu bawaan di dalam widget.
- **Integrasi Windows SMTC:** Membaca metadata dan status pemutaran langsung dari Windows System Media Transport Controls.
- **Autentikasi OAuth PKCE:** Proses login aman menggunakan Client ID Spotify milikmu sendiri (tanpa perlu Client Secret).
- **UI Mudah Dikustomisasi & 2 Tema:** Bisa berpindah antara 2 tema bawaan, mendukung font kustom, dan styling di folder `ui/`.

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

---

## 🤝 Contributing / Berkontribusi

Contributions, issues, and feature requests are welcome! / Kontribusi, laporan bug, dan ide fitur sangat terbuka!

1. **Fork** this repository (klik tombol **Fork** di pojok kanan atas).
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add some amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a **Pull Request**.

## 📄 License
Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information.
