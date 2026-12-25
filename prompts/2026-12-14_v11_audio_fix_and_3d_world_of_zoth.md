# LIVE STREAM DIRECTOR BRIEF (v11.0): Emergency Female Voice Ear-Bite Fix + Living 3D World of Zoth & Narration-Synced Pop-Up Windows

> **Target Agent**: `AGY · VPS Stream GUI` (`60af5c82-2414-45e5-bcc9-6f39f7375f53`)
> **Repository**: `/home/zoth/NullAITech/zoth-vps-studio-stream`
> **Live VPS Target**: `<VPS_IP>` (`zoth-vps-broadcaster.service`, `zoth-vps-stream-hud.service`, Tunnel `http://127.0.0.1:8795`)

---

## Original Message From Neal Frazier (Verbatim)

> "You the live stream on the vps is great but the female voice has an insane high pitched frequency that bites my eardrums literally. Get the agent to fix that now plus the whole design of the live stream should be a three d world where the current windows of what shows pop up as the narration talks as expected. I really want the 1nc0gn30 characters to be alive continuously in the world of Zoth. Make a prompt for this and then then attatch your prompt plus this original message I'm sending you to the agy agent in charge of the live stream"

---

## Execution Order (CRITICAL — Ship Phase 0 Live on VPS First!)

Execute in **three strict, verified phases**. **DO NOT** wait to finish the 3D World redesign before deploying the female voice fix — the high-pitched ear-biting frequency is hurting the viewer's ears on the live stream RIGHT NOW. Fix, FFT-verify, and deploy Phase 0 to `<VPS_IP>` FIRST, then build and ship Phases 1 & 2.

---

## PHASE 0 (URGENT HOTFIX): Eliminate the Ear-Piercing High-Pitched Frequency on the Female Voice (`GhostByte`)

### Root Causes Already Diagnosed in the Codebase
1. **`audio/voice_master.py` (`DSP_PRESETS["crisp_studio"]`, assigned to `ghostbyte`)**:
   - Applies `equalizer=f=3800:width_type=q:width=1.3:g=2.6` (**+2.6 dB directly inside the 2.8–4.5 kHz human ear-canal peak pain/bite resonance**) AND `equalizer=f=12000:width_type=q:width=0.9:g=1.8` (**+1.8 dB right at the 24 kHz Edge-TTS MP3 Nyquist aliasing ceiling**).
   - Feeds that sharpened signal into `acompressor=threshold=-18dB:ratio=2.8:attack=9:release=110:makeup=1.8` + `loudnorm=I=-14:TP=-1.5:LRA=6.5`, which pulls up every harsh sibilant (`s/sh/ch/t`) and metallic MP3 artifact.
2. **`ghostbyte` voice config (`audio/voice_master.py`, `lib/config.mjs`, live `/tmp/zoth-stream-voice-cfg.json`)**:
   - Uses `en-US-AvaMultilingualNeural` at `rate="+1%"`, `pitch="+0Hz"`, `dsp="crisp_studio"`.
3. **`audio/audio-engine.py` (line 545)**:
   - Applies `mixed = np.tanh(mixed * 1.03) * 0.94` to the master mix, adding harsh odd-order harmonic distortion (`3f`, `5f`) on vocal transients when `voiceGain=0.96`.
4. **Also audit on VPS**:
   - Inspect `zoth-vps-broadcaster` FFmpeg RTMP audio flags (`-ar`, `-b:a`, AAC encoder, any extra filters) and `synthesize_stinger()` upper harmonics so no secondary source adds high-pitched ringing.

### Required Audio Engineering Fix
1. **Create a velvet-warm de-essed female mastering chain `velvet_cohost`** in `audio/voice_master.py` (and wire it into `lib/config.mjs` + `/studio` Voice Lab) and make it `ghostbyte`'s default DSP:
   - `highpass=f=85`
   - Warm chest/body presence: `equalizer=f=215:width_type=q:width=1.0:g=2.5`
   - Light boxiness trim: `equalizer=f=450:width_type=q:width=1.3:g=-1.3`
   - **Aggressive ear-bite & sibilance taming**:
     - `equalizer=f=3400:width_type=q:width=1.3:g=-3.8` (eliminates 3–4.5 kHz ear-canal bite)
     - `equalizer=f=5800:width_type=q:width=1.5:g=-5.0` (tames sharp sibilance)
     - `equalizer=f=7800:width_type=q:width=1.4:g=-4.5` (tames upper hiss/ess)
     - Add FFmpeg `deesser=i=0.45:m=0.5:f=0.5:s=o` BEFORE the EQ if supported by the VPS FFmpeg build (check with `ffmpeg -filters | grep deesser`).
   - **Hard smooth low-pass ceiling**: `lowpass=f=8800:poles=2` (completely strips 9–12 kHz Edge-TTS MP3 aliasing/whine).
   - **Smooth, non-fatiguing dynamics**: `acompressor=threshold=-20dB:ratio=2.2:attack=14:release=160:makeup=1.0`, `alimiter=limit=0.84:attack=4:release=50`, `loudnorm=I=-16:TP=-2.0:LRA=7.5`.
2. **Soften ALL other presets too** (`crisp_studio`, `broadcast_warm`, `cinema_deep`):
   - Remove every `+11 kHz` / `+12 kHz` high-shelf boost and replace with `lowpass=f=9800:poles=2`, and cap any `3–4 kHz` boost to `<= +0.8 dB` (or cut `-1.5 dB` for `crisp_studio`) so NO voice persona ever pierces ears.
3. **Audition & Select the Warmest Female Neural Voice + Pitch/Rate for `ghostbyte`**:
   - Run a local/VPS Python FFT spectral benchmark comparing `en-US-EmmaMultilingualNeural`, `en-US-JennyNeural`, and `en-US-AvaMultilingualNeural` with `rate="-2%"` and `pitch="-5Hz"` to `"-8Hz"` through `velvet_cohost`.
   - Measure band energy ratios (`150–1200 Hz` warmth vs `2800–5000 Hz` ear-bite vs `5000–12000 Hz` hiss/whine, plus max narrowband peak above `2800 Hz`).
   - Pick the smoothest, most natural warm female voice with zero narrowband ringing spikes and set it as `ghostbyte`'s default (`backup` set to second-smoothest female voice).
4. **Remove Vocal Distortion in `audio/audio-engine.py`**:
   - Replace `mixed = np.tanh(mixed * 1.03) * 0.94` with clean headroom mixing (`voiceGain` default `0.85`, smooth soft-knee ceiling only above `0.90` amplitude so voices stay 100% undistorted and silky).
   - Soften `synthesize_stinger()` (`breaking_chime` / `ad_stinger`) with a gentle low-pass roll-off / lower harmonic ratio so chimes sound warm and studio-grade.
5. **Deploy Phase 0 to VPS Immediately & Verify**:
   - Sync updated `audio/voice_master.py`, `audio/audio-engine.py`, `lib/config.mjs`, and `/studio` preset options to `<VPS_IP>`.
   - **Delete all cached WAVs** in `/tmp/zoth-vps-tts-cache/*.wav` and update `/tmp/zoth-stream-voice-cfg.json` so stale piercing clips cannot replay.
   - Restart `zoth-vps-broadcaster.service` (or audio pipeline) cleanly and verify `vps-studio status` is ON AIR.
   - Pull a real mastered GhostByte sample via `/api/voice/preview` and verify via Python FFT script that:
     - `3000–5000 Hz` and `5000–12000 Hz` energy dropped by `>= 8 dB` relative to baseline.
     - Zero narrowband spikes (> 10 dB above local spectral floor) exist anywhere above `2500 Hz`.
     - Zero clipping (`peak <= 0.88`).

---

## PHASE 1: Redesign the Live Stream Stage into a Continuous Living 3D World of Zoth (`1280×720@30fps`)

Transform `/` (`lib/hud-html.mjs` + modular world/character scripts served by `hud-server.mjs`) from a flat, opaque multi-pane dashboard into a **continuous, full-bleed 3D World of Zoth** where the world NEVER disappears behind flat full-screen tabs.

### 1.1 VPS `Xvfb :99` 30fps Performance Engineering (Non-Negotiable)
- First check the live VPS Chromium kiosk rendering path (`Xvfb :99`, SwiftShader/ANGLE vs GPU).
- Choose the highest-craft 3D renderer that holds a **verified smooth 24–30 fps with safe EPYC CPU load on the live VPS**:
  - Either a crisp, low-draw-call **WebGL 3D scene** (matching the zero-dependency 3D lattice architecture of `/home/zoth/NullAITech/1nc0gn30.si/game.js` / `world-of-zoth.html`) OR a hardware-friendly **true 3D perspective-projected Canvas2D + depth-sorted 3D geometry + layered billboard sprite engine** (projected wireframe/solid obsidian architecture, perspective gold lattice floor, volumetric-feel skybeams, depth fog, parallax sky-ring, normal-mapped spheres, and crisp depth-sorted character sprites).
  - Whichever path you pick, **benchmark live FPS inside Chromium on VPS `Xvfb :99`** — never ship a sluggish 4fps shader!

### 1.2 World of Zoth 3D Architecture & Districts (Always Visible, Always Moving)
Build a cohesive, unmistakable **Obsidian-Gold & Emerald-Cyan World of Zoth** continuous 3D environment inspired directly by `/home/zoth/NullAITech/1nc0gn30.si/game.js`:
1. **Central Lattice Plaza & Pantheon Sanctuary (`bridge` / `plaza`)**:
   - Infinite perspective obsidian-gold circuit floor grid that subtly pulses with the current radio track's BPM.
   - Overhead rotating **3D Unicode U+2800 Braille Astrolabe Sky-Ring** & Pantheon central holo-beacon displaying live Sovereign VPS heartbeat (uptime, EPYC load, active tracks).
   - Warm glowing **Pantheon Campfire / Command Hearth** where `1nc0gn30` and `Ghostbyte` anchor the broadcast.
2. **Citadel Sentinel Towers (`empire` / `topology`)**:
   - Rising dark-obsidian crystal spires around the plaza representing the live production sites (`nullai.tech`, `zoth.nullai.tech`, `nealfrazier.tech`, `1nc0gn30.si`, `757tech.pro`, `coastalcurb.com`, `hatchvb.com`, etc.), glowing emerald when HTTP 200 and firing animated light-packet arcs along glowing bridges between towers.
3. **GPU Forge & PBR Monolith (`forge` / `art`)**:
   - Floating rotating **tangent-space normal-mapped Quest 3S PBR orb** above a stepped forge dais + a colossal floating **3D holographic art monolith** inside the world projecting the Quadro P1000 / Tesla T4 art gallery loops (`Obsidian Cathedral`, `Quantum Mandelbulb`, `Liquid Gold Silk`, etc.) and live audio-reactive generative shaders right inside the 3D skyline!
4. **Release Hangar & Velocity Spires (`velocity` / `ecosystem`)**:
   - Architectural orbital piers displaying glowing holographic beacons for shipped Android/Quest 3S releases (`Held`, `World of Zoth VR`, `ZothNet`, `ZothOS`) that fire celebratory gold skybeams & particle bursts whenever a new GitHub PR lands in SQLite.
5. **Sponsor Neon Sky-Billboard (`sponsor`)**:
   - Sleek integrated 3D obsidian-gold tower holo-screen in the world that activates during sponsor spots without breaking immersion.
6. **Cinematic Autonomous Camera Director**:
   - During music/ambient moments: smooth damped cinematic orbit/dolly gliding across the World of Zoth plaza, towers, and active characters.
   - During narration or alerts: smooth eased camera transition (`cubic-bezier` / critically damped spring) gliding to frame both the **speaking character(s)** and the **matching 3D World landmark**, leaving clean negative space on the opposite side for the popped-up holographic window!

### 1.3 Narration-Synchronized Pop-Up Holographic Windows (Zero Static Clutter)
Preserve **100% of existing live telemetry views and director capabilities**, redesigned as **spatial floating holographic windows** that pop up in sync with what the narration is currently talking about:
1. **Bi-Directional Narration → Window Choreography Bus**:
   - Upgrade `audio/audio-engine.py`:
     - Tag every segment in `build_segments()`, every breaking event (`PR_SHIPPED`, `GPU_FORGE`), every Sponsor Ad read, and every remote/Hermes utterance with a structured `cue` object written into `/tmp/zoth-stream-audio-state.json`:
       ```json
       "cue": {
         "window": "bridge | empire | forge | topology | velocity | ecosystem | art | sponsor | pr_alert | none",
         "camera": "plaza | citadel | forge | topology | velocity | art | sponsor | hosts",
         "characters": ["1nc0gn30", "ghostbyte"],
         "highlight": "optional slug / repo / adId"
       }
       ```
     - Add a **semantic keyword cue router** so unscripted Hermes `GhostByte` takes and manual `vps-studio say` / `/api/control/say` shoutouts automatically select the right pop-up window & camera landmark (`PR`/`GitHub`/`README` → `velocity`, `Quest`/`PBR`/`GPU`/`Quadro`/`T4`/`shader`/`art` → `forge` or `art`, `HTTP 200`/`sites`/`sentinel`/`nullai.tech` → `empire`, `Sponsor`/`QR`/`coffee`/`757 Tech Pro`/`CoastalCurb`/`HatchVB` → `sponsor`, `Held`/`ZothOS`/`ZothNet`/`VR`/`APK` → `ecosystem`, `uptime`/`EPYC`/`tracks`/`topology` → `bridge`/`topology`).
   - Upgrade `hud-server.mjs`:
     - Watch/poll `AUDIO_STATE_FILE` at ~250ms (or on mtime change) and immediately broadcast `{ type: "audio_cue", host, cue, track }` over SSE `/api/events` so window pop-ups happen within `< 250ms` of speech onset!
2. **Spatial Pop-Up Window Behavior on `/` (`1280×720`)**:
   - **When narration starts**: The matching telemetry/feature window (`Bridge`, `Empire`, `Forge`, `Topology`, `Velocity`, `Apps`, `Art Lab`, `Sponsor QR`, or `Breaking PR Alert`) smoothly **pops up** with a crisp spatial aperture entrance (`scale + translateY + opacity`, translucent dark obsidian glass `rgba(6, 9, 10, 0.78)` with subtle gold/cyan architectural border + corner reticles + live header tag showing why it opened, e.g. `ON AIR · NARRATION SYNC · EMPIRE SENTINEL`).
   - **Layout Rule (CRITICAL)**: Popped windows MUST stay compact and spatially framed (max ~36–46% of canvas width/area, docked cleanly in the right or upper-right/left spatial wing with breathing room) so **the living 3D World of Zoth and the active 1nc0gn30 characters remain unmistakably visible on screen at ALL times — NEVER obscure the whole 3D world!**
   - **When narration ends & music resumes**: After a smooth 4–6 second dwell tail so viewers can finish reading metrics/QR codes, the popped window gracefully **retracts/minimizes** cleanly, leaving only an ultra-sleek, low-profile ambient broadcast perimeter (compact top status/ON-AIR header, slim bottom subtitle/voice/now-playing bar, and optional unobtrusive corner QR dock) so the 3D World of Zoth and roaming 1nc0gn30 characters shine uninterrupted!
   - **Director Override Compatibility**:
     - Default mode is `"auto_narration"` (narration-driven pop-up windows + periodic gentle showcase peeks if quiet for >45s).
     - Manual scene selection from `/studio` or `vps-studio scene <name>` pins that floating window open until returned to `auto` (`vps-studio scene auto`).
     - Keep `ad-break`, `ad-lbar`, `alert`, `rundown`, `cinema`, and `say` working seamlessly with the 3D world and pop-up windows, and add **3D World Controls** (Camera Preset, Pin/Hide Pop-Up Window, Focus Character) into `/studio`.

---

## PHASE 2: Continuously Alive `1nc0gn30` Characters in the World of Zoth

The `1nc0gn30` characters MUST feel genuinely **alive continuously** — never static stickers, never vanishing between scenes.

### 2.1 Reuse Canonical `1nc0gn30` & Pantheon Assets Already on Disk
Harvest and serve clean optimized sprites/metadata directly from the existing local repos (copied cleanly into `zoth-vps-studio-stream/world-assets/` and served via `/world-asset/*` so the VPS stays 100% self-contained with zero external runtime fetches):
- **`1nc0gn30` (Hooded Builder Protagonist & Host)**:
  - Pose sprite set from `/home/zoth/NullAITech/1nc0gn30.si/assets/`: `dither-front.png`, `dither-three-quarter.png`, `dither-side.png`, `dither-back.png`, `dither-walk.png`, `dither-type.png`, `dither-idle.png`, `dither-hero.png`, `dither-dissolve.png` (and `braille-sprites.json`).
  - Palette: Gold `#f5b82e` / Warm Ivory `#ece4d2`.
- **`Ghostbyte` (Co-Host) + Authentic Pantheon Crew** from `/home/zoth/NullAITech/1nc0gn30.si/game.js` (extract their embedded PNG sprites `ag_*` cleanly into `world-assets/sprites/` with transparent backgrounds, or pair with crisp procedural 3D/holo rigs if any sprite needs alpha cleanup):
  - **Ghostbyte** (`#E5E7EB` / `#22D3EE`) — Zero-Knowledge Vault Sentinel & Live Co-Host
  - **Athena** (`#FCD34D` / `#38BDF8`) — AEO Knowledge Architect (`nullai-ops` / `site-sentinel`)
  - **Lycan** (`#10B981` / `#34D399`) — OWASP Sentinel (`ci-healer`)
  - **Mercury** (`#F59E0B` / `#10B981`) — Release Hardener (`pr-auditor`)
  - **Ignis** (`#F97316` / `#FBBF24`) — Refactor Engine (`readme` / `studio-qa`)
  - **Kitsune** (`#EC4899` / `#F59E0B`) — Taste, Motion & Art (`GPU Art Lab`)
  - **Nexus** (`#D97706` / `#60A5FA`) — Lead Architect (`colab-gpu` / `vr-builder`)
  - **Chronos** (`#06B6D4` / `#F59E0B`) — Git Navigator (`os-foundry`)
  - **Aether** (`#EAB308` / `#818CF8`) — Swarm Overlord (`x-poster` / `growth-ops`)
  - **Pixel-Shiba** (`#34D399` / `#F59E0B`) & **Pixel-Neko** (`#FB923C` / `#F472B6`) — Lively companion mascots roaming the lattice plaza!
  - Optional rotating visitors: **Vigil**, **Kai**, **Onyx**, **Scorpius**, **Draco**, **Leviathan**, **Aquila**, **Kraken**, **Radical-Minion**, **03ng0cn1** (maintain 7–10 active characters on-stage at once for rich life without overcrowding).

### 2.2 Continuous Autonomous Character Simulation (60Hz logic / 30fps render)
1. **3D Pathfinding & Multi-Pose Locomotion**:
   - Characters continuously walk along lattice paths between the Plaza, Sentinel Towers, GPU Forge, and Release Hangar.
   - `1nc0gn30` dynamically switches directional & action poses (`walk` + stride bob while moving, `side`/`three-quarter`/`front`/`back` matching velocity relative to the 3D camera, `type` at holo-terminals, `hero`/`front` when speaking on-air, `idle` with subtle breathing sway when listening).
   - Pantheon crew sprites feature smooth perspective scaling, ground contact shadow + glowing faction aura ring, directional facing flip, walking bob, idle hover/breathe, and working/typing particle sparks!
2. **Telemetry-Driven Living Activity (Characters Reflect Real VPS Work!)**:
   - Each Pantheon crew member is tethered to real live tracks from `/api/telemetry`:
     - When `site-sentinel` or `ci-healer` reports green checks, **Athena** and **Lycan** patrol the Citadel Towers and flash subtle floating holo-sigils (`[8/8 200 OK]`, `[CI GREEN]`).
     - When `colab-gpu` / `GPU Art Lab` is active, **Nexus** and **Kitsune** stand near the Forge Monolith inspecting the rotating PBR orb & art canvas.
     - When a real PR ships (`PR_SHIPPED` alert), **Mercury**, **Ignis**, and **1nc0gn30** turn/rally toward the Release Spire as a gold celebration beam shoots skyward!
   - Characters also hold quiet micro-interactions during music breaks (facing each other at the Plaza campfire, pulsing subtly to the track BPM, tossing compact ambient status chips like `PR #127`, `T4 PBR`, `12 TRACKS`, `♪ 84 BPM`).
3. **Live Speaking & Lip/Aura Choreography**:
   - The moment `audio.host.speaking === true`:
     - Active speaker (`1nc0gn30` or `ghostbyte`) turns cleanly toward the broadcast camera, steps into foreground framing, activates an expanding reactive gold (`#f5b82e`) or cyan (`#22d3ee`) voice-wave ground ring + subtle animated hologram mic waveform driven directly by `audio.host.level` RMS!
     - The listening co-host faces the speaker with gentle attentive idle animation, and nearby crew turn slightly toward the popped-up holographic window.
4. **Legibility & Visual Hygiene**:
   - Crisp depth-scaled floating character badges (`1NC0GN30`, `GHOSTBYTE`, `ATHENA`, etc.) with high contrast, dark pill backing, zero overlap with lower-third subtitles or popped-up windows.
   - Remove dark background boxes on any extracted JPG/PNG sprites (clean alpha-keyed / soft radial halo blend so sprites sit naturally inside the 3D world with grounded shadows!).

---

## Mandatory Verification Gate (Must Pass Before Reporting Done)

1. **Phase 0 Live Audio Verification (VPS)**:
   - Run Python FFT spectral comparison (before vs after) on `ghostbyte`, `1nc0gn30`, and `announcer` mastered WAVs from live VPS `/api/voice/preview` — cite exact dB reduction in `3–5 kHz` and `5–12 kHz` bands, peak amplitude `<= 0.88`, zero narrowband high-pitched spikes, and confirm `/tmp/zoth-vps-tts-cache` flushed + live broadcast audio restarted cleanly.
2. **Automated Test Suite**:
   - Update and pass `node --no-warnings test-studio-suite.mjs` (including tests for `velvet_cohost` voice preset, `cue` narration-window routing, `/world-asset/*` serving, and `/studio` 3D world controls).
3. **Multi-State Live Screenshot Visual Audit (`capture.mjs` + `read_file`)**:
   - Capture and **visually inspect via `read_file`** screenshots of `/` (`1280×720`) in at least **5 live states**:
     1. Ambient 3D World of Zoth (no popped window — open living plaza + roaming `1nc0gn30` & Pantheon crew)
     2. `1nc0gn30` speaking → Bridge/Velocity spatial window popped cleanly alongside visible 3D characters
     3. `Ghostbyte` speaking → Empire Sentinel spatial window popped cleanly alongside visible 3D characters
     4. GPU Forge / Art Lab narration → Forge/Art spatial window + 3D world Forge Monolith visible
     5. Sponsor narration → Sponsor QR spatial window popped cleanly with readable QR + visible 3D world
   - Also capture & visually inspect `/studio` across mobile/tablet/desktop (`0px` horizontal overflow, `0` console errors).
4. **Live VPS FPS & Stream Health Check**:
   - Deploy cleanly to `<VPS_IP>`, confirm `vps-studio status` is ON AIR (`ffmpeg`, `audio`, `chromium`, `xvfb` all `true`), measure live Chromium FPS & EPYC CPU load on VPS to confirm smooth 3D playback without frame drops, and capture a live `Xvfb :99` snapshot (`/api/snapshot.png`) and inspect it with `read_file`.
5. **Git & Docs**:
   - Update `README.md` for v11.0 and commit cleanly in `/home/zoth/NullAITech/zoth-vps-studio-stream`.
