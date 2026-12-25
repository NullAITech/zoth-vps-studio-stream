<p align="center">
  <img src="assets/hero-banner.png" alt="Zoth VPS Studio Stream v15.0 — 24/7 Headless Broadcast Control Room" width="100%">
</p>

<h1 align="center">Zoth VPS Studio Stream</h1>

<p align="center">
  <strong>Headless 24/7 1280×720@30fps X livestream engine running on a sovereign Linux VPS.</strong><br>
  Zero-dependency Node.js 22 HUD · Xvfb + Chromium · FFmpeg RTMP · Python neural co-host audio · 6 rotating stages · 20-ad engine.
</p>

<p align="center">
  <a href="https://zoth.tech"><img src="https://img.shields.io/badge/Zoth-zoth.tech-F5B82E?style=flat-square&labelColor=06090F" alt="Zoth"></a>
  <a href="https://www.nealfrazier.tech/autopilot-100/"><img src="https://img.shields.io/badge/100_Websites_S3-99%2F100_Live-22D3EE?style=flat-square&labelColor=06090F" alt="100 Websites S3"></a>
  <a href="https://1nc0gn30.github.io/autopilot-100-museum/"><img src="https://img.shields.io/badge/100--Site_Hall-3D_CRT_Museum-E4C78D?style=flat-square&labelColor=06090F" alt="100-Site Hall"></a>
  <a href="https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X"><img src="https://img.shields.io/badge/Support-Buy_Us_a_Coffee-10B981?style=flat-square&labelColor=06090F" alt="Buy Us a Coffee"></a>
</p>

---

## Live Broadcast Showcase

<p align="center">
  <img src="assets/showcase.gif" alt="Animated 6-stage broadcast showcase across Sites, Hall, GPU, Ads, World, and Instagram" width="100%">
</p>

> Full-resolution H.264 clip: [`assets/showcase.mp4`](assets/showcase.mp4) · 15s motion-graphics prompt: [`prompts/motion_graphics_showreel.md`](prompts/motion_graphics_showreel.md)

### 6 Rotating Broadcast Stages (`?stage=sites|hall|gpu|promo|world|social`)

| Stage | Purpose | Live Frame |
| --- | --- | --- |
| **`01 SITES`** | Live scaled browser preview of the 100 Websites S3 sprint (`99/100` live) with real line/KB/model telemetry and QR code | ![01 Sites stage showing live orbital dipole ring simulation](assets/stage-01-sites.jpg) |
| **`02 HALL`** | Showcase for exhibit `#100` (*The 100-Site Hall*) — obsidian-ivory 3D gallery with proximity CRT TVs and Cinema Modal | ![02 Hall stage showcasing the 3D obsidian-ivory museum](assets/stage-02-hall.jpg) |
| **`03 GPU`** | Raymarched shaders & Google Colab Tesla T4 CUDA gallery (`52` runs, `16` Quest 3S PBR packs, `10` raymarched works, `$0` idle) | ![03 GPU stage displaying Obsidian Gold Cathedral raymarched loop](assets/stage-03-gpu.jpg) |
| **`04 ADS`** | Live **20-ad engine** (`zoth.tech`, `notified.space`, `rawrai.fun`, `757tech.pro`, etc.) beside the 12-tile daily product stack | ![04 Ads stage with AD 01/20 card and 12-tile stack grid](assets/stage-04-ads.jpg) |
| **`05 WORLD`** | Unobstructed 3D World of Zoth canvas (`world-engine.js`) with GhostByte aurora, tactical radar, and GPU Art Monolith | ![05 World stage showing unobstructed 3D World of Zoth](assets/stage-05-world.png) |
| **`06 IG`** | Last 5 public cropped `@dinorawrai` Instagram reel covers (`B02–T02`) beside the tool-mapped next-to-generate queue | ![06 IG stage showing 5 cropped DinoRAWR reels and queue](assets/stage-06-ig.jpg) |

---

## Architecture

```mermaid
flowchart LR
  subgraph VPS["Sovereign Linux VPS (127.0.0.1)"]
    HUD["hud-server.mjs (Node 22, :8799)\nSSE Bus · APIs · QR · Assets"]
    XVFB["Xvfb :99 (1280×720×24)"]
    CHROME["Chromium Kiosk\n6-Stage Broadcast HUD"]
    AUD["audio/audio-engine.py\nMusic · Neural TTS · Gemini Helium Medium"]
    FF["FFmpeg (libx264 veryfast)\n4000k CBR · AAC 192k · 30fps"]
  end
  HUD -->|HTML/SSE/Telemetry| CHROME
  CHROME -->|X11 Framebuffer| XVFB
  XVFB -->|x11grab| FF
  AUD -->|PCM 44.1kHz Stereo| FF
  FF -->|FLV / RTMP| X["X Live (rtmp://...)"]
```

- **Zero external Node runtime dependencies** — pure Node.js 22 HTTP, SSE, `node:sqlite`, and static asset serving (`/fonts/*`, `/social-asset/*`, `/art-asset/*`, `/gpu-asset/*`).
- **Self-hosted typography** — `Bricolage Grotesque` (display), `Inter` (body/subtitles), `JetBrains Mono` (`tabular-nums` data), and `Space Grotesk` served locally as `.woff2` with zero CDN calls during broadcast.
- **Speaker-aware lower-third** — cyan `GB` (`GHOSTBYTE`), gold `1N` (`1NC0GN30`), emerald `SA` (`STUDIO ANNOUNCER`), live inline highlighting, track progress bar, and seamless marquee ticker.
- **Auto-healing watchdog** — `broadcast.sh` monitors Chromium liveness, SSE connectivity, and renderer FD/RSS ceilings while keeping FFmpeg RTMP live.

---

## Zero-Lag Performance Engineering

Measured on the live `1280×720@30fps` VPS Xvfb/RTMP pipeline:

| Process | Before (`v12`) | After (`v15`) | Change |
| --- | --- | --- | --- |
| `chromium --type=renderer` | `109%` CPU / `7.2%` RAM | `26–39%` CPU / `1.2–1.9%` RAM | **~64–76% lower CPU** |
| `ffmpeg` (`libx264`) | `64.4%` CPU / `1.2%` RAM | `37.6–39.1%` CPU / `0.7–0.8%` RAM | **~40% lower CPU** |
| `chromium --type=gpu-process` | `31.8%` CPU | `< 1%` (off top list) | **eliminated** |

Key optimizations:
- Removed `backdrop-filter: blur(...)`, full-screen scanline overlays, and animated `box-shadow` borders.
- Pauses the 3D Canvas2D loop (`world.setPaused(true)`) whenever Stages 1–4 or 6 cover it.
- Unloads the Stage 1 preview `<iframe>` (`about:blank`) whenever switching off `01 SITES`.
- Tuned `libx264` to `veryfast / threads=4 / bf=1 / rc-lookahead=10 / aq-mode=1 / 4000k` (High L4.1, CFR 30fps).

---

## Quick Start & Configuration

All secrets stay strictly outside the repository (use environment files such as `~/.config/zoth-stream/rtmp.env`).

```bash
# 1. Start the local HUD + Studio Director API
STREAM_HUD_PORT=8799 node --no-warnings hud-server.mjs

# 2. Run the full 175-assertion verification suite
node --no-warnings test-studio-suite.mjs

# 3. Preview any individual broadcast stage in your browser
open "http://127.0.0.1:8799/?stage=sites"   # sites | hall | gpu | promo | world | social
open "http://127.0.0.1:8799/studio"        # Director Console
```

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `STREAM_HUD_PORT` | `8799` | HTTP port for the HUD, Studio Console, and APIs |
| `STREAM_HUD_HOST` | `127.0.0.1` | Bind address (keep loopback-only behind SSH tunnel/reverse proxy) |
| `STREAM_DISPLAY` | `:99` | Xvfb display used by Chromium and FFmpeg `x11grab` |
| `STREAM_TAILNET_URL` | `http://127.0.0.1:8799/studio` | Optional private console URL used by `bin/vps-studio` |
| `RTMP_URL` / `RTMP_KEY` | *(in `rtmp.env`)* | RTMP ingest endpoint & secret stream key (never commit!) |

---

## Security & Secret Hygiene

- `.gitignore` excludes `*.env`, `rtmp.env`, `__pycache__/`, `*.pyc`, `*.pid`, `*.log`, and `*.db`.
- No VPS IP addresses, Tailscale hostnames, RTMP stream keys, OAuth tokens, or private API credentials are stored in this repository.
- Live audio log endpoints automatically redact `rtmp://` keys and `Bearer` tokens (verified by `test-studio-suite.mjs`).

---

## Related Projects

- **Unified Zoth**: [zoth.tech](https://zoth.tech) · [github.com/NullAITech/zoth](https://github.com/NullAITech/zoth)
- **NullAI Platform**: [nullai.tech](https://nullai.tech) · [github.com/NullAITech](https://github.com/NullAITech)
- **100 Websites S3 Live Tracker**: [nealfrazier.tech/autopilot-100](https://www.nealfrazier.tech/autopilot-100/)
- **#100 The 100-Site Hall (3D CRT Museum)**: [1nc0gn30.github.io/autopilot-100-museum](https://1nc0gn30.github.io/autopilot-100-museum/)
- **Notified (Offline Android Vault)**: [notified.space](https://notified.space)
- **RAWR / DinoRAWR AI Basics**: [rawrai.fun](https://rawrai.fun) (`@dinorawrai`)

---

## Support & Attribution

Engineered by **Neal Frazier Tech** ([@1nc0gn30](https://github.com/1nc0gn30)) • **NullAI Platform** ([nullai.tech](https://nullai.tech)).  
All tools stay **100% free and open-access with zero paywalls**.

- ☕ **Buy Us a Coffee**: [buy.stripe.com](https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X)
