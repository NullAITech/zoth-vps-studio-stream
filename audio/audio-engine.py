#!/usr/bin/env python3
"""24/7 Sovereign VPS Broadcast Audio Engine v2.0 — Studio Radio Voices + Procedural Stingers + Live Mixer.

Emits continuous 44.1kHz stereo s16le PCM to stdout for direct piping into FFmpeg RTMP:
  /home/zoth/stream/venv/bin/python3 /home/zoth/stream/audio-engine.py | ffmpeg ... -f s16le -ar 44100 -ac 2 -i pipe:0 ...

Upgrades in v2.0:
  - 3 studio personas: 1NC0GN30 (AndrewMultilingualNeural), GHOSTBYTE (AvaMultilingualNeural),
    and STUDIO ANNOUNCER (ChristopherNeural, cinema_deep mastering) for Ad Reads & Breaking News.
  - Multi-band broadcast vocal DSP mastering (HPF, chest warmth, de-mud, presence, de-esser,
    3.2:1 soft-knee compression, -14 LUFS loudness norm) configurable live via /tmp/zoth-stream-voice-cfg.json.
  - Pure-NumPy stereo broadcast stingers (ad_stinger & breaking_chime).
  - Live remote command bus (/tmp/zoth-stream-cmd.json): skip, track (jump to index), say (with optional stinger).
"""
import json
import os
import queue
import random
import re
import sqlite3
import subprocess
import sys
import threading
import time
import wave
from pathlib import Path
import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))
if str(SCRIPT_DIR / "audio") not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR / "audio"))

from voice_master import (
    SR,
    load_voice_config,
    synthesize_voice_wav,
    synthesize_stinger,
    load_wav_pcm,
)

CHUNK_SAMPLES = 4410  # 100ms frames
CHUNK_S = CHUNK_SAMPLES / SR
MUSIC_DIR = Path(os.environ.get("MUSIC_DIR", "/home/zoth/stream/music"))
STATE_FILE = Path(os.environ.get("STREAM_AUDIO_STATE", "/tmp/zoth-stream-audio-state.json"))
CMD_FILE = Path(os.environ.get("STREAM_CMD_FILE", "/tmp/zoth-stream-cmd.json"))
ALERT_FILE = Path(os.environ.get("STREAM_ALERT_FILE", "/tmp/zoth-stream-alert.json"))
AGENTS_DB = Path(os.environ.get("STREAM_DB_PATH", "/home/zoth/agents/state.db"))
GPU_DIR = Path(os.environ.get("STREAM_GPU_DIR", "/home/zoth/vr-workspace/gpu-assets"))
AGY_BIN = Path("/home/zoth/.gemini/antigravity-cli/bin/agy")
HERMES_BIN = Path("/home/zoth/.local/bin/hermes")
GEMINI_LIVE_MODELS = [
    m.strip()
    for m in os.environ.get(
        "ZOTH_STREAM_GEMINI_MODELS",
        "gemini-helium-medium,gemini-4-neon-medium,gemini-4-carbon-medium",
    ).split(",")
    if m.strip()
]
GEMINI_REASONING_EFFORT = os.environ.get("ZOTH_STREAM_GEMINI_EFFORT", "medium").strip() or "medium"
GEMINI_ONLY = os.environ.get("ZOTH_STREAM_GEMINI_ONLY", "1") != "0"


def log(msg: str):
    sys.stderr.write(f"[audio-engine-v2] {msg}\n")
    sys.stderr.flush()


def read_live_telemetry():
    info = {
        "prs": [],
        "pr_total": 126,
        "readme_done": 67,
        "readme_total": 76,
        "runs_ok": 790,
        "load": "0.65",
        "uptime_hrs": 120,
        "gpu_asset": "obsidian_gold_circuit",
        "sites_ok": 8,
        "sites_total": 8,
        "sites_avg_ms": 210,
    }
    try:
        info["load"] = Path("/proc/loadavg").read_text().split()[0]
        up_s = float(Path("/proc/uptime").read_text().split()[0])
        info["uptime_hrs"] = max(1, int(up_s // 3600))
    except Exception:
        pass
    try:
        if GPU_DIR.is_dir():
            dirs = sorted(
                [d.name for d in GPU_DIR.iterdir() if d.is_dir()],
                key=lambda s: int(re.match(r"^(\d+)", s).group(1)) if re.match(r"^(\d+)", s) else 0,
                reverse=True,
            )
            if dirs:
                info["gpu_asset"] = re.sub(r"^\d+-quest3s-pbr-", "", dirs[0])
    except Exception:
        pass
    try:
        if AGENTS_DB.is_file():
            con = sqlite3.connect(f"file:{AGENTS_DB}?mode=ro", uri=True, timeout=15.0)
            cur = con.cursor()
            cur.execute("SELECT target, track, engine, pr_url FROM runs WHERE pr_url LIKE 'https://github.com/%' ORDER BY id DESC LIMIT 5")
            info["prs"] = [{"repo": r[0], "track": r[1], "engine": r[2], "url": r[3]} for r in cur.fetchall()]
            cur.execute("SELECT COUNT(*) FROM runs WHERE pr_url LIKE 'https://github.com/%'")
            info["pr_total"] = int((cur.fetchone() or [0])[0])
            cur.execute("SELECT COUNT(*), SUM(CASE WHEN status IN ('pr_opened','done') THEN 1 ELSE 0 END) FROM readme_queue")
            row = cur.fetchone()
            if row and row[0]:
                info["readme_total"] = int(row[0])
                info["readme_done"] = int(row[1] or 0)
            try:
                cur.execute("SELECT COUNT(*), SUM(ok), AVG(latency_ms) FROM site_health")
                sr = cur.fetchone()
                if sr and sr[0]:
                    info["sites_total"] = int(sr[0])
                    info["sites_ok"] = int(sr[1] or 0)
                    info["sites_avg_ms"] = int(sr[2] or 210)
            except Exception:
                pass
            con.close()
    except Exception as exc:
        log(f"db read warn: {exc}")
    return info


def read_autopilot_stats() -> dict:
    try:
        p = Path("/home/zoth/agents/autopilot-100-live/status.json")
        if p.is_file():
            d = json.loads(p.read_text(encoding="utf-8", errors="ignore"))
            counts = d.get("counts") or {}
            live_sites = [s for s in (d.get("sites") or []) if s.get("status") == "Live"]
            latest = live_sites[-1] if live_sites else {}
            return {
                "live": int(counts.get("live", 99)),
                "total": int(counts.get("total", 100)),
                "latest_slug": str(latest.get("slug", "autopilot-100-museum")).replace("-", " "),
            }
    except Exception:
        pass
    return {"live": 99, "total": 100, "latest_slug": "autopilot 100 museum"}


def query_hermes_ghostbyte(info: dict) -> str | None:
    if not AGY_BIN.is_file():
        if GEMINI_ONLY:
            log("gemini-only mode active, but agy binary missing; skipping live commentary")
            return None
        return None
    ap = read_autopilot_stats()
    prompt = (
        f"You are GhostByte, the expressive AI co-host on Neal Frazier's 24/7 Sovereign VPS livestream alongside 1nc0gn30. "
        f"Canonical verified stats: uptime {info.get('uptime_hrs', 435)}h, EPYC load {info.get('load', '0.5')}, "
        f"{info.get('sites_ok', 12)}/{info.get('sites_total', 12)} sites HTTP 200 avg {info.get('sites_avg_ms', 276)}ms, "
        f"100 Websites S3 autopilot at {ap['live']}/{ap['total']} LIVE (latest: {ap['latest_slug']} — 3D museum with live CRT TVs at 1nc0gn30.github.io/autopilot-100-museum/), "
        f"Unified Zoth at zoth.tech (88 free tools, ZothOS v3.4 with 444 CLIs, Lite v1.3, ZothNet v1.7), "
        f"Notified offline Android vault at notified.space (zero internet permission), "
        f"RAWR AI at rawrai.fun (@dinorawrai, 9 free lessons + ebook), "
        f"AutoBot v4.3 (18 MCP tools), ChromaFlow MR v1.0.4 on Quest 3S, Held v4.1, "
        f"215 public repos (143 on 1nc0gn30 + 72 on NullAITech), 52 Colab Tesla T4 GPU runs ({info.get('gpu_asset', 'obsidian_gold_circuit')}). "
        f"Give ONE crisp, accurate spoken update (22 to 34 words max, plain prose, zero markdown, zero emojis, do not run any tools)."
    )
    blocked_tokens = (
        "weekly limit",
        "/topup",
        "add credits",
        "rate limit",
        "quota",
        "billing",
        "insufficient credit",
        "insufficient balance",
        "http 429",
        "unauthorized",
        "invalid api key",
        "context length",
        "payment required",
        "subscription expired",
    )
    # Strictly Gemini models at medium reasoning effort — zero other AI providers
    for model_id in GEMINI_LIVE_MODELS:
        if not model_id.lower().startswith("gemini-"):
            continue
        try:
            r = subprocess.run(
                [
                    str(AGY_BIN),
                    "--model", model_id,
                    "--effort", GEMINI_REASONING_EFFORT,
                    "--disable-slash-commands",
                    "--print-timeout", "35s",
                    "-p", prompt,
                ],
                cwd="/tmp",
                stdin=subprocess.DEVNULL,
                capture_output=True,
                text=True,
                timeout=45,
            )
            if r.returncode != 0:
                log(f"gemini live take skipped ({model_id} rc={r.returncode}): {(r.stderr or r.stdout)[:120]}")
                continue
            raw = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", (r.stdout or "").strip())
            clean_lines = [
                ln.strip() for ln in raw.splitlines()
                if ln.strip() and not any(tok in ln.lower() for tok in ("session_id", "provider=", "query:", "╭", "╰", "│", "───", "fetching available"))
            ]
            txt = re.sub(r"\s+", " ", re.sub(r"[`*_#>]", "", " ".join(clean_lines))).strip().strip('"').strip("'")
            low = txt.lower()
            if any(bt in low for bt in blocked_tokens):
                log(f"gemini live take blocked ({model_id} quota/error guard): {txt[:96]}")
                continue
            if 10 <= len(txt.split()) <= 52:
                log(f"Gemini ({model_id}, effort={GEMINI_REASONING_EFFORT}) ready")
                return txt
        except Exception as exc:
            log(f"gemini live take skipped ({model_id}): {exc}")
    return None


def synthesize_voice_pcm(speaker: str, text: str, stinger: str | None = None) -> np.ndarray | None:
    wav_path = synthesize_voice_wav(speaker, text)
    if wav_path is None:
        return None
    pcm = load_wav_pcm(wav_path)
    if pcm is None or len(pcm) == 0:
        return None
    cfg = load_voice_config()
    if stinger and cfg.get("stingersEnabled", True):
        st = synthesize_stinger(stinger)
        gap = np.zeros((int(0.12 * SR), 2), dtype=np.float32)
        pcm = np.concatenate([st, gap, pcm], axis=0)
    return pcm


def infer_cue(speaker: str, text: str, explicit_cue: dict | None = None) -> dict:
    """Route any utterance (scripted, Hermes unscripted, sponsor read, or manual say) to its matching 3D landmark, world event & pop-up window."""
    if isinstance(explicit_cue, dict) and explicit_cue.get("window"):
        return {
            "window": str(explicit_cue.get("window", "bridge")),
            "camera": str(explicit_cue.get("camera", "plaza")),
            "characters": list(explicit_cue.get("characters") or [speaker, "1nc0gn30"]),
            "highlight": str(explicit_cue.get("highlight") or ""),
            "worldEvent": str(explicit_cue.get("worldEvent") or ""),
        }
    t = str(text or "").lower()
    if any(k in t for k in ("rawr", "dinorawr", "dinosaur", "daily tools", "daily stack", "toolkit", "stack we use", "autopilot", "100 websites", "100 sites")):
        return {"window": "ecosystem", "camera": "velocity", "characters": [speaker, "1nc0gn30", "chronos"], "highlight": "", "worldEvent": "pulse_wave"}
    if any(k in t for k in ("cursorz", "muse", "pixel 10", "moto g", "phone swarm", "holding phone", "phone cam", "live phone", "promo")):
        return {"window": "phone", "camera": "phone_cam", "characters": [speaker, "ghostbyte", "1nc0gn30"], "highlight": "", "worldEvent": "cursorz_phone_cam"}
    if speaker == "announcer" or any(k in t for k in ("sponsor", "qr code", "757 tech pro", "coastalcurb", "coastal curb", "hatchvb", "hatch v.b.", "coffee", "commercial", "eighty-eight free", "eighty-six free", "open-access", "feature your brand", "hire", "custom ai")):
        return {"window": "sponsor", "camera": "sponsor", "characters": [speaker, "1nc0gn30", "ghostbyte"], "highlight": "", "worldEvent": "sponsor_blimp"}
    if any(k in t for k in ("ghostbyte", "null academy", "world of zoth", "floating", "aurora")):
        return {"window": "bridge", "camera": "hosts", "characters": ["ghostbyte", "1nc0gn30"], "highlight": "", "worldEvent": "ghostbyte_aurora"}
    if any(k in t for k in ("art lab", "quadro", "raymarch", "shader", "mandelbulb", "cathedral", "fractal", "mandala", "digital art", "skybox", "stargate", "portal")):
        return {"window": "art", "camera": "art", "characters": [speaker, "kitsune", "nexus"], "highlight": "", "worldEvent": "stargate_warp"}
    if any(k in t for k in ("pbr", "tesla t4", "cuda", "1024", "material", "forge", "albedo", "quest 3s pbr", "colab")):
        return {"window": "forge", "camera": "forge", "characters": [speaker, "nexus", "kitsune"], "highlight": "", "worldEvent": "colab_forge_drop"}
    if any(k in t for k in ("http 200", "sentinel", "nullai.tech", "nealfrazier.tech", "endpoints", "domains", "latency", "ssl", "sites online")):
        return {"window": "empire", "camera": "citadel", "characters": [speaker, "athena", "lycan"], "highlight": "", "worldEvent": "sentinel_sweep"}
    if any(k in t for k in ("pull request", "github", "readme", "pr ", "prs ", "auditor", "ci auto-healer", "failing workflows", "shipped", "refactor")):
        return {"window": "velocity", "camera": "velocity", "characters": [speaker, "mercury", "ignis"], "highlight": "", "worldEvent": "pr_launch"}
    if any(k in t for k in ("held", "zothos", "zothnet", "zothterm", "quest 3s", " vr", "apk", "app hub", "android", "capsule", "relay")):
        return {"window": "ecosystem", "camera": "velocity", "characters": [speaker, "chronos", "mercury"], "highlight": "", "worldEvent": "pr_launch"}
    if any(k in t for k in ("topology", "mesh", "tailscale", "sovereign stack", "tunnel", "drone")):
        return {"window": "topology", "camera": "drone_cam", "characters": [speaker, "aether", "athena"], "highlight": "", "worldEvent": "pulse_wave"}
    return {"window": "bridge", "camera": "plaza", "characters": ["1nc0gn30", "ghostbyte"], "highlight": "", "worldEvent": "crew_huddle"}


def build_segments(info: dict, current_track: dict) -> list[list[tuple[str, str, dict]]]:
    pr_list = info.get("prs") or []
    latest_pr = pr_list[0]["repo"] if pr_list else "NullAITech/zoth-studio-v2"
    pr_count = max(info.get("pr_total", 126), len(pr_list))
    done_n = info.get("readme_done", 67)
    total_n = info.get("readme_total", 76)
    gpu_asset = info.get("gpu_asset", "obsidian_gold_circuit")
    track_title = current_track.get("title", "Midnight Sovereign")
    track_genre = current_track.get("genre", "Lo-Fi Chillhop")
    up_h = info.get("uptime_hrs", 120)
    load = info.get("load", "0.65")

    ap = read_autopilot_stats()
    ap_live = ap["live"]
    ap_total = ap["total"]
    ap_latest = ap["latest_slug"]
    return [
        [
            ("1nc0gn30", f"Welcome to the 24/7 Sovereign VPS broadcast! Our Gemini Helium Medium autopilot just hit {ap_live} out of {ap_total} websites live — including exhibit 100, The 100-Site Hall, live at 1nc0gn30.github.io slash autopilot-100-museum.", {"window": "bridge", "camera": "hosts", "characters": ["1nc0gn30", "ghostbyte"], "worldEvent": "pulse_wave"}),
            ("ghostbyte", "Walk the obsidian-ivory vaulted hallway and every nearby wall plaque powers on as a live CRT TV with static glitch boot, power-off collapse, and a live-screen cinema modal when you click.", {"window": "topology", "camera": "topology", "characters": ["ghostbyte", "1nc0gn30", "aether"]}),
        ],
        [
            ("announcer", "Unified Zoth is live at zoth.tech — combining Zoth Studio, 88 free local tools, ZothOS version 3.4 with 444 CLI binaries, ZothOS-Lite version 1.3 with 56 curated models, and ZothNet version 1.7 with zero paywalls.", {"window": "sponsor", "camera": "sponsor", "characters": ["announcer", "1nc0gn30"], "highlight": "zoth-studio", "worldEvent": "sponsor_blimp"}),
            ("1nc0gn30", "All 215 public repos are organized cleanly across github.com slash 1nc0gn30 and github.com slash NullAITech — 143 on 1nc0gn30 and 72 inside NullAITech.", {"window": "ecosystem", "camera": "velocity", "characters": ["1nc0gn30", "chronos", "mercury"]}),
        ],
        [
            ("ghostbyte", "New launch spotlight: Notified at notified.space — an offline Android notification vault with zero internet permission, local SQLite search, visual noise maps, and optional Gemma or Qwen LiteRT-LM on-device AI.", {"window": "sponsor", "camera": "sponsor", "characters": ["ghostbyte", "1nc0gn30"], "highlight": "notified-app", "worldEvent": "pulse_wave"}),
            ("1nc0gn30", "And Held version 4.1 adds private on-device LiteRT-LM grounding AI with zero cloud tracking — full transparency policy at nullai.tech slash held slash privacy.", {"window": "ecosystem", "camera": "velocity", "characters": ["1nc0gn30", "chronos", "mercury"]}),
        ],
        [
            ("1nc0gn30", f"GPU Forge spotlight — 52 automated Google Colab CLI runs on Tesla T4 CUDA GPUs forged 16 Quest 3S PBR material packs including {gpu_asset}, plus 10 raymarched fractal loops and 360-degree skyboxes.", {"window": "art", "camera": "art", "characters": ["1nc0gn30", "kitsune", "nexus"], "highlight": gpu_asset, "worldEvent": "colab_forge_drop"}),
            ("ghostbyte", "Everything spins down automatically right after baking so idle cloud GPU spend stays literally zero dollars, feeding directly into ChromaFlow MR version 1.0.4 and World of Zoth VR on Meta Quest 3S.", {"window": "forge", "camera": "forge", "characters": ["ghostbyte", "nexus", "kitsune"], "highlight": gpu_asset, "worldEvent": "colab_forge_drop"}),
        ],
        [
            ("ghostbyte", "Learning AI from scratch? Head to rawrai.fun and follow dinorawrai on Instagram — nine plain-English lessons, a free downloadable AI Basics ebook, and zero jargon taught by a green dinosaur.", {"window": "sponsor", "camera": "sponsor", "characters": ["ghostbyte", "1nc0gn30"], "highlight": "rawr-ai", "worldEvent": "ghostbyte_aurora"}),
            ("1nc0gn30", "Stage 06 rotates the last five cropped Instagram reels from @dinorawrai right beside our production queue for lessons T03, T04, and T05.", {"window": "ecosystem", "camera": "velocity", "characters": ["1nc0gn30", "ghostbyte", "chronos"], "worldEvent": "crew_huddle"}),
        ],
        [
            ("1nc0gn30", "Zoth AutoBot version 4.3 on port 8192 runs 56 OpenAPI 3.1 routes, 18 MCP tools, and 76 synced specialist bots keeping Antigravity, Hermes, and Muse sessions coordinated.", {"window": "ecosystem", "camera": "velocity", "characters": ["1nc0gn30", "chronos", "mercury"], "worldEvent": "crew_huddle"}),
            ("ghostbyte", "And ZothNet version 1.7 brings three-hop and five-hop Sphinx onion routing with pluggable transports across Android and Linux — source live at github.com slash NullAITech slash zothnet.", {"window": "topology", "camera": "topology", "characters": ["ghostbyte", "1nc0gn30", "aether"], "worldEvent": "pulse_wave"}),
        ],
        [
            ("ghostbyte", f"Citadel Sentinel check: {info.get('sites_ok', 12)} of {info.get('sites_total', 12)} production sites are HTTP 200 averaging {info.get('sites_avg_ms', 276)} milliseconds across nullai.tech, zoth.tech, notified.space, rawrai.fun, nealfrazier.tech, and 757tech.pro.", {"window": "empire", "camera": "citadel", "characters": ["ghostbyte", "athena", "lycan"], "worldEvent": "sentinel_sweep"}),
            ("1nc0gn30", "Check out the World of Zoth cyber-RPG too — 20 districts, ten narrated GhostByte AI chapters, and the updated Android APK downloadable free at 1nc0gn30.si.", {"window": "bridge", "camera": "hosts", "characters": ["1nc0gn30", "ghostbyte"], "worldEvent": "ghostbyte_aurora"}),
        ],
        [
            ("announcer", "All 88 Zoth tools, Notified, DinoRAWR AI Basics, World of Zoth, and every site in the 100 Websites sprint stay 100 percent free with zero paywalls. Scan Buy Us a Coffee to help fuel the VPS and GPU forge.", {"window": "sponsor", "camera": "sponsor", "characters": ["announcer", "1nc0gn30", "ghostbyte"], "highlight": "coffee-support", "worldEvent": "stargate_warp"}),
            ("1nc0gn30", f"Now playing {track_title}, {track_genre} mastered live. Need custom AI agents or 48-hour websites? Visit nealfrazier.tech or 757tech.pro — direct senior delivery, zero agency bloat.", {"window": "sponsor", "camera": "gate", "characters": ["1nc0gn30", "ghostbyte"], "highlight": "custom-ai-agents", "worldEvent": "stargate_warp"}),
        ],
    ]


class BroadcastEngine:
    def __init__(self):
        self.tracks = self._load_tracks()
        self.track_idx = 0
        self.track_pcm = np.zeros((SR, 2), dtype=np.float32)
        self.track_pos = 0
        self._load_track(0)

        self.voice_queue: queue.Queue[dict] = queue.Queue(maxsize=16)
        self.active_voice: dict | None = None
        self.voice_pos = 0
        self.music_gain = 0.58
        self.recent_lines: list[dict] = []
        self.lock = threading.Lock()
        self.last_state_write = 0.0
        self.last_cmd_ts = 0
        self.skip_requested = False
        self.jump_track_idx: int | None = None
        self.hermes_live_line: str | None = None
        self.known_pr_urls: set[str] = set()
        self.known_gpu_dirs: set[str] = set()
        self._seed_known_events()

    def _seed_known_events(self):
        try:
            if AGENTS_DB.is_file():
                con = sqlite3.connect(f"file:{AGENTS_DB}?mode=ro", uri=True, timeout=10.0)
                for (u,) in con.execute("SELECT pr_url FROM runs WHERE pr_url LIKE 'https://github.com/%'"):
                    self.known_pr_urls.add(u)
                con.close()
        except Exception:
            pass
        try:
            if GPU_DIR.is_dir():
                for d in GPU_DIR.iterdir():
                    if d.is_dir():
                        self.known_gpu_dirs.add(d.name)
        except Exception:
            pass

    def _emit_alert(self, kind: str, title: str, detail: str, style: str = "gold"):
        try:
            payload = {
                "kind": kind,
                "badge": "BREAKING SHIP" if kind == "PR_SHIPPED" else "GPU FORGE",
                "title": title,
                "detail": detail,
                "style": style,
                "ts": int(time.time() * 1000),
                "expiresAt": int((time.time() + 22) * 1000),
            }
            tmp = ALERT_FILE.with_suffix(".tmp")
            tmp.write_text(json.dumps(payload))
            tmp.replace(ALERT_FILE)
        except Exception:
            pass

    def _event_watcher_loop(self):
        while True:
            time.sleep(15.0)
            try:
                if AGENTS_DB.is_file():
                    con = sqlite3.connect(f"file:{AGENTS_DB}?mode=ro", uri=True, timeout=10.0)
                    rows = con.execute("SELECT target, engine, pr_url FROM runs WHERE pr_url LIKE 'https://github.com/%' ORDER BY id DESC LIMIT 5").fetchall()
                    con.close()
                    for repo, eng, u in rows:
                        if u and u not in self.known_pr_urls:
                            self.known_pr_urls.add(u)
                            self._emit_alert("PR_SHIPPED", f"NEW PR OPENED · {repo}", u.replace("https://github.com/", ""), "gold")
                            l1 = f"Breaking ship alert live on the Sovereign VPS! A fresh verified pull request just opened on {repo}."
                            pcm = synthesize_voice_pcm("announcer", l1, stinger="breaking_chime")
                            if pcm is not None:
                                self.voice_queue.put({
                                    "speaker": "announcer",
                                    "line": l1,
                                    "pcm": pcm,
                                    "cue": {"window": "pr_alert", "camera": "velocity", "characters": ["announcer", "1nc0gn30", "mercury", "ignis"], "highlight": repo},
                                })
                if GPU_DIR.is_dir():
                    for d in sorted(GPU_DIR.iterdir(), key=lambda p: p.name, reverse=True):
                        if d.is_dir() and d.name not in self.known_gpu_dirs:
                            self.known_gpu_dirs.add(d.name)
                            mat = re.sub(r"^\d+-quest3s-pbr-", "", d.name)
                            self._emit_alert("GPU_FORGE", f"QUEST 3S PBR FORGED · {mat}", "Colab Tesla T4 CUDA · 1024x1024 Maps Synced", "cyan")
                            l1 = f"Tesla T4 GPU forge alert! A brand new 1024x1024 Quest 3S PBR material pack just landed on the VPS: {mat}."
                            pcm = synthesize_voice_pcm("1nc0gn30", l1, stinger="breaking_chime")
                            if pcm is not None:
                                self.voice_queue.put({
                                    "speaker": "1nc0gn30",
                                    "line": l1,
                                    "pcm": pcm,
                                    "cue": {"window": "forge", "camera": "forge", "characters": ["1nc0gn30", "nexus", "kitsune"], "highlight": mat},
                                })
            except Exception as exc:
                log(f"event watcher warn: {exc}")

    def _load_tracks(self) -> list[dict]:
        mf = MUSIC_DIR / "manifest.json"
        if mf.is_file():
            data = json.loads(mf.read_text())
            if data:
                return data
        return [{"title": "Midnight Sovereign", "genre": "Lo-Fi Chillhop", "bpm": 84, "path": str(p)} for p in sorted(MUSIC_DIR.glob("*.wav"))]

    def _load_track(self, idx: int):
        if not self.tracks:
            self.track_pcm = np.zeros((SR * 10, 2), dtype=np.float32)
            self.track_pos = 0
            return
        self.track_idx = idx % len(self.tracks)
        tr = self.tracks[self.track_idx]
        p = Path(tr["path"])
        try:
            with wave.open(str(p), "rb") as wf:
                raw = wf.readframes(wf.getnframes())
            arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
            if len(arr) % 2 == 1:
                arr = arr[:-1]
            self.track_pcm = arr.reshape(-1, 2)
            self.track_pos = 0
            log(f"Now playing track [{self.track_idx + 1}/{len(self.tracks)}]: {tr['title']} ({tr['genre']} · {tr['bpm']} BPM)")
        except Exception as exc:
            log(f"track load err {p}: {exc}")
            self.track_pcm = np.zeros((SR * 10, 2), dtype=np.float32)
            self.track_pos = 0

    def current_track_info(self) -> dict:
        if not self.tracks:
            return {"title": "Studio Synth", "genre": "Ambient", "bpm": 84, "progress": 0.0, "index": 1, "total": 1}
        tr = self.tracks[self.track_idx]
        prog = float(self.track_pos) / max(1.0, float(len(self.track_pcm)))
        return {
            "title": tr["title"],
            "genre": tr["genre"],
            "bpm": tr["bpm"],
            "progress": round(min(1.0, max(0.0, prog)), 3),
            "index": self.track_idx + 1,
            "total": len(self.tracks),
        }

    def _write_state(self, voice_rms: float, force: bool = False):
        now = time.monotonic()
        if not force and (now - self.last_state_write) < 0.30:
            return
        self.last_state_write = now
        cfg = load_voice_config()
        personas = cfg.get("personas", {})
        with self.lock:
            av = self.active_voice
            speaking = av is not None and not av.get("pause", False)
            sp = av["speaker"] if speaking else None
            line = av["line"] if av is not None else (self.recent_lines[-1]["line"] if self.recent_lines else "Live from the 24/7 Sovereign VPS — 1nc0gn30 & GhostByte broadcasting autonomous engineering.")
            cue = av.get("cue") if (av is not None and av.get("cue")) else {"window": "none", "camera": "plaza", "characters": ["1nc0gn30", "ghostbyte"], "highlight": ""}
            rec = list(self.recent_lines[-5:])
        pmeta = personas.get(sp, {}) if sp else {}
        payload = {
            "ts": int(time.time() * 1000),
            "engineVersion": "2.2.0",
            "track": self.current_track_info(),
            "cue": cue if speaking else {"window": "none", "camera": "plaza", "characters": ["1nc0gn30", "ghostbyte"], "highlight": ""},
            "host": {
                "speaking": speaking,
                "speaker": sp,
                "displayName": pmeta.get("displayName", "1NC0GN30 × GHOSTBYTE"),
                "role": pmeta.get("role", "Live Studio Co-Hosts"),
                "line": line,
                "level": round(float(voice_rms), 3),
                "recent": rec,
            },
        }
        try:
            tmp = STATE_FILE.with_suffix(".tmp")
            tmp.write_text(json.dumps(payload))
            tmp.replace(STATE_FILE)
        except Exception:
            pass

    def _hermes_bg_loop(self):
        time.sleep(25.0)
        while True:
            try:
                info = read_live_telemetry()
                line = query_hermes_ghostbyte(info)
                if line:
                    with self.lock:
                        self.hermes_live_line = line
                    log(f"Gemini live GhostByte commentary ready ({len(line.split())} words)")
            except Exception as exc:
                log(f"hermes bg warn: {exc}")
            time.sleep(180.0)

    def _cmd_watcher_loop(self):
        while True:
            try:
                if CMD_FILE.is_file():
                    data = json.loads(CMD_FILE.read_text())
                    ts = int(data.get("ts") or 0)
                    if ts > self.last_cmd_ts:
                        self.last_cmd_ts = ts
                        act = data.get("action")
                        if act == "skip":
                            self.skip_requested = True
                            log("Remote command: skip music track")
                        elif act == "track":
                            idx = int(data.get("index", 1)) - 1
                            self.jump_track_idx = max(0, idx)
                            log(f"Remote command: jump to track #{idx + 1}")
                        elif act == "say":
                            raw_sp = str(data.get("speaker") or "1nc0gn30")
                            sp = raw_sp if raw_sp in ("1nc0gn30", "ghostbyte", "announcer") else "1nc0gn30"
                            stinger = data.get("stinger")
                            txt = str(data.get("text") or "").strip()[:320]
                            if txt:
                                log(f"Remote live shoutout queued [{sp}]: {txt[:60]}")
                                cue = infer_cue(sp, txt, data.get("cue"))
                                pcm = synthesize_voice_pcm(sp, txt, stinger=stinger)
                                if pcm is not None and len(pcm) > 0:
                                    self.voice_queue.put({"speaker": sp, "line": txt, "pcm": pcm, "cue": cue})
            except Exception as exc:
                log(f"cmd watcher warn: {exc}")
            time.sleep(0.4)

    def _host_director_loop(self):
        time.sleep(4.0)
        seg_idx = 0
        while True:
            try:
                info = read_live_telemetry()
                tr = self.current_track_info()
                segments = build_segments(info, tr)
                seg = list(segments[seg_idx % len(segments)])
                seg_idx += 1

                with self.lock:
                    hl = self.hermes_live_line
                    self.hermes_live_line = None
                if hl:
                    seg = [
                        ("1nc0gn30", "Let's pull a live unscripted telemetry read straight from GhostByte running on Gemini Helium Medium right here on the VPS.", {"window": "bridge", "camera": "hosts", "characters": ["1nc0gn30", "ghostbyte"]}),
                        ("ghostbyte", hl, infer_cue("ghostbyte", hl)),
                    ]

                ready_turns = []
                for item in seg:
                    speaker, line = item[0], item[1]
                    cue = infer_cue(speaker, line, item[2] if len(item) > 2 else None)
                    st = "ad_stinger" if speaker == "announcer" else None
                    pcm = synthesize_voice_pcm(speaker, line, stinger=st)
                    if pcm is not None and len(pcm) > 0:
                        ready_turns.append({"speaker": speaker, "line": line, "pcm": pcm, "cue": cue})

                for i, turn in enumerate(ready_turns):
                    self.voice_queue.put(turn)
                    if i < len(ready_turns) - 1:
                        silence = np.zeros((int(0.55 * SR), 2), dtype=np.float32)
                        self.voice_queue.put({"speaker": turn["speaker"], "line": turn["line"], "pcm": silence, "pause": True, "cue": turn["cue"]})

                while not self.voice_queue.empty() or self.active_voice is not None:
                    time.sleep(0.5)
                cfg = load_voice_config()
                base_wait = max(14.0, min(90.0, float(cfg.get("banterIntervalSec", 32))))
                time.sleep(random.uniform(base_wait * 0.85, base_wait * 1.2))
            except Exception as exc:
                log(f"host director error: {exc}")
                time.sleep(10.0)

    def run(self):
        threading.Thread(target=self._host_director_loop, daemon=True).start()
        threading.Thread(target=self._cmd_watcher_loop, daemon=True).start()
        threading.Thread(target=self._event_watcher_loop, daemon=True).start()
        threading.Thread(target=self._hermes_bg_loop, daemon=True).start()
        self._write_state(0.0, force=True)

        out = sys.stdout.buffer
        next_tick = time.monotonic()
        cfg_refresh_at = 0.0
        cfg = load_voice_config()

        while True:
            now_m = time.monotonic()
            if now_m - cfg_refresh_at > 2.0:
                cfg = load_voice_config()
                cfg_refresh_at = now_m

            if self.jump_track_idx is not None:
                j = self.jump_track_idx
                self.jump_track_idx = None
                self._load_track(j)
                self._write_state(0.0, force=True)
            elif self.skip_requested:
                self.skip_requested = False
                self._load_track(self.track_idx + 1)
                self._write_state(0.0, force=True)

            m_chunk = np.zeros((CHUNK_SAMPLES, 2), dtype=np.float32)
            rem = CHUNK_SAMPLES
            dst = 0
            while rem > 0:
                avail = len(self.track_pcm) - self.track_pos
                if avail <= 0:
                    self._load_track(self.track_idx + 1)
                    avail = len(self.track_pcm)
                take = min(rem, avail)
                m_chunk[dst : dst + take] = self.track_pcm[self.track_pos : self.track_pos + take]
                self.track_pos += take
                dst += take
                rem -= take

            if self.active_voice is None:
                try:
                    nxt = self.voice_queue.get_nowait()
                    with self.lock:
                        self.active_voice = nxt
                        self.voice_pos = 0
                        if not nxt.get("pause"):
                            self.recent_lines.append({
                                "speaker": nxt["speaker"],
                                "line": nxt["line"],
                                "ts": int(time.time() * 1000),
                            })
                            self.recent_lines = self.recent_lines[-6:]
                    self._write_state(0.35, force=True)
                except queue.Empty:
                    pass

            v_chunk = np.zeros((CHUNK_SAMPLES, 2), dtype=np.float32)
            speaking_now = False
            rms = 0.0
            if self.active_voice is not None:
                vpcm = self.active_voice["pcm"]
                avail_v = len(vpcm) - self.voice_pos
                if avail_v > 0:
                    take_v = min(CHUNK_SAMPLES, avail_v)
                    v_chunk[:take_v] = vpcm[self.voice_pos : self.voice_pos + take_v]
                    self.voice_pos += take_v
                    speaking_now = not self.active_voice.get("pause", False)
                    rms = float(np.sqrt(np.mean(v_chunk ** 2))) * 2.8 if speaking_now else 0.0
                if self.voice_pos >= len(vpcm):
                    with self.lock:
                        self.active_voice = None
                        self.voice_pos = 0
                    self._write_state(0.0, force=True)

            # Silky exponential broadcast auto-ducking envelope + clean distortion-free headroom
            music_bed = max(0.05, min(0.95, float(cfg.get("musicGain", 0.58))))
            duck_floor = max(0.04, min(0.50, float(cfg.get("duckGain", 0.16))))
            voice_gain = max(0.40, min(1.05, float(cfg.get("voiceGain", 0.85))))
            target_gain = duck_floor if speaking_now else music_bed
            alpha = 0.36 if speaking_now else 0.11
            end_gain = self.music_gain + (target_gain - self.music_gain) * alpha
            ramp = np.linspace(self.music_gain, end_gain, CHUNK_SAMPLES, dtype=np.float32)[:, None]
            self.music_gain = end_gain

            mixed = m_chunk * ramp + v_chunk * voice_gain
            # 100% linear below 0.86 (zero odd-order tanh vocal distortion), silky safety knee above 0.86
            abs_m = np.abs(mixed)
            over = np.maximum(0.0, abs_m - 0.86)
            mixed = np.sign(mixed) * (np.minimum(abs_m, 0.86) + 0.08 * np.tanh(over / 0.08))
            pcm_bytes = np.clip(mixed * 32767.0, -32767, 32767).astype(np.int16).tobytes()

            try:
                out.write(pcm_bytes)
                out.flush()
            except BrokenPipeError:
                log("stdout pipe closed, exiting cleanly")
                break

            self._write_state(min(1.0, rms), force=False)

            next_tick += CHUNK_S
            sleep_s = next_tick - time.monotonic()
            if sleep_s > 0:
                time.sleep(sleep_s)
            elif sleep_s < -0.5:
                next_tick = time.monotonic()


if __name__ == "__main__":
    BroadcastEngine().run()
