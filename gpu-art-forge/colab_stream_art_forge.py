#!/usr/bin/env python3
"""
Colab Tesla T4 / L4 / A100 CUDA Broadcast Digital Art Forge (for Zoth VPS Stream Art Lab)
Generates 1280x720 high-craft generative digital art masterpieces using SDXL-Turbo fp16
with obsidian, 24K liquid gold, emerald, and electric cyan broadcast art direction.
Outputs ready-to-sync folders into /content/stream_art_gallery/ with still.png + meta.json.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

def ensure_pkgs():
    needed = []
    for mod, pkg in [("diffusers", "diffusers"), ("transformers", "transformers"), ("accelerate", "accelerate"), ("safetensors", "safetensors"), ("PIL", "pillow")]:
        try:
            __import__(mod)
        except ImportError:
            needed.append(pkg)
    if needed:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--upgrade", *needed])

ensure_pkgs()

import torch
from diffusers import AutoPipelineForText2Image

assert torch.cuda.is_available(), "CUDA GPU required!"
GPU_NAME = torch.cuda.get_device_name(0)
OUT_DIR = Path(os.environ.get("ART_OUT_DIR", "/content/stream_art_gallery"))
OUT_DIR.mkdir(parents=True, exist_ok=True)

pipe = AutoPipelineForText2Image.from_pretrained(
    "stabilityai/sdxl-turbo", dtype=torch.float16, variant="fp16"
).to("cuda")
pipe.set_progress_bar_config(disable=True)
if hasattr(pipe, "enable_vae_slicing"):
    pipe.enable_vae_slicing()
elif hasattr(getattr(pipe, "vae", None), "enable_slicing"):
    pipe.vae.enable_slicing()

PIECES = [
    ("t4-obsidian-citadel", "Obsidian Sovereign Citadel", "SDXL-Turbo CUDA · Architectural Lightscape", "gold",
     "ultra-detailed futuristic brutalist obsidian glass cathedral interior, molten 24k gold geometric light veins, subtle emerald volumetric fog, architectural photography, 8k octane render, crisp dark aesthetic, no text"),
    ("t4-quantum-reef", "Bioluminescent Quantum Reef", "SDXL-Turbo CUDA · Generative Organic Form", "cyan",
     "abstract generative digital art sculpture, translucent obsidian crystal coral with glowing electric cyan and liquid 24k gold filigree filaments, studio macro rim lighting, dark background, 8k, no text"),
    ("t4-cyber-astrolabe", "Celestial Brass Astrolabe", "SDXL-Turbo CUDA · Orbital Mechanical Art", "gold",
     "intricate 3d astronomical astrolabe made of dark matte titanium and polished 24k gold rings suspended in deep obsidian space, delicate emerald laser calibration rays, hyperreal studio lighting, no text"),
    ("t4-emerald-monolith", "Emerald Data Monolith", "SDXL-Turbo CUDA · Minimalist Sculpture", "em",
     "monolithic dark obsidian obelisk floating over calm black mirror water, subtle glowing emerald and gold topographic contour lines carved into stone, cinematic atmospheric lighting, 8k, no text"),
]

for idx, (slug, title, subtitle, accent, prompt) in enumerate(PIECES, 1):
    t0 = time.monotonic()
    gen = torch.Generator("cuda").manual_seed(75700 + idx)
    img = pipe(prompt=prompt, num_inference_steps=4, guidance_scale=0.0, width=1024, height=576, generator=gen).images[0]
    img = img.resize((1280, 720))
    dest = OUT_DIR / slug
    dest.mkdir(parents=True, exist_ok=True)
    img.save(dest / "still.png", optimize=True)
    ms = round((time.monotonic() - t0) * 1000.0, 1)
    (dest / "meta.json").write_text(json.dumps({
        "id": slug,
        "title": title,
        "subtitle": subtitle,
        "shader": "stabilityai/sdxl-turbo",
        "gpu": GPU_NAME,
        "accent": accent,
        "stillSize": "1280x720",
        "renderMs": ms,
    }, indent=2))
    print(f"[FORGED {idx}/{len(PIECES)}] {slug} on {GPU_NAME} in {ms}ms", flush=True)
