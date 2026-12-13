# RadioSelfHost

A self-hosted personal Internet Radio station running on Windows, built for **1 Host** to broadcast live music and voice to **1 remote listener** directly in any web browser (iOS Safari, Android Chrome, or desktop — no listener app required).

---

## Key Features

1. **Host Studio (`http://localhost:3000/studio`) — Browser Broadcast Console**
   - **Local Music Deck & Playlist**: Reads audio files from `music/` (`.mp3`, `.wav`, `.flac`, `.ogg`, `.m4a`, `.aac`, `.opus`, `.webm`) with drag-and-drop upload, seek scrubbing, shuffle, repeat modes, and a local speaker **Monitor** toggle.
   - **System Audio / Spotify / Apple Music Capture (No Virtual Audio Drivers)**:
     - **1-Click Windows Audio Capture (WASAPI Loopback)**: Captures Windows audio output directly (`tools/WasapiLoopback.cs`) from **Spotify**, **Apple Music**, browsers, or any desktop app across Firefox, Chrome, and Edge without needing browser "Share audio" dialogs or VB-Cable.
     - **Automatic Now-Playing Sync (Windows SMTC)**: Reads the active Windows media session in real time and automatically pushes track title, artist, album, and app name to the listener player and mobile lock screen.
     - **Single-Tab Capture**: Optional Chrome/Edge tab audio capture via `getDisplayMedia`.
   - **Host Microphone & Auto-Ducking**:
     - Latch toggle (`Alt + M`) and Push-to-Talk (hold button or `` ` `` key).
     - **Auto-Ducking**: Smoothly lowers background music and Windows audio while the Host speaks and restores volume automatically afterward.
     - Built-in 80Hz high-pass filter and voice compressor for clean speech.

2. **Continuous MP3 Stream (`/stream`) & Listener Web Player (`/`)**
   - Combines browser `AudioWorklet` PCM and native Windows WASAPI PCM on a **20ms monotonic Master Clock Pacer** with jitter buffering (`src/streamHub.js`), encoding continuously via `ffmpeg-static` to **192kbps MP3**.
   - Mobile-first listener interface using a pure `<audio>` element for full iOS/Android background and lock-screen playback, Media Session metadata, live equalizer visualizer, and a **Live** resync button.

3. **Host Security**
   - `/studio`, `/api/host/*`, and `/ws/host` are strictly restricted to direct `localhost` connections (rejecting Tailscale IPs, `tailscale serve`/`funnel`, and reverse proxy headers).
   - Optional listener access PIN via `LISTENER_PIN`.

---

## Architecture

```text
[Music Deck + Host Mic (Browser)] ──► ws://localhost:3000/ws/host ──┐
                                                                    ├──► Node.js (20ms Clock + Jitter Buffer) ──► FFmpeg (MP3 192k) ──► GET /stream
[Spotify / Apple Music / Windows] ──► WasapiLoopback.exe ───────────┘
```

---

## Requirements

- **Windows 10 / 11** (x64, includes .NET Framework `csc.exe` used to build `WasapiLoopback.exe` automatically on first run)
- **Node.js 18+**
- **Tailscale** (optional, for remote listening over the Internet)

---

## Quick Start

### 1. Add Music (Optional)
Copy `.mp3`, `.wav`, `.flac`, `.m4a`, `.ogg`, or `.opus` files into `music/`, or drag and drop them directly into the Host Studio playlist.

### 2. Start the Radio Server
Open PowerShell in the project folder and run:
```powershell
.\start-radio.ps1
```
This installs dependencies on first run if needed, starts the server on port `3000`, and opens **`http://localhost:3000/studio`**.

> **Optional Listener PIN** (recommended when exposing publicly):
> ```powershell
> $env:LISTENER_PIN="1234"; .\start-radio.ps1
> ```
> You can also customize `PORT` and `STATION_NAME` via environment variables.

---

## Remote Access via Tailscale

1. **Install Tailscale on the Host PC** (if not installed):
   ```powershell
   winget install --id Tailscale.Tailscale
   ```
   Open Tailscale from the system tray and sign in.

2. **Choose how the listener connects:**
   - **Option A — Private 1-on-1 over Tailnet (Recommended)**:
     - The listener installs the **Tailscale** app on their phone or PC and signs in.
     - In [Tailscale Admin → Machines](https://login.tailscale.com/admin/machines), click **Share...** on your Host PC to share it with the listener's Tailscale account (or sign in with the same account).
     - Run `.\start-tailscale.ps1` (or check the startup console output) to get the `http://100.x.x.x:3000/` URL.
     - For private HTTPS (`https://<machine>.ts.net/`), enable **MagicDNS + HTTPS Certificates** in Tailscale Admin and run:
       ```powershell
       .\start-tailscale.ps1 -Serve
       ```
     - *(If direct IP access on port `3000` is blocked by Windows Firewall, run in an Administrator PowerShell:)*
       ```powershell
       New-NetFirewallRule -DisplayName "RadioHost 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
       ```
   - **Option B — Public Web Link (No Tailscale app needed for listener)**:
     - Enable **Funnel** in Tailscale Admin and start the server with a PIN:
       ```powershell
       $env:LISTENER_PIN="1234"; .\start-radio.ps1
       ```
     - Run:
       ```powershell
       .\start-tailscale.ps1 -Funnel
       ```
     - Share the generated `https://<machine>.ts.net/` URL and PIN with your listener.
     - To stop Serve/Funnel exposure when finished:
       ```powershell
       .\start-tailscale.ps1 -Stop
       ```

*(If both Host and listener are on the same local Wi-Fi network, no Tailscale setup is needed — open `http://<LAN-IP>:3000/` directly.)*

---

## Going Live

1. Open **`http://localhost:3000/studio`** and click **BẮT ĐẦU PHÁT SÓNG** (Go Live).
2. Play tracks from the local Music Deck, or click **Thu âm thanh Windows (1 chạm)** and play music in **Spotify**, **Apple Music**, or a browser.
3. Use **Bật / Tắt Mic** (`Alt + M`) or hold **Giữ để nói** to talk over the music with automatic ducking.
4. On the listener page, click **Nghe Radio**.
