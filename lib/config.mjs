import fs from 'node:fs';
import path from 'node:path';

export const HUD_VERSION = '12.5.0';
export const HOME = process.env.HOME || '/home/zoth';
export const STREAM_DIR = process.env.STREAM_DIR || path.join(HOME, 'stream');
export const DB_PATH = process.env.STREAM_DB_PATH || path.join(HOME, 'agents', 'state.db');
export const GPU_DIR = process.env.STREAM_GPU_DIR || path.join(HOME, 'vr-workspace', 'gpu-assets');
export const ART_DIR = process.env.STREAM_ART_DIR || path.join(STREAM_DIR, 'art-gallery');
export const WORLD_ASSETS_DIR = process.env.STREAM_WORLD_ASSETS_DIR || path.join(STREAM_DIR, 'world-assets');
export const MUSIC_MANIFEST_PATH = process.env.STREAM_MUSIC_MANIFEST || path.join(STREAM_DIR, 'music', 'manifest.json');
export const AUDIO_PY_BIN = process.env.STREAM_AUDIO_PY || (fs.existsSync(path.join(STREAM_DIR, 'venv', 'bin', 'python3')) ? path.join(STREAM_DIR, 'venv', 'bin', 'python3') : '/opt/zothos-ai-env/bin/python3');
export const AUDIO_LOG_FILE = process.env.STREAM_AUDIO_LOG || '/tmp/audio-engine.log';
export const CHROME_LOG_FILE = process.env.STREAM_CHROME_LOG || '/tmp/chrome-stream.log';
export const PORT = Number(process.env.STREAM_HUD_PORT || 8799);
export const HOST = process.env.STREAM_HUD_HOST || '127.0.0.1';
export const STREAM_DISPLAY = process.env.STREAM_DISPLAY || ':99';

const STATE_PREFIX = process.env.STREAM_STATE_PREFIX || '/tmp/zoth-stream';
export const LAT_HIST_FILE = process.env.STREAM_LAT_HIST_FILE || '/tmp/zoth-site-latency-history.json';
export const SCENE_FILE = `${STATE_PREFIX}-scene.json`;
export const ALERT_FILE = `${STATE_PREFIX}-alert.json`;
export const CMD_FILE = `${STATE_PREFIX}-cmd.json`;
export const AUDIO_STATE_FILE = process.env.STREAM_AUDIO_STATE_FILE || '/tmp/zoth-stream-audio-state.json';
export const PBR_PIN_FILE = `${STATE_PREFIX}-pbr.json`;
export const TICKER_FILE = `${STATE_PREFIX}-ticker.json`;
export const ECOSYSTEM_FILE = `${STATE_PREFIX}-ecosystem.json`;
export const PRESETS_FILE = `${STATE_PREFIX}-chyron-presets.json`;
export const ADS_FILE = `${STATE_PREFIX}-ads.json`;
export const ART_STATE_FILE = `${STATE_PREFIX}-art.json`;
export const WORLD_STATE_FILE = `${STATE_PREFIX}-world.json`;
export const VOICE_CFG_FILE = `${STATE_PREFIX}-voice-cfg.json`;
export const SNAPSHOT_FILE = `${STATE_PREFIX}-live-snap.png`;
export const PHONE_FEED_FILE = `${STATE_PREFIX}-phone-feed.json`;
export const PHONE_FRAME_DIR = `${STATE_PREFIX}-phone-frames`;
export const LAPTOP_STATE_FILE = '/tmp/zoth-laptop-state.json';

export const VALID_SCENES = ['bridge', 'empire', 'forge', 'topology', 'velocity', 'ecosystem', 'art', 'sponsor', 'phone'];
export const VALID_ALERT_STYLES = ['gold', 'cyan', 'em', 'crimson'];
export const VALID_AD_ACCENTS = ['gold', 'cyan', 'em', 'crimson', 'violet'];
export const VALID_ART_MODES = ['gpu_gallery', 'clifford', 'mandala', 'flow_silk'];
export const VALID_CAMERAS = ['auto', 'plaza', 'citadel', 'forge', 'topology', 'velocity', 'art', 'sponsor', 'hosts', 'gate', 'drone_cam', 'phone_cam'];
export const VALID_CHARACTERS = ['1nc0gn30', 'ghostbyte', 'athena', 'lycan', 'mercury', 'ignis', 'kitsune', 'nexus', 'chronos', 'aether', 'shiba', 'neko'];
export const VALID_POPUP_MODES = ['auto_narration', 'always_open', 'ambient_clean'];
export const VALID_ATMOSPHERES = ['auto', 'obsidian_aurora', 'solar_forge', 'cyber_eclipse', 'emerald_citadel'];
export const VALID_WORLD_EVENTS = [
  'pulse_wave',
  'colab_forge_drop',
  'crew_huddle',
  'pr_launch',
  'sentinel_sweep',
  'ghostbyte_aurora',
  'cursorz_phone_cam',
  'stargate_warp',
  'meteor_shower',
  'sponsor_blimp',
];

export const DEFAULT_WORLD_STATE = {
  camera: 'auto',
  focusChar: null,
  popupMode: 'auto_narration',
  popupPinned: null,
  atmosphere: 'auto',
  showBadges: true,
  dwellSec: 5,
};

export const VOICE_CATALOG = [
  { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew Multilingual · Warm Radio Host', gender: 'M' },
  { id: 'en-US-AvaMultilingualNeural', label: 'Ava Multilingual · Expressive Co-Host', gender: 'F' },
  { id: 'en-US-ChristopherNeural', label: 'Christopher · Deep Broadcast Announcer', gender: 'M' },
  { id: 'en-US-EmmaMultilingualNeural', label: 'Emma Multilingual · Crisp Conversational', gender: 'F' },
  { id: 'en-US-BrianMultilingualNeural', label: 'Brian Multilingual · Casual Studio', gender: 'M' },
  { id: 'en-US-SteffanNeural', label: 'Steffan · News Anchor Authority', gender: 'M' },
  { id: 'en-US-JennyNeural', label: 'Jenny · Friendly Studio', gender: 'F' },
  { id: 'en-US-GuyNeural', label: 'Guy · Energetic Host', gender: 'M' },
];

export const DEFAULT_VOICE_CONFIG = {
  musicGain: 0.58,
  duckGain: 0.16,
  voiceGain: 0.85,
  stingersEnabled: true,
  banterIntervalSec: 32,
  personas: {
    '1nc0gn30': {
      voice: 'en-US-AndrewMultilingualNeural',
      rate: '-1%',
      pitch: '-1Hz',
      dsp: 'broadcast_warm',
      displayName: '1NC0GN30',
      role: 'Neal Frazier Tech · Host',
    },
    ghostbyte: {
      voice: 'en-US-EmmaMultilingualNeural',
      rate: '-2%',
      pitch: '-8Hz',
      dsp: 'velvet_cohost',
      displayName: 'GHOSTBYTE',
      role: 'NullAI Co-Architect',
    },
    announcer: {
      voice: 'en-US-ChristopherNeural',
      rate: '-4%',
      pitch: '-3Hz',
      dsp: 'cinema_deep',
      displayName: 'STUDIO ANNOUNCER',
      role: 'Broadcast Sponsor & News',
    },
  },
};

export const DEFAULT_ADS = [
  {
    id: 'zoth-studio',
    brand: 'Zoth',
    tag: 'UNIFIED PLATFORM',
    headline: 'Build With AI On Your Own Machine — 88 Free Tools',
    tagline: 'Zoth Studio, ZothOS v3.4, ZothOS-Lite v1.3, and ZothNet v1.7 now live on zoth.tech.',
    bullets: ['88 local tools: 43 Web/WebGPU + 45 CLI', 'Zero paywalls, zero logins, zero telemetry', 'Source on github.com/NullAITech/zoth'],
    cta: 'OPEN ZOTH.TECH',
    url: 'https://zoth.tech',
    displayUrl: 'zoth.tech',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'This broadcast is powered by unified Zoth at zoth.tech — bringing together Zoth Studio, eighty-eight free local tools, ZothOS version 3.4, Lite version 1.3, and ZothNet version 1.7 with zero paywalls.',
  },
  {
    id: 'autopilot-museum',
    brand: 'The 100-Site Hall',
    tag: '3D MUSEUM · #100',
    headline: 'Walk All 99 Autopilot Sites Inside a Live CRT Gallery',
    tagline: 'Obsidian-ivory Three.js hallway where nearby plaques power on as live CRT TVs.',
    bullets: ['Static-glitch power-on & collapse power-off', 'Live-screen Exhibit Cinema Modal on click', 'Scroll/WASD walk, Q/E turn & drag look'],
    cta: 'WALK THE HALL',
    url: 'https://1nc0gn30.github.io/autopilot-100-museum/',
    displayUrl: '1nc0gn30.github.io/autopilot-100-museum',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: '1nc0gn30',
    voiceScript: 'Step inside exhibit number 100, The 100-Site Hall, at 1nc0gn30.github.io slash autopilot-100-museum. Every wall screen powers on with CRT static glitch as you walk close and opens a live preview modal on click.',
  },
  {
    id: 'notified-app',
    brand: 'Notified',
    tag: 'OFFLINE ANDROID',
    headline: 'Offline Notification Vault With Zero Internet Permission',
    tagline: 'Clear your Android shade without losing a code, message, or alert — 100% local.',
    bullets: ['Zero internet permission & local SQLite search', 'Visual noise maps across every installed app', 'Optional Gemma & Qwen LiteRT-LM on-device AI'],
    cta: 'GET NOTIFIED',
    url: 'https://notified.space',
    displayUrl: 'notified.space',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'Meet Notified at notified.space — an offline Android notification vault with zero internet permission, local SQLite search, visual noise maps, and optional Gemma or Qwen LiteRT-LM on-device AI.',
  },
  {
    id: 'rawr-ai',
    brand: 'RAWR · DinoRAWR',
    tag: 'FREE AI COURSE',
    headline: 'RAWR Teaches AI Live — 9 Free Lessons, Zero Fluff',
    tagline: 'Plain-English AI basics and a free ebook taught by a dinosaur on @dinorawrai.',
    bullets: ['9 short lessons + free AI Basics ebook', 'Daily reels live on Instagram @dinorawrai', 'Waitlist open for free live classes'],
    cta: 'OPEN RAWRAI.FUN',
    url: 'https://rawrai.fun',
    displayUrl: 'rawrai.fun · @dinorawrai',
    accent: 'em',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'New to AI? Head to rawrai.fun and follow dinorawrai on Instagram — nine plain-English lessons, a free ebook, and zero jargon taught by a green dinosaur.',
  },
  {
    id: 'autopilot-100',
    brand: '100 Websites S3',
    tag: '99/100 LIVE',
    headline: '100 Unique Websites in 30 Days — Gemini Helium Sprint',
    tagline: 'Three.js, motion edits, hacker labs, hidden tech history & weird living art.',
    bullets: ['99/100 live + #100 3D CRT Hall shipped', 'Zero duplicates vs 200+ existing repos', 'Auto-sync tracker (zero redeploys)'],
    cta: 'OPEN TRACKER',
    url: 'https://www.nealfrazier.tech/autopilot-100/',
    displayUrl: 'nealfrazier.tech/autopilot-100',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: '1nc0gn30',
    voiceScript: 'Explore all ninety-nine shipped sites and the 3D museum finale at nealfrazier.tech slash autopilot-100 — built with Gemini Helium Medium and tracked live with zero redeploys.',
  },
  {
    id: 'nullai-platform',
    brand: 'NullAI Research',
    tag: 'SOVEREIGN AI',
    headline: 'FieldKit, ZothOS v3.4, ZothNet v1.7 & Quest 3S VR',
    tagline: '143 public repos on 1nc0gn30 plus 72 on NullAITech — 215 open repos total.',
    bullets: ['ZothOS Debian 13 with 444 CLI binaries', '16 Meta Quest 3S spatial VR & MR apps', 'Canonical org: github.com/NullAITech'],
    cta: 'EXPLORE NULLAI',
    url: 'https://nullai.tech',
    displayUrl: 'nullai.tech',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'Follow NullAI at nullai.tech and github.com slash NullAITech — two hundred fifteen public repos across 1nc0gn30 and NullAITech spanning sovereign Linux, agents, and Meta Quest 3S VR.',
  },
  {
    id: 'zoth-os',
    brand: 'ZothOS & ZothOS-Lite',
    tag: 'AI LINUX OS',
    headline: 'Debian 13 Workstation & RAM-Only USB Live Mode',
    tagline: '444 local CLI binaries, 146 tests, and 56 curated models in ZothOS-Lite v1.3.',
    bullets: ['Loopback-only daemons on 127.0.0.1', 'RAM-only toram USB boot for zero trace', 'Zero telemetry with ZothNet v1.7 mesh'],
    cta: 'GET ZOTHOS',
    url: 'https://zoth.tech',
    displayUrl: 'zoth.tech · ZothOS v3.4',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'Boot sovereign Linux with ZothOS version 3.4 and ZothOS-Lite version 1.3 — Debian 13, 444 local CLI binaries, 56 curated models, and RAM-only USB boots at zoth.tech.',
  },
  {
    id: 'zothnet-mesh',
    brand: 'ZothNet v1.7',
    tag: 'OPT-IN MESH',
    headline: '3/5-Hop Sphinx Onion Mixnet & Pluggable Transports',
    tagline: 'Private peer-to-peer routing across Android, Linux workstations, and VR headsets.',
    bullets: ['3/5-hop Sphinx onion packet privacy', 'Zero central cloud metadata logs', 'Source: github.com/NullAITech/zothnet'],
    cta: 'EXPLORE ZOTHNET',
    url: 'https://github.com/NullAITech/zothnet',
    displayUrl: 'github.com/NullAITech/zothnet',
    accent: 'em',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'ZothNet version 1.7 delivers three-hop and five-hop Sphinx onion routing across Android and Linux with pluggable transports and zero telemetry on GitHub at NullAITech slash zothnet.',
  },
  {
    id: 'zoth-autobot',
    brand: 'Zoth AutoBot v4.3',
    tag: 'MCP GOVERNOR',
    headline: '56 OpenAPI Routes · 18 MCP Tools · 76 Specialist Bots',
    tagline: 'Context-window governor across AGY, Hermes & Muse with 10/10 Doctor status.',
    bullets: ['Schmitt-trigger hysteresis handoffs', 'Secret-redacted automatic session briefs', 'github.com/NullAITech/zoth-autobot'],
    cta: 'INSPECT REPO',
    url: 'https://github.com/NullAITech/zoth-autobot',
    displayUrl: 'github.com/NullAITech/zoth-autobot',
    accent: 'em',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Keep multi-agent coding sessions sharp with Zoth AutoBot version 4.3 — fifty-six OpenAPI routes, eighteen MCP tools, and seventy-six synced specialist bots at NullAITech slash zoth-autobot.',
  },
  {
    id: 'world-of-zoth',
    brand: 'World of Zoth',
    tag: 'FREE 3D GAME',
    headline: 'Play the 3D Cyber-RPG + GhostByte Null Academy Free',
    tagline: '20 districts, narrated AI labs, and updated Android APK right on 1nc0gn30.si.',
    bullets: ['Browser, Android APK & Meta Quest 3S VR', '10 narrated GhostByte AI academy chapters', 'github.com/NullAITech/world-of-zoth'],
    cta: 'PLAY FREE NOW',
    url: 'https://1nc0gn30.si/world-of-zoth.html',
    displayUrl: '1nc0gn30.si/world-of-zoth',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'Step inside World of Zoth in your browser, on Android, or on Meta Quest 3S — twenty districts and ten narrated GhostByte AI academy chapters free at 1nc0gn30.si.',
  },
  {
    id: 'chromaflow-mr',
    brand: 'ChromaFlow MR v1.0.4',
    tag: 'QUEST 3S MR',
    headline: 'Signed Mixed-Reality APK Live on Meta Quest 3S',
    tagline: 'Part of our 16-app Unity 6 OpenXR Spatial Desk suite with Colab T4 PBR maps.',
    bullets: ['40 MB signed Unity 6 OpenXR APK', 'Colab Tesla T4 1024×1024 PBR maps', 'Paired with Zoth Spatial Desk v3.0'],
    cta: 'EXPLORE VR',
    url: 'https://nullai.tech',
    displayUrl: 'nullai.tech · Quest 3S VR',
    accent: 'violet',
    slot: 'all',
    active: true,
    voiceSpeaker: 'ghostbyte',
    voiceScript: 'ChromaFlow MR version 1.0.4 runs signed on Meta Quest 3S alongside sixteen spatial apps powered by our Google Colab Tesla T4 PBR material packs.',
  },
  {
    id: 'colab-gpu-forge',
    brand: 'Colab GPU Forge',
    tag: 'TESLA T4 CUDA',
    headline: '52 Colab GPU Runs · 16 PBR Packs · 10 Raymarched Works',
    tagline: 'Automated Google Colab CLI pipelines forging 360° skyboxes, shaders & glTF meshes.',
    bullets: ['1024×1024 Albedo, Normal & ORM maps', 'Self-contained .glb Quest 3S spheres', '$0 idle cloud spend between runs'],
    cta: 'VIEW GALLERY',
    url: 'https://nullai.tech',
    displayUrl: 'nullai.tech · Colab CLI',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Every skybox, fractal loop, and PBR sphere on Stage 3 was baked on Google Colab Tesla T4 GPUs — fifty-two asset runs with zero idle cloud spend.',
  },
  {
    id: 'held-app',
    brand: 'Held v4.1',
    tag: 'ANDROID APP',
    headline: 'Private Habit & Grounding Companion · LiteRT-LM AI',
    tagline: 'Zero-tracking offline-first design with transparent on-device AI disclosure.',
    bullets: ['100% private on-device AI & storage', 'Daily grounding streaks & smart mapping', 'Policy: nullai.tech/held/privacy'],
    cta: 'READ POLICY',
    url: 'https://nullai.tech/held/privacy/',
    displayUrl: 'nullai.tech/held/privacy',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: '1nc0gn30',
    voiceScript: 'Held version 4.1 adds on-device LiteRT-LM AI for private grounding and daily streaks with zero cloud tracking at nullai.tech slash held slash privacy.',
  },
  {
    id: 'zoth-cursorz',
    brand: 'Zoth Cursorz × Muse',
    tag: 'PHONE SWARM',
    headline: 'Tri-Cursor Autonomous Android Vision & Touch Swarm',
    tagline: 'Live accessibility + multimodal vision driving real Pixel & Moto phones.',
    bullets: ['Multi-phone lease & spillover relay', 'Live phone frames pushed every 60s', 'Open-source Android APK + daemon'],
    cta: 'VIEW ON GITHUB',
    url: 'https://github.com/NullAITech/muse-code-linux',
    displayUrl: 'github.com/NullAITech',
    accent: 'violet',
    slot: 'all',
    active: true,
    voiceSpeaker: '1nc0gn30',
    voiceScript: 'Watch our Zoth Cursorz phone relay streaming live Android frames every 60 seconds, backed by multimodal vision and touch automation on NullAITech GitHub.',
  },
  {
    id: 'sponsor-slot',
    brand: 'Sponsor This Stream',
    tag: 'AD SPACE OPEN',
    headline: 'Put Your Brand On Our 24/7 Live AI Broadcast',
    tagline: 'Stage 04 feature cards, lower-third reads, QR impressions & announcer voice spots.',
    bullets: ['24/7 global developer & builder audience', 'Scannable on-screen QR + live telemetry', 'Custom broadcast spotlight rotation'],
    cta: 'BOOK SPONSOR SLOT',
    url: 'https://www.nealfrazier.tech',
    displayUrl: 'nealfrazier.tech',
    accent: 'violet',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Want your product, startup, or developer tool featured right here on our 24/7 autonomous broadcast? Scan the QR code or visit nealfrazier.tech to book a slot.',
  },
  {
    id: '757-tech-pro',
    brand: '757 Tech Pro',
    tag: 'HAMPTON ROADS',
    headline: 'Custom AI Automation, Web Systems & IT Engineering',
    tagline: 'Virginia Beach & Norfolk technology partner for modern local businesses.',
    bullets: ['48-hour custom sites & SEO/AEO/GEO', 'AI receptionists & workflow automation', 'Direct senior engineer delivery'],
    cta: 'GET A QUOTE',
    url: 'https://757tech.pro',
    displayUrl: '757tech.pro',
    accent: 'cyan',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Building a business in Hampton Roads? 757 Tech Pro ships custom websites, AI automation, and reliable IT engineering. Scan the screen or visit 757tech.pro today.',
  },
  {
    id: 'coastalcurb',
    brand: 'CoastalCurb',
    tag: 'VIRGINIA BEACH',
    headline: 'Pro Curb Appeal & Property Services in the 757',
    tagline: 'Fast online booking and dependable outdoor service across Hampton Roads.',
    bullets: ['Transparent upfront scheduling', 'Local Virginia Beach & Chesapeake crew', 'Book online in under 60 seconds'],
    cta: 'BOOK ONLINE',
    url: 'https://coastalcurb.com',
    displayUrl: 'coastalcurb.com',
    accent: 'em',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Upgrade your property curb appeal across Hampton Roads with CoastalCurb. Fast online booking and reliable local service — visit coastalcurb.com.',
  },
  {
    id: 'hatchvb',
    brand: 'HatchVB',
    tag: 'LOCAL GROWTH',
    headline: 'Virginia Beach Operations & Local Discovery',
    tagline: 'Connecting Hampton Roads customers with high-craft local services.',
    bullets: ['Verified local operators', 'Fast mobile-first web experience', 'Powered by Neal Frazier Tech'],
    cta: 'VISIT HATCHVB',
    url: 'https://hatchvb.com',
    displayUrl: 'hatchvb.com',
    accent: 'em',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Discover trusted Virginia Beach local services and operations at hatchvb.com — scan the QR code on screen to explore.',
  },
  {
    id: 'coffee-support',
    brand: 'Support the Stream',
    tag: 'OPEN ACCESS',
    headline: 'Keep All 88 Zoth Tools & 24/7 Lab Running Free',
    tagline: 'Zero paywalls, zero blur locks. Tip a coffee to fuel the VPS and GPU forge.',
    bullets: ['Funds 24/7 VPS & Colab GPU pipelines', 'Zero paywalls across 215 public repos', 'Direct Stripe Buy Us a Coffee link'],
    cta: 'BUY US A COFFEE',
    url: 'https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X',
    displayUrl: 'buy.stripe.com · Coffee',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: '1nc0gn30',
    voiceScript: 'Every tool we ship stays free and open-access with zero paywalls. If you enjoy the 24/7 broadcast or open-source stack, scan Buy Us a Coffee to help fuel the lab.',
  },
  {
    id: 'custom-ai-agents',
    brand: 'Neal Frazier Tech',
    tag: 'HIRE US',
    headline: 'Custom AI Agents, Full-Stack Web Apps & Automation',
    tagline: 'Production websites, sovereign workflows, and local AI systems built to ship.',
    bullets: ['Direct senior architect engineering', 'SEO/AEO-ready modern web platforms', 'Fast turnaround for founders & teams'],
    cta: 'START A PROJECT',
    url: 'https://www.nealfrazier.tech',
    displayUrl: 'nealfrazier.tech',
    accent: 'gold',
    slot: 'all',
    active: true,
    voiceSpeaker: 'announcer',
    voiceScript: 'Need a custom web platform, autonomous AI pipeline, or modern software architecture built fast? Scan the QR code or visit nealfrazier.tech to work directly with Neal Frazier Tech.',
  },
];

export const DEFAULT_ECOSYSTEM_APPS = [
  { name: 'Unified Zoth', version: '88 Tools', platform: 'ZOTH.TECH · OS · LITE', detail: '43 Web/WebGPU + 45 CLI · Zero paywalls', status: 'UNIFIED', accent: 'gold' },
  { name: '100 Websites S3', version: '99/100', platform: 'GEMINI HELIUM · PAGES', detail: 'nealfrazier.tech/autopilot-100', status: 'LIVE SPRINT', accent: 'cyan' },
  { name: '100-Site Hall', version: '#100 3D', platform: 'THREE.JS CRT MUSEUM', detail: 'Live proximity TVs + cinema modal', status: 'FINALE', accent: 'gold' },
  { name: 'Notified', version: 'Offline', platform: 'NOTIFIED.SPACE · ANDROID', detail: '0 internet perm · SQLite + LiteRT-LM', status: 'NEW LIVE', accent: 'cyan' },
  { name: 'RAWR · DinoRAWR', version: '9 Lessons', platform: 'RAWRAI.FUN · @DINORAWRAI', detail: 'Free AI Basics ebook & daily reels', status: 'LIVE FREE', accent: 'em' },
  { name: 'ZothNet Mixnet', version: 'v1.7.0', platform: '3/5-HOP SPHINX MESH', detail: 'NullAITech/zothnet · Pluggable', status: 'LIVE', accent: 'cyan' },
  { name: 'Zoth AutoBot', version: 'v4.3.0', platform: 'PORT :8192 · 18 MCP', detail: '56 OpenAPI 3.1 · 76 synced bots', status: '10/10 DOC', accent: 'em' },
  { name: 'ChromaFlow MR', version: 'v1.0.4', platform: 'META QUEST 3S MR', detail: '40MB Unity 6 APK · 16 VR apps', status: 'ON HEADSET', accent: 'cyan' },
  { name: 'Held', version: 'v4.1.0', platform: 'ANDROID · LITERT-LM', detail: 'Private on-device grounding AI', status: 'SHIPPED', accent: 'gold' },
  { name: 'Colab GPU Forge', version: '52 Runs', platform: 'TESLA T4 CUDA CLI', detail: '16 PBR packs · 10 raymarched works', status: '$0 IDLE', accent: 'gold' },
  { name: 'World of Zoth', version: 'v7.0.0', platform: 'BROWSER · APK · VR', detail: '1nc0gn30.si · 20 cyber districts', status: 'PLAY FREE', accent: 'cyan' },
  { name: '757 Tech Pro', version: 'Live', platform: 'VB · NORFOLK · 757', detail: 'Custom AI, CoastalCurb, HatchVB', status: '757 HQ', accent: 'gold' },
];

export const DEFAULT_CHYRON_PRESETS = [
  { id: 'autopilot-hall', badge: '#100 HALL', title: 'THE 100-SITE HALL · 3D MUSEUM WITH LIVE CRT TVs', detail: '1nc0gn30.github.io/autopilot-100-museum · Static glitch boot & cinema modal', style: 'gold', durationSec: 26 },
  { id: 'unified-zoth', badge: 'ZOTH.TECH', title: 'UNIFIED ZOTH · 88 FREE TOOLS ON ONE SITE', detail: 'zoth.tech · ZothOS v3.4 (444 CLIs) · Lite v1.3 · ZothNet v1.7', style: 'gold', durationSec: 26 },
  { id: 'notified-space', badge: 'NOTIFIED', title: 'NOTIFIED · OFFLINE ANDROID NOTIFICATION VAULT', detail: 'notified.space · Zero internet permission · SQLite + Gemma/Qwen LiteRT-LM', style: 'cyan', durationSec: 25 },
  { id: 'rawr-ai', badge: 'RAWRAI.FUN', title: 'DINORAWR · 9 FREE AI LESSONS + EBOOK, NO FLUFF', detail: 'rawrai.fun · Follow @dinorawrai on Instagram · Straight AI for Humans', style: 'em', durationSec: 25 },
  { id: 'autopilot-s3', badge: '99/100 LIVE', title: '100 WEBSITES S3 · GEMINI HELIUM AUTOPILOT', detail: 'Live tracker at nealfrazier.tech/autopilot-100 · GitHub Pages & Netlify', style: 'cyan', durationSec: 25 },
  { id: 'nullai-repos', badge: '215 REPOS', title: 'NULLAI · 143 ON 1NC0GN30 + 72 ON NULLAITECH', detail: 'github.com/NullAITech · Open-source sovereign AI, Linux & Quest 3S VR', style: 'gold', durationSec: 25 },
  { id: 'colab-forge', badge: 'COLAB GPU', title: 'TESLA T4 CUDA · 52 GPU RUNS · 16 PBR PACKS', detail: '10 Raymarched Works & 360° Skyboxes · Automated Colab CLI ($0 Idle)', style: 'cyan', durationSec: 25 },
  { id: 'chromaflow', badge: 'QUEST 3S MR', title: 'CHROMAFLOW MR v1.0.4 + 16 VR APPS LIVE', detail: 'Unity 6 OpenXR · World of Zoth APK + Spatial Desk v3.0', style: 'cyan', durationSec: 24 },
  { id: 'all-green', badge: 'ALL GREEN', title: '12 PRODUCTION SITES · HTTP 200 OK', detail: 'nullai.tech · zoth.tech · notified.space · rawrai.fun · nealfrazier.tech', style: 'em', durationSec: 22 },
  { id: 'hire-nft', badge: 'HIRE US', title: 'NEAL FRAZIER TECH · CUSTOM AI & WEB ENGINEERING', detail: 'nealfrazier.tech · 757tech.pro · Direct Senior Delivery', style: 'gold', durationSec: 25 },
];

export const PWA_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="36" fill="#050706"/>
  <rect x="10" y="10" width="172" height="172" rx="28" fill="none" stroke="#D4AF37" stroke-width="4" stroke-opacity="0.72"/>
  <circle cx="96" cy="96" r="46" fill="none" stroke="#F4D06F" stroke-width="5"/>
  <circle cx="96" cy="96" r="24" fill="none" stroke="#34D399" stroke-width="3.5" stroke-dasharray="10 7"/>
  <circle cx="96" cy="96" r="9" fill="#EF4444"/>
  <path d="M36 44V32h12M156 44V32h-12M36 148v12h12M156 148v12h-12" stroke="#F4D06F" stroke-width="4.5" fill="none" stroke-linecap="round"/>
</svg>`;

export const PWA_MANIFEST = {
  name: 'Zoth VPS Studio Director',
  short_name: 'VPS Studio',
  description: 'Sovereign 24/7 X Broadcast Studio Director Console',
  start_url: '/studio',
  scope: '/',
  display: 'standalone',
  background_color: '#050706',
  theme_color: '#050706',
  icons: [
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
  ],
};

export const TRACK_META = {
  'site-sentinel': { label: 'Site Sentinel', role: '8 Sites · SSL & SEO', color: 'em', chip: 'GUARD' },
  'ci-healer': { label: 'CI Auto-Healer', role: '371 Repos · Auto-Repair', color: 'em', chip: 'HEAL' },
  'readme': { label: 'README v3 Factory', role: 'Automated Doc PRs', color: 'gold', chip: 'PR-OPS' },
  'studio-qa': { label: 'Studio QA Engine', role: 'Unit Test PR Suite', color: 'em', chip: 'AGY' },
  'pr-auditor': { label: 'PR Auto-Auditor', role: 'CI Gate & Auto-Merge', color: 'gold', chip: 'AUDIT' },
  'colab-gpu': { label: 'Colab Tesla T4 GPU', role: 'Quest 3S PBR+GLB Forge', color: 'cyan', chip: 'CUDA' },
  'growth-ops': { label: 'Growth Intelligence', role: 'Funnel & Signal Ops', color: 'gold', chip: 'OPS' },
  'nullai-ops': { label: 'NullAI Platform', role: 'nullai.tech SEO/AEO', color: 'em', chip: 'LIVE' },
  'x-poster': { label: 'X Dispatch Ops', role: '3 Accounts · Capped', color: 'cyan', chip: 'SOCIAL' },
  'nft-ops': { label: 'Zoth Asset Ops', role: 'On-Chain & Metadata', color: 'gold', chip: 'WEB3' },
  'os-foundry': { label: 'ZothOS ISO Foundry', role: '440 CLIs · Debian 13', color: 'cyan', chip: 'ISO' },
  'vr-builder': { label: 'Quest 3S VR Forge', role: 'Unity 6 & OpenXR APK', color: 'cyan', chip: 'VR' },
};

export function writeJsonAtomic(filePath, obj) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
  fs.writeFileSync(tmp, JSON.stringify(obj), 'utf8');
  fs.renameSync(tmp, filePath);
}

export function readJsonSafe(filePath, fallback = null) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {}
  return fallback;
}

export function formatMaterialLabel(slug) {
  const raw = String(slug || '').replace(/^\d+-quest3s-pbr-/, '').replace(/[-_]+/g, ' ').trim();
  if (!raw) return 'Quest 3S Material';
  return raw.split(/\s+/).map((w) => {
    const up = w.toUpperCase();
    if (up === 'VR' || up === 'PBR' || up === 'GLB' || up === 'CUDA' || up === 'HEX') return up;
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }).join(' ');
}

export function formatMaterialShort(slug) {
  const full = formatMaterialLabel(slug);
  const words = full.split(/\s+/);
  if (full.length <= 16) return full;
  if (words.length >= 3) return `${words[0]} ${words[1]}`;
  return full.slice(0, 15).trimEnd();
}

export function redactSecrets(text) {
  return String(text || '')
    .replace(/rtmps?:\/\/[^\s'"]+/gi, 'rtmp://[REDACTED]')
    .replace(/(RTMP_KEY|API_KEY|TOKEN|SECRET|PASSWORD)\s*[=:]\s*[^\s,'"]+/gi, '$1=[REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer [REDACTED]');
}
