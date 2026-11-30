# Spotify Mini Widget

A lightweight, always-on-top Spotify mini player and queue/lyrics widget for Windows, built with **Tauri (Rust)** and **Vanilla JS/CSS**.

> [!IMPORTANT]
> **Requirements & Disclaimer**
> - **Spotify Premium Required:** Controlling playback and managing the Spotify queue via the Spotify Web API requires an active **Spotify Premium** account.
> - **Spotify Developer API (Client ID) Required:** You must create your own free app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) to obtain a **Client ID** and paste it into the widget's settings.
> - **Windows Only (SMTC):** System media controls and track metadata integration use Windows System Media Transport Controls (SMTC).

---

## Features

- **Compact Mini Player:** Clean, frameless desktop widget with album art, track info, and playback controls.
- **Queue Management:** View and interact with your Spotify playback queue via the Spotify Web API.
- **Lyrics Support:** Built-in lyrics fetching and display.
- **OAuth PKCE Authentication:** Secure login flow using your own Spotify Client ID (no Client Secret required).

---

## Setup & Usage

### 1. Create a Spotify Developer App
1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
3. Fill in the app name and description, then set the **Redirect URI** to:
   ```text
   http://127.0.0.1:8888/callback
   ```
   *(Check the app's OAuth settings if you use a custom port.)*
4. Save the app and copy your **Client ID**.

### 2. Build & Run Locally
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

### 3. Connect Your Account
1. Launch **Spotify Mini Widget**.
2. Open the widget settings and paste your **Spotify Client ID**.
3. Click **Connect** and authorize the app in your browser.

---

## Tech Stack
- **Backend:** Rust, Tauri v2, Reqwest, Windows SMTC
- **Frontend:** HTML, CSS, Vanilla JavaScript
