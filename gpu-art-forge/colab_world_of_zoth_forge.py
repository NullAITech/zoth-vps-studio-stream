#!/usr/bin/env python3
"""
Colab Tesla T4 / L4 / A100 CUDA — World of Zoth 3D Broadcast Asset & Terrain Forge (v12.0)
Forges on live NVIDIA CUDA GPU:
  1. 4 seamless horizontally-wrappable 1536x420 obsidian-gold 3D horizon skybox panoramas
     (obsidian_aurora, solar_forge, cyber_eclipse, emerald_citadel) via SDXL-Turbo fp16
  2. 4 1280x720 SDXL-Turbo CUDA art-gallery masterpieces (t4-obsidian-citadel, t4-quantum-reef,
     t4-cyber-astrolabe, t4-emerald-monolith) for the 3D Art Monolith & Art Lab
  3. PyTorch CUDA-computed 3D Obsidian Canyon Perimeter Terrain Heightfield (world-terrain.json)
  4. PyTorch CUDA-raymarched Sacred Circuit Sanctuary Floor Emblem (sanctuary-seal.png)
  5. Verified GPU provenance manifest (colab-forge-manifest.json)
Bundles everything into /content/world_forge_bundle.tar.gz for one-shot download.
"""
import gc
import json
import math
import os
import subprocess
import sys
import tarfile
import time
from datetime import datetime, timezone
from pathlib import Path

def ensure_pkgs():
    needed = []
    for mod, pkg in [
        ("diffusers", "diffusers"),
        ("transformers", "transformers"),
        ("accelerate", "accelerate"),
        ("safetensors", "safetensors"),
        ("PIL", "pillow"),
    ]:
        try:
            __import__(mod)
        except ImportError:
            needed.append(pkg)
    if needed:
        print(f"[deps] Installing: {', '.join(needed)}", flush=True)
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--upgrade", *needed])

ensure_pkgs()

import numpy as np
import torch
from PIL import Image, ImageEnhance
from diffusers import AutoPipelineForText2Image

assert torch.cuda.is_available(), "CUDA GPU required!"
GPU_NAME = torch.cuda.get_device_name(0)
GPU_PROPS = torch.cuda.get_device_properties(0)
VRAM_GB = round(GPU_PROPS.total_memory / (1024 ** 3), 2)
CUDA_VER = torch.version.cuda or "unknown"
print(f"[cuda] Active GPU: {GPU_NAME} ({VRAM_GB} GB VRAM, CUDA {CUDA_VER})", flush=True)

ROOT = Path("/content/world_forge_out")
SKY_DIR = ROOT / "world-assets" / "skyboxes"
WORLD_DIR = ROOT / "world-assets"
ART_DIR = ROOT / "art-gallery"
for d in (SKY_DIR, WORLD_DIR, ART_DIR):
    d.mkdir(parents=True, exist_ok=True)

t_total = time.monotonic()

# ---------------------------------------------------------------------------
# 1. PyTorch CUDA Procedural 3D Obsidian Canyon Terrain Heightfield
# ---------------------------------------------------------------------------
t0 = time.monotonic()
device = torch.device("cuda")
N_SEG = 40
RINGS = [
    {"name": "inner_ridge", "r": 25.5, "baseH": 2.4, "amp": 4.2, "seed": 1.3},
    {"name": "mid_peaks",   "r": 33.0, "baseH": 5.2, "amp": 7.8, "seed": 4.7},
    {"name": "outer_spire", "r": 42.0, "baseH": 8.0, "amp": 10.5, "seed": 9.1},
]
angles = torch.linspace(0.0, 2.0 * math.pi, N_SEG + 1, device=device)[:-1]
terrain_rings = []
for ring in RINGS:
    # Multi-octave CUDA harmonic ridge noise + angular sanctuary gate carvings
    s = ring["seed"]
    h = (
        0.48 * torch.abs(torch.sin(angles * 3.0 + s))
        + 0.28 * torch.abs(torch.cos(angles * 7.0 - s * 1.7))
        + 0.16 * torch.sin(angles * 11.0 + s * 2.3).clamp(min=0.0)
        + 0.08 * torch.abs(torch.sin(angles * 17.0 + s * 0.8))
    )
    # Carve low viewing sightline along front camera corridor (+Z around pi/2)
    front_gate = 1.0 - 0.72 * torch.exp(-((angles - math.pi * 0.5) ** 2) / 0.42)
    elev = (ring["baseH"] + ring["amp"] * h) * front_gate
    vein = torch.sigmoid((h - 0.52) * 7.0)
    # Normalize radial coordinates + elevation
    xs = ring["r"] * torch.cos(angles)
    zs = ring["r"] * torch.sin(angles) - 4.0
    pts = []
    for i in range(N_SEG):
        pts.append([
            round(float(xs[i].item()), 2),
            round(float(elev[i].item()), 2),
            round(float(zs[i].item()), 2),
            round(float(vein[i].item()), 2),
        ])
    terrain_rings.append({"name": ring["name"], "radius": ring["r"], "points": pts})

terrain_ms = round((time.monotonic() - t0) * 1000.0, 2)
(WORLD_DIR / "world-terrain.json").write_text(json.dumps({
    "version": "12.0",
    "gpu": GPU_NAME,
    "cudaVersion": CUDA_VER,
    "computeMs": terrain_ms,
    "segments": N_SEG,
    "rings": terrain_rings,
}))
print(f"[cuda] Forged 3D terrain contour mesh ({N_SEG}x3 verts) in {terrain_ms}ms", flush=True)

# ---------------------------------------------------------------------------
# 2. PyTorch CUDA Raymarched Sacred Circuit Sanctuary Floor Emblem (512x512 RGBA)
# ---------------------------------------------------------------------------
t0 = time.monotonic()
SZ = 512
lin = torch.linspace(-1.0, 1.0, SZ, device=device)
yy, xx = torch.meshgrid(lin, lin, indexing="ij")
r = torch.sqrt(xx * xx + yy * yy)
ang = torch.atan2(yy, xx)

# Concentric geometric gold rings + 12-spoke Pantheon circuit compass + hex lattice
ring1 = torch.exp(-((r - 0.86) / 0.012) ** 2)
ring2 = torch.exp(-((r - 0.64) / 0.010) ** 2)
ring3 = torch.exp(-((r - 0.40) / 0.008) ** 2)
ring4 = torch.exp(-((r - 0.22) / 0.014) ** 2)
ticks = torch.exp(-((r - 0.75) / 0.085) ** 2) * (torch.cos(ang * 24.0) > 0.88).float()
spokes = torch.exp(-(torch.abs(torch.sin(ang * 6.0)) * r / 0.011) ** 2) * ((r > 0.22) & (r < 0.86)).float()
hex_ang = torch.remainder(ang + math.pi, math.pi / 3.0) - (math.pi / 6.0)
hex_r = r * torch.cos(hex_ang)
hex_ring = torch.exp(-((hex_r - 0.50) / 0.009) ** 2) * (r < 0.85).float()
nodes = torch.exp(-(((r - 0.64) ** 2 + (torch.sin(ang * 6.0) * 0.28) ** 2) / 0.0012))

gold_mask = (ring1 + ring2 * 0.9 + ticks * 0.7 + hex_ring * 0.95 + nodes * 1.2).clamp(0.0, 1.0)
cyan_mask = (ring3 + ring4 * 0.9 + spokes * 0.65).clamp(0.0, 1.0)
glow = torch.exp(-((r - 0.52) / 0.30) ** 2) * 0.18
fade_edge = torch.clamp((0.98 - r) / 0.12, 0.0, 1.0)

R = (gold_mask * 0.97 + cyan_mask * 0.14 + glow * 0.85).clamp(0.0, 1.0)
G = (gold_mask * 0.75 + cyan_mask * 0.84 + glow * 0.62).clamp(0.0, 1.0)
B = (gold_mask * 0.18 + cyan_mask * 0.95 + glow * 0.20).clamp(0.0, 1.0)
A = ((gold_mask * 0.92 + cyan_mask * 0.82 + glow) * fade_edge).clamp(0.0, 1.0)

rgba = torch.stack([R, G, B, A], dim=-1).mul(255.0).byte().cpu().numpy()
Image.fromarray(rgba, mode="RGBA").save(WORLD_DIR / "sanctuary-seal.png", optimize=True)
seal_ms = round((time.monotonic() - t0) * 1000.0, 2)
print(f"[cuda] Forged 512x512 Sacred Circuit Sanctuary Seal in {seal_ms}ms", flush=True)

# ---------------------------------------------------------------------------
# 3. Load SDXL-Turbo fp16 on Tesla T4 CUDA for Skybox Panoramas + Art Gallery
# ---------------------------------------------------------------------------
t0 = time.monotonic()
if "pipe" in globals():
    try:
        del pipe
    except Exception:
        pass
gc.collect()
torch.cuda.empty_cache()
pipe = AutoPipelineForText2Image.from_pretrained(
    "stabilityai/sdxl-turbo", dtype=torch.float16, variant="fp16"
).to("cuda")
pipe.set_progress_bar_config(disable=True)
if hasattr(pipe, "enable_attention_slicing"):
    pipe.enable_attention_slicing()
if hasattr(pipe, "enable_vae_slicing"):
    pipe.enable_vae_slicing()
elif hasattr(getattr(pipe, "vae", None), "enable_slicing"):
    pipe.vae.enable_slicing()
load_ms = round((time.monotonic() - t0) * 1000.0, 1)
print(f"[sdxl-turbo] Loaded on {GPU_NAME} in {load_ms}ms", flush=True)

def make_seamless_horizon(pil_img: Image.Image, out_w=1536, out_h=420) -> Image.Image:
    """Create horizontally seamless panoramic skybox with obsidian fade into floor horizon."""
    img = pil_img.resize((out_w, out_h), Image.Resampling.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(1.12)
    arr = np.asarray(img, dtype=np.float32) / 255.0
    # Cross-fade left/right 12% edges via rolled blend so 360-degree yaw scroll has zero seam
    blend_w = int(out_w * 0.12)
    rolled = np.roll(arr, out_w // 2, axis=1)
    mask = np.ones((1, out_w, 1), dtype=np.float32)
    ramp = np.linspace(0.0, 1.0, blend_w, dtype=np.float32)
    mask[0, :blend_w, 0] = ramp
    mask[0, -blend_w:, 0] = ramp[::-1]
    seam_free = arr * mask + rolled * (1.0 - mask)

    # Vertical atmospheric vignette: blend top into #030607 and bottom into #040707
    y = np.linspace(0.0, 1.0, out_h, dtype=np.float32)[:, None, None]
    top_fade = np.clip(y / 0.16, 0.0, 1.0)
    bot_fade = np.clip((1.0 - y) / 0.24, 0.0, 1.0)
    # Keep moody dark broadcast exposure (never washes out neon HUD/crew!)
    v_gain = (top_fade * bot_fade) * 0.72
    bg = np.array([[[4.0 / 255.0, 7.0 / 255.0, 7.0 / 255.0]]], dtype=np.float32)
    final = bg * (1.0 - v_gain) + seam_free * v_gain
    out = np.clip(final * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(out, mode="RGB")

SKYBOXES = [
    (
        "obsidian_aurora",
        "Obsidian Aurora Sanctuary",
        "ultra wide panoramic cyberpunk sci-fi horizon skyline at midnight, distant matte black obsidian monolithic spires, subtle glowing emerald and electric cyan aurora curtains in dark starry sky, delicate 24k gold horizon mist, atmospheric octane render, dark luxury aesthetic, no text, no watermark",
    ),
    (
        "solar_forge",
        "Solar GPU Forge Horizon",
        "ultra wide panoramic sci-fi volcanic obsidian mountain horizon at night, massive distant golden orbital ring in deep dark sky, subtle molten 24k gold light veins and glowing amber nebula clouds on the horizon, architectural concept art, moody dark exposure, no text, no watermark",
    ),
    (
        "cyber_eclipse",
        "Quantum Cyber Eclipse",
        "ultra wide panoramic dark cosmic horizon, distant floating obsidian geometric monoliths silhouetted against a dramatic dark solar eclipse with crisp thin 24k gold corona and subtle cyan nebula wisps, deep space dark aesthetic, 8k concept art, no text, no watermark",
    ),
    (
        "emerald_citadel",
        "Emerald Citadel Skyline",
        "ultra wide panoramic futuristic dark fortress skyline across a misty obsidian valley, distant slender obsidian towers with tiny emerald green and warm gold beacon lights, deep twilight teal sky, atmospheric matte painting, dark broadcast backdrop, no text, no watermark",
    ),
]

sky_meta = []
for idx, (slug, title, prompt) in enumerate(SKYBOXES, 1):
    ts = time.monotonic()
    gen = torch.Generator("cuda").manual_seed(91200 + idx * 17)
    with torch.inference_mode():
        raw = pipe(
            prompt=prompt,
            num_inference_steps=4,
            guidance_scale=0.0,
            width=1024,
            height=384,
            generator=gen,
        ).images[0]
    torch.cuda.empty_cache()
    pano = make_seamless_horizon(raw, 1536, 420)
    out_file = SKY_DIR / f"{slug}.jpg"
    pano.save(out_file, format="JPEG", quality=86, optimize=True)
    ms = round((time.monotonic() - ts) * 1000.0, 1)
    kb = round(out_file.stat().st_size / 1024.0, 1)
    sky_meta.append({"id": slug, "title": title, "file": f"skyboxes/{slug}.jpg", "renderMs": ms, "sizeKb": kb})
    print(f"[skybox {idx}/{len(SKYBOXES)}] {slug}.jpg ({kb} KB) on {GPU_NAME} in {ms}ms", flush=True)

# ---------------------------------------------------------------------------
# 4. 4 Colab Tesla T4 CUDA Broadcast Art Pieces (saved to world-assets/colab-art/)
#    Kept in world-assets/colab-art/ AND optionally synced to art-gallery/
# ---------------------------------------------------------------------------
COLAB_ART_DIR = WORLD_DIR / "colab-art"
COLAB_ART_DIR.mkdir(parents=True, exist_ok=True)
ART_PIECES = [
    (
        "t4-obsidian-citadel",
        "Obsidian Sovereign Citadel",
        "Colab Tesla T4 CUDA · Architectural Lightscape",
        "gold",
        "ultra-detailed futuristic brutalist obsidian glass cathedral interior, molten 24k gold geometric light veins, subtle emerald volumetric fog, architectural photography, 8k octane render, crisp dark aesthetic, no text",
    ),
    (
        "t4-quantum-reef",
        "Bioluminescent Quantum Reef",
        "Colab Tesla T4 CUDA · Generative Organic Form",
        "cyan",
        "abstract generative digital art sculpture, translucent obsidian crystal coral with glowing electric cyan and liquid 24k gold filigree filaments, studio macro rim lighting, dark background, 8k, no text",
    ),
    (
        "t4-cyber-astrolabe",
        "Celestial Brass Astrolabe",
        "Colab Tesla T4 CUDA · Orbital Mechanical Art",
        "gold",
        "intricate 3d astronomical astrolabe made of dark matte titanium and polished 24k gold rings suspended in deep obsidian space, delicate emerald laser calibration rays, hyperreal studio lighting, no text",
    ),
    (
        "t4-emerald-monolith",
        "Emerald Data Monolith",
        "Colab Tesla T4 CUDA · Minimalist Sculpture",
        "em",
        "monolithic dark obsidian obelisk floating over calm black mirror water, subtle glowing emerald and gold topographic contour lines carved into stone, cinematic atmospheric lighting, 8k, no text",
    ),
]

art_meta = []
for idx, (slug, title, subtitle, accent, prompt) in enumerate(ART_PIECES, 1):
    ts = time.monotonic()
    gen = torch.Generator("cuda").manual_seed(75700 + idx)
    with torch.inference_mode():
        img = pipe(
            prompt=prompt,
            num_inference_steps=4,
            guidance_scale=0.0,
            width=1024,
            height=576,
            generator=gen,
        ).images[0]
    torch.cuda.empty_cache()
    img = img.resize((1280, 720), Image.Resampling.LANCZOS)
    # Save compact high-quality JPEG for fast 3D Monolith blitting + PNG in art-gallery
    jpg_out = COLAB_ART_DIR / f"{slug}.jpg"
    img.save(jpg_out, format="JPEG", quality=88, optimize=True)
    dest = ART_DIR / slug
    dest.mkdir(parents=True, exist_ok=True)
    img.save(dest / "still.png", optimize=True)
    ms = round((time.monotonic() - ts) * 1000.0, 1)
    piece_meta = {
        "id": slug,
        "title": title,
        "subtitle": subtitle,
        "shader": "stabilityai/sdxl-turbo",
        "gpu": GPU_NAME,
        "vramGb": VRAM_GB,
        "accent": accent,
        "stillSize": "1280x720",
        "renderMs": ms,
        "worldUrl": f"/world-asset/colab-art/{slug}.jpg",
    }
    (dest / "meta.json").write_text(json.dumps(piece_meta, indent=2))
    art_meta.append(piece_meta)
    print(f"[colab-art {idx}/{len(ART_PIECES)}] {slug} on {GPU_NAME} in {ms}ms", flush=True)

total_sec = round(time.monotonic() - t_total, 2)
manifest = {
    "version": "12.0",
    "forgedAt": datetime.now(timezone.utc).isoformat(),
    "gpu": GPU_NAME,
    "vramGb": VRAM_GB,
    "cudaVersion": CUDA_VER,
    "totalSec": total_sec,
    "terrainComputeMs": terrain_ms,
    "sealComputeMs": seal_ms,
    "skyboxes": sky_meta,
    "colabArt": art_meta,
}
(WORLD_DIR / "colab-forge-manifest.json").write_text(json.dumps(manifest, indent=2))

bundle = Path("/content/world_forge_bundle.tar.gz")
with tarfile.open(bundle, "w:gz") as tf:
    tf.add(WORLD_DIR, arcname="world-assets")
    tf.add(ART_DIR, arcname="art-gallery")

bundle_mb = round(bundle.stat().st_size / (1024 * 1024), 2)
print(f"[DONE] Forged complete World of Zoth GPU bundle: {bundle} ({bundle_mb} MB) in {total_sec}s on {GPU_NAME}", flush=True)
