#!/usr/bin/env python3
"""
Zoth Studio Broadcast Voice Master v2.0
Shared high-craft neural voice synthesis + multi-band SiriusXM/NPR radio DSP mastering
+ pure-NumPy procedural broadcast stingers (zero external sound packs).
Can be imported by audio-engine.py OR called directly by hud-server.mjs (/api/voice/preview).
"""
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np

SR = 44100
TTS_CACHE = Path(os.environ.get("STREAM_TTS_CACHE", "/tmp/zoth-vps-tts-cache"))
TTS_CACHE.mkdir(parents=True, exist_ok=True)
VOICE_CFG_FILE = Path(os.environ.get("STREAM_VOICE_CFG", "/tmp/zoth-stream-voice-cfg.json"))

VOICE_CATALOG = [
    {"id": "en-US-AndrewMultilingualNeural", "label": "Andrew Multilingual (Warm Radio Host)", "gender": "M"},
    {"id": "en-US-AvaMultilingualNeural", "label": "Ava Multilingual (Expressive Co-Host)", "gender": "F"},
    {"id": "en-US-ChristopherNeural", "label": "Christopher (Deep Broadcast Announcer)", "gender": "M"},
    {"id": "en-US-EmmaMultilingualNeural", "label": "Emma Multilingual (Crisp Conversational)", "gender": "F"},
    {"id": "en-US-BrianMultilingualNeural", "label": "Brian Multilingual (Casual Studio)", "gender": "M"},
    {"id": "en-US-SteffanNeural", "label": "Steffan (Rational News Anchor)", "gender": "M"},
    {"id": "en-US-JennyNeural", "label": "Jenny (Friendly Warm)", "gender": "F"},
    {"id": "en-US-GuyNeural", "label": "Guy (Energetic Host)", "gender": "M"},
]

DSP_PRESETS = {
    "velvet_cohost": (
        "aresample=44100,"
        "highpass=f=85,"
        "deesser=i=0.45:m=0.5:f=0.5:s=o,"
        "equalizer=f=215:width_type=q:width=1.0:g=2.5,"
        "equalizer=f=450:width_type=q:width=1.3:g=-1.3,"
        "equalizer=f=3400:width_type=q:width=1.3:g=-3.8,"
        "equalizer=f=5800:width_type=q:width=1.5:g=-5.0,"
        "equalizer=f=7800:width_type=q:width=1.4:g=-4.5,"
        "lowpass=f=8800:poles=2,"
        "acompressor=threshold=-20dB:ratio=2.2:attack=14:release=160:makeup=1.0,"
        "alimiter=limit=0.84:attack=4:release=50,"
        "loudnorm=I=-16:TP=-2.0:LRA=7.5"
    ),
    "broadcast_warm": (
        "aresample=44100,"
        "highpass=f=78,"
        "deesser=i=0.30:m=0.45:f=0.5:s=o,"
        "equalizer=f=155:width_type=q:width=1.1:g=2.4,"
        "equalizer=f=420:width_type=q:width=1.4:g=-1.5,"
        "equalizer=f=3400:width_type=q:width=1.2:g=0.6,"
        "equalizer=f=6800:width_type=q:width=1.8:g=-2.8,"
        "lowpass=f=9800:poles=2,"
        "acompressor=threshold=-19dB:ratio=2.6:attack=10:release=135:makeup=1.4,"
        "alimiter=limit=0.85:attack=4:release=45,"
        "loudnorm=I=-15.5:TP=-2.0:LRA=7"
    ),
    "cinema_deep": (
        "aresample=44100,"
        "highpass=f=68,"
        "deesser=i=0.30:m=0.45:f=0.5:s=o,"
        "equalizer=f=135:width_type=q:width=1.0:g=3.2,"
        "equalizer=f=380:width_type=q:width=1.3:g=-1.8,"
        "equalizer=f=3100:width_type=q:width=1.2:g=0.7,"
        "equalizer=f=6800:width_type=q:width=1.8:g=-3.0,"
        "lowpass=f=9600:poles=2,"
        "acompressor=threshold=-20dB:ratio=3.0:attack=8:release=140:makeup=1.8,"
        "alimiter=limit=0.85:attack=4:release=45,"
        "loudnorm=I=-15.5:TP=-2.0:LRA=6.5"
    ),
    "crisp_studio": (
        "aresample=44100,"
        "highpass=f=88,"
        "deesser=i=0.40:m=0.5:f=0.5:s=o,"
        "equalizer=f=195:width_type=q:width=1.1:g=1.8,"
        "equalizer=f=450:width_type=q:width=1.4:g=-1.4,"
        "equalizer=f=3600:width_type=q:width=1.3:g=-1.5,"
        "equalizer=f=6600:width_type=q:width=1.8:g=-3.2,"
        "lowpass=f=9200:poles=2,"
        "acompressor=threshold=-19dB:ratio=2.3:attack=12:release=145:makeup=1.2,"
        "alimiter=limit=0.84:attack=4:release=50,"
        "loudnorm=I=-16:TP=-2.0:LRA=7"
    ),
    "natural_clean": (
        "aresample=44100,"
        "highpass=f=80,"
        "deesser=i=0.25:m=0.4:f=0.5:s=o,"
        "lowpass=f=9800:poles=2,"
        "acompressor=threshold=-19dB:ratio=2.0:attack=14:release=150:makeup=0.8,"
        "alimiter=limit=0.85:attack=4:release=50,"
        "loudnorm=I=-16:TP=-2.0:LRA=7.5"
    ),
}

DEFAULT_VOICE_CONFIG = {
    "musicGain": 0.58,
    "duckGain": 0.16,
    "voiceGain": 0.85,
    "stingersEnabled": True,
    "banterIntervalSec": 32,
    "personas": {
        "1nc0gn30": {
            "voice": "en-US-AndrewMultilingualNeural",
            "backup": "en-US-BrianMultilingualNeural",
            "rate": "-1%",
            "pitch": "-1Hz",
            "dsp": "broadcast_warm",
            "displayName": "1NC0GN30",
            "role": "Neal Frazier Tech · Host",
        },
        "ghostbyte": {
            "voice": "en-US-EmmaMultilingualNeural",
            "backup": "en-US-JennyNeural",
            "rate": "-2%",
            "pitch": "-8Hz",
            "dsp": "velvet_cohost",
            "displayName": "GHOSTBYTE",
            "role": "NullAI Co-Architect",
        },
        "announcer": {
            "voice": "en-US-ChristopherNeural",
            "backup": "en-US-SteffanNeural",
            "rate": "-4%",
            "pitch": "-3Hz",
            "dsp": "cinema_deep",
            "displayName": "STUDIO ANNOUNCER",
            "role": "Broadcast Sponsor & News",
        },
    },
}


def load_voice_config() -> dict:
    cfg = json.loads(json.dumps(DEFAULT_VOICE_CONFIG))
    try:
        if VOICE_CFG_FILE.is_file():
            raw = json.loads(VOICE_CFG_FILE.read_text())
            if isinstance(raw, dict):
                for k in ("musicGain", "duckGain", "voiceGain", "banterIntervalSec"):
                    if k in raw:
                        cfg[k] = float(raw[k])
                if "stingersEnabled" in raw:
                    cfg["stingersEnabled"] = bool(raw["stingersEnabled"])
                if isinstance(raw.get("personas"), dict):
                    for sp, pdata in raw["personas"].items():
                        if sp in cfg["personas"] and isinstance(pdata, dict):
                            for pk in ("voice", "rate", "pitch", "dsp", "displayName", "role"):
                                if pk in pdata and pdata[pk]:
                                    cfg["personas"][sp][pk] = str(pdata[pk])
    except Exception:
        pass
    return cfg


def pronounce(text: str) -> str:
    t = str(text or "").strip()
    subs = [
        (r"\bzoth\.nullai\.tech\b", "zoth dot null A.I. dot tech"),
        (r"\bnullai\.tech\b", "null A.I. dot tech"),
        (r"\bnealfrazier\.tech\b", "neal frazier dot tech"),
        (r"\bcoastalcurb\.com\b", "coastal curb dot com"),
        (r"\bhatchvb\.com\b", "hatch V.B. dot com"),
        (r"\b1nc0gn30\.si\b", "in-cog-neo dot S.I."),
        (r"\b757tech\.pro\b", "seven-five-seven tech dot pro"),
        (r"\b1nc0gn30\b", "in-cog-neo"),
        (r"\bNullAITech\b", "Null A.I. Tech"),
        (r"\bNullAI\b", "Null A.I."),
        (r"\bZothOS\b", "Zoth O.S."),
        (r"\bZothTerm\b", "Zoth Term"),
        (r"\bZothNet\b", "Zoth Net"),
        (r"\bCoastalCurb\b", "Coastal Curb"),
        (r"\bHatchVB\b", "Hatch V.B."),
        (r"\bQuest 3S\b", "Quest Three S"),
        (r"\bOpenXR\b", "Open X.R."),
        (r"\bWebGL2?\b", "Web G.L."),
        (r"\bSDXL\b", "S.D.X.L."),
        (r"\bQuadro\b", "Quadro"),
        (r"\bAGY\b", "A.G.Y."),
        (r"\bVPS\b", "V.P.S."),
        (r"\bPBR\b", "P.B.R."),
        (r"\bCUDA\b", "koo-dah"),
        (r"\bGPU\b", "G.P.U."),
        (r"\bEPYC\b", "Epic"),
        (r"\bPRs\b", "pull requests"),
        (r"\bPR\b", "pull request"),
        (r"\bCLIs\b", "C.L.I. tools"),
        (r"\bCLI\b", "C.L.I."),
        (r"\bSEO/AEO\b", "S.E.O. and A.E.O."),
        (r"\bSEO\b", "S.E.O."),
        (r"\bAEO\b", "A.E.O."),
        (r"\bREADME\b", "read-me"),
        (r"\bU\+2800\b", "Unicode Braille"),
        (r"\b1024x1024\b", "ten-twenty-four by ten-twenty-four"),
        (r"\b1024²\b", "ten-twenty-four squared"),
        (r"\b1280x720\b", "twelve-eighty by seven-twenty"),
        (r"\b757\b", "seven-five-seven"),
        (r"obsidian_gold_circuit", "obsidian gold circuit"),
        (r"aurora_plasma_tile", "aurora plasma tile"),
        (r"velvet_gold_damask", "velvet gold damask"),
        (r"deep_sea_coral_slate", "deep sea coral slate"),
        (r"zoth-studio-v2", "zoth studio version two"),
        (r"\s+—\s+", ", "),
    ]
    for pat, rep in subs:
        t = re.sub(pat, rep, t, flags=re.IGNORECASE)
    return t


def synthesize_stinger(kind: str = "ad_stinger") -> np.ndarray:
    """Zero-dependency pure-NumPy warm broadcast chime/whoosh stinger (stereo float32 @ 44.1kHz, low-passed)."""
    kernel = np.ones(10, dtype=np.float32) / 10.0
    if kind == "breaking_chime":
        dur = 0.44
        n = int(dur * SR)
        t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
        sig_l = np.zeros(n, dtype=np.float32)
        sig_r = np.zeros(n, dtype=np.float32)
        # Warm velvet studio fifth: D4 (293.66 Hz) -> A4 (440.0 Hz), minimal upper harmonics
        for onset, freq, pan in [(0.0, 293.66, -0.20), (0.14, 440.0, 0.20)]:
            mask = t >= onset
            dt = t[mask] - onset
            env = np.minimum(dt / 0.014, 1.0) * np.exp(-dt * 9.5)
            tone = (np.sin(2 * np.pi * freq * dt) + 0.14 * np.sin(2 * np.pi * freq * 2.0 * dt)) * env * 0.22
            sig_l[mask] += tone * (0.5 - pan * 0.5)
            sig_r[mask] += tone * (0.5 + pan * 0.5)
        sig_l = np.convolve(sig_l, kernel, mode="same")
        sig_r = np.convolve(sig_r, kernel, mode="same")
        return np.stack([sig_l, sig_r], axis=1)

    # Default: ad_stinger — warm D-major-9th studio gold swell, zero harsh high harmonics
    dur = 0.62
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    sig_l = np.zeros(n, dtype=np.float32)
    sig_r = np.zeros(n, dtype=np.float32)
    notes = [(0.00, 220.00, -0.32), (0.05, 293.66, -0.10), (0.10, 369.99, 0.10), (0.15, 440.00, 0.32)]
    for onset, freq, pan in notes:
        mask = t >= onset
        dt = t[mask] - onset
        env = np.minimum(dt / 0.018, 1.0) * np.exp(-dt * 6.5)
        tone = (
            0.84 * np.sin(2 * np.pi * freq * dt)
            + 0.14 * np.sin(2 * np.pi * freq * 2.0 * dt)
        ) * env * 0.18
        sig_l[mask] += tone * (0.55 - pan * 0.45)
        sig_r[mask] += tone * (0.55 + pan * 0.45)
    # Soft deeply low-passed silk whoosh
    rng = np.random.default_rng(757)
    noise = rng.standard_normal(n).astype(np.float32)
    w_env = np.sin(np.pi * np.clip(t / 0.28, 0.0, 1.0)) ** 2 * (t < 0.28)
    whoosh = np.convolve(noise, np.ones(48, dtype=np.float32) / 48.0, mode="same") * w_env * 0.05
    sig_l = np.convolve(sig_l + whoosh, kernel, mode="same")
    sig_r = np.convolve(sig_r + whoosh, kernel, mode="same")
    return np.clip(np.stack([sig_l, sig_r], axis=1), -0.82, 0.82)


def synthesize_voice_wav(
    speaker: str,
    text: str,
    voice_override: str | None = None,
    rate_override: str | None = None,
    pitch_override: str | None = None,
    dsp_override: str | None = None,
    out_path: Path | None = None,
) -> Path | None:
    cfg = load_voice_config()
    pmeta = cfg["personas"].get(speaker, cfg["personas"]["1nc0gn30"])
    vid = voice_override or pmeta["voice"]
    backup = pmeta.get("backup") or "en-US-BrianMultilingualNeural"
    rate = rate_override or pmeta.get("rate", "+0%")
    pitch = pitch_override or pmeta.get("pitch", "+0Hz")
    dsp_name = dsp_override or pmeta.get("dsp", "broadcast_warm")
    af = DSP_PRESETS.get(dsp_name, DSP_PRESETS["broadcast_warm"])

    spoken = pronounce(text)
    key = hashlib.sha256(f"v3|{speaker}|{vid}|{rate}|{pitch}|{dsp_name}|{spoken}".encode("utf-8")).hexdigest()[:18]
    wav_path = out_path if out_path is not None else (TTS_CACHE / f"v3_{speaker}_{key}.wav")
    if out_path is None and wav_path.is_file() and wav_path.stat().st_size > 4000:
        return wav_path

    raw_mp3 = TTS_CACHE / f"raw_{speaker}_{key}.mp3"
    ok = False
    import edge_tts

    for try_vid in (vid, backup):
        try:
            async def _gen():
                c = edge_tts.Communicate(spoken, try_vid, rate=rate, pitch=pitch)
                await c.save(str(raw_mp3))

            asyncio.run(_gen())
            if raw_mp3.is_file() and raw_mp3.stat().st_size > 1000:
                ok = True
                break
        except Exception as exc:
            sys.stderr.write(f"[voice-master] edge-tts fail ({try_vid}): {exc}\n")
            raw_mp3.unlink(missing_ok=True)
    if not ok:
        return None

    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw_mp3),
                "-af", af,
                "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
                str(wav_path),
            ],
            check=True,
            timeout=25,
        )
    except Exception as exc:
        sys.stderr.write(f"[voice-master] ffmpeg master fail: {exc}\n")
        raw_mp3.unlink(missing_ok=True)
        return None
    raw_mp3.unlink(missing_ok=True)

    # Keep newest 90 mastered clips in cache
    if out_path is None:
        try:
            wavs = sorted(TTS_CACHE.glob("v3_*.wav"), key=lambda p: p.stat().st_mtime, reverse=True)
            for old in wavs[90:]:
                old.unlink(missing_ok=True)
        except Exception:
            pass
    return wav_path


def load_wav_pcm(wav_path: Path) -> np.ndarray | None:
    try:
        with wave.open(str(wav_path), "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        if len(arr) % 2 == 1:
            arr = arr[:-1]
        return arr.reshape(-1, 2)
    except Exception:
        return None


def main_cli():
    """CLI entry for /api/voice/preview: voice_master.py <speaker> <out.wav> [voice] [rate] [pitch] [dsp] < text"""
    if len(sys.argv) < 3:
        sys.exit(2)
    speaker = sys.argv[1]
    out_wav = Path(sys.argv[2])
    voice = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != "-" else None
    rate = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != "-" else None
    pitch = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] != "-" else None
    dsp = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] != "-" else None
    text = sys.stdin.read().strip()[:320]
    if not text:
        sys.exit(3)
    res = synthesize_voice_wav(speaker, text, voice, rate, pitch, dsp, out_path=out_wav)
    if res is None or not res.is_file():
        sys.exit(4)
    print(f"OK {res.stat().st_size}")


if __name__ == "__main__":
    main_cli()
