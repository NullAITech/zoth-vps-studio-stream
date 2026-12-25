/**
 * World of Zoth — Living 3D Broadcast World, Colab CUDA Vistas & Deep Interactive Engine (v12.0)
 * Engineered for rock-solid 26-30 FPS & flat FD/RAM usage on software-rendered VPS Chromium
 * (Xvfb :99, --disable-gpu) while delivering genuine 3D world depth, Colab Tesla T4 CUDA
 * skyboxes/terrain/art, autonomous crew-to-crew interactions, live telemetry energy beams,
 * 5 interactive world events, and full mouse/touch 3D picking + orbit interactivity.
 */
(function () {
  'use strict';

  const W = 1280;
  const H = 720;
  const FOV = 740;
  const TARGET_FRAME_MS = 1000 / 30;

  // World District Landmarks (3D coordinates: x right, y up, z toward viewer)
  const DISTRICTS = {
    plaza:    { x: 0,    y: 0, z: 0,     label: 'PANTHEON PLAZA',          cam: 'plaza',    event: 'pulse_wave',       col: '#F5B82E' },
    citadel:  { x: -13,  y: 0, z: -13,   label: 'CITADEL SENTINEL TOWERS', cam: 'citadel',  event: 'sentinel_sweep',   col: '#34D399' },
    forge:    { x: 13.5, y: 0, z: -12,   label: 'GPU FORGE & PBR ORB',     cam: 'forge',    event: 'colab_forge_drop', col: '#22D3EE' },
    art:      { x: 14.5, y: 0, z: -14.5, label: 'QUADRO × COLAB ART WALL', cam: 'art',      event: 'colab_forge_drop', col: '#F5B82E' },
    velocity: { x: -15,  y: 0, z: 3.5,   label: 'RELEASE HANGAR & SPIRES', cam: 'velocity', event: 'pr_launch',        col: '#38BDF8' },
    sponsor:  { x: 14.5, y: 0, z: 4.5,   label: 'SPONSOR SKY-BILLBOARD',   cam: 'sponsor',  event: 'pulse_wave',       col: '#A78BFA' },
    gate:     { x: 0,    y: 0, z: -19.5, label: 'ZOTH STARGATE PORTAL',    cam: 'gate',     event: 'colab_forge_drop', col: '#22D3EE' },
  };

  // Smooth Cinematic Camera Presets
  const CAMERA_PRESETS = {
    plaza:     { x: 0.0,   y: 5.4,  z: 19.5, lx: 0.0,   ly: 2.2, lz: -3.5,  orbitR: 3.4, orbitSpd: 0.075, sky: 'obsidian_aurora' },
    hosts:     { x: -1.2,  y: 3.4,  z: 11.4, lx: 0.0,   ly: 1.7, lz: 1.0,   orbitR: 1.2, orbitSpd: 0.06,  sky: 'obsidian_aurora' },
    citadel:   { x: -6.8,  y: 6.8,  z: 8.8,  lx: -12.5, ly: 3.8, lz: -13.0, orbitR: 2.5, orbitSpd: 0.08,  sky: 'emerald_citadel' },
    forge:     { x: 7.0,   y: 5.6,  z: 9.2,  lx: 13.5,  ly: 3.4, lz: -12.5, orbitR: 2.1, orbitSpd: 0.08,  sky: 'solar_forge' },
    art:       { x: 8.6,   y: 5.4,  z: 6.8,  lx: 13.8,  ly: 3.8, lz: -13.5, orbitR: 1.6, orbitSpd: 0.06,  sky: 'cyber_eclipse' },
    velocity:  { x: -6.0,  y: 5.5,  z: 16.5, lx: -14.5, ly: 3.0, lz: 2.0,   orbitR: 2.2, orbitSpd: 0.08,  sky: 'emerald_citadel' },
    topology:  { x: 0.0,   y: 14.2, z: 26.2, lx: 0.0,   ly: 1.0, lz: -4.0,  orbitR: 4.8, orbitSpd: 0.065, sky: 'cyber_eclipse' },
    sponsor:   { x: 6.5,   y: 4.2,  z: 16.0, lx: 12.5,  ly: 3.2, lz: 3.5,   orbitR: 1.5, orbitSpd: 0.06,  sky: 'obsidian_aurora' },
    gate:      { x: 0.0,   y: 3.6,  z: 11.8, lx: 0.0,   ly: 4.6, lz: -19.5, orbitR: 2.8, orbitSpd: 0.07,  sky: 'cyber_eclipse' },
    drone_cam: { x: -12.0, y: 8.2,  z: 10.0, lx: 0.0,   ly: 2.4, lz: -6.0,  orbitR: 0.0, orbitSpd: 0.0,   sky: 'solar_forge' },
    phone_cam: { x: -0.8,  y: 2.9,  z: 9.6,  lx: 0.0,   ly: 1.9, lz: 1.6,   orbitR: 0.8, orbitSpd: 0.05,  sky: 'cyber_eclipse' },
  };

  // Atmosphere Tint Profiles paired with Colab Tesla T4 CUDA Skyboxes
  const ATMOSPHERES = {
    obsidian_aurora: { top: '#030607', mid: '#061114', hor: '#0A1918', glowA: 'rgba(245, 184, 46, 0.14)', glowB: 'rgba(34, 211, 238, 0.09)', vein: '#22D3EE' },
    solar_forge:     { top: '#050404', mid: '#140C08', hor: '#1C130A', glowA: 'rgba(245, 184, 46, 0.20)', glowB: 'rgba(249, 115, 22, 0.10)', vein: '#F5B82E' },
    cyber_eclipse:   { top: '#03040A', mid: '#090D1A', hor: '#0E1420', glowA: 'rgba(252, 211, 77, 0.16)', glowB: 'rgba(167, 139, 250, 0.10)', vein: '#A78BFA' },
    emerald_citadel: { top: '#020605', mid: '#051412', hor: '#081D18', glowA: 'rgba(52, 211, 153, 0.16)', glowB: 'rgba(34, 211, 238, 0.09)', vein: '#34D399' },
  };

  // Canonical Pantheon Crew Definitions (continuously alive & socially interactive)
  const CREW_SPECS = [
    { id: '1nc0gn30',  name: '1NC0GN30',  role: 'HOST',     color: '#F5B82E', home: 'plaza',    kind: 'hero',         scale: 1.26, x: -1.8, z: 2.2,  track: 'all',           chips: ['LIVE OPS', 'ZOTHOS', 'SHIPPING'] },
    { id: 'ghostbyte', name: 'GHOSTBYTE', role: 'CO-HOST',  color: '#00D5FF', home: 'plaza',    kind: 'ghostbyte_3d', scale: 1.18, x: 1.2,  z: 2.4,  track: 'gemini',        chips: ['GEMINI HELIUM', 'ZERO LEAKS', 'NULL ACADEMY'] },
    { id: 'athena',    name: 'ATHENA',    role: 'AEO',      color: '#FCD34D', home: 'citadel',  kind: 'sheet',   sheet: 'ag_athena',    scale: 1.04, x: -10.5,z: -8.5, track: 'site-sentinel', chips: ['12/12 200', 'SEO/AEO', 'SSL OK'] },
    { id: 'lycan',     name: 'LYCAN',     role: 'SEC',      color: '#34D399', home: 'citadel',  kind: 'sheet',   sheet: 'ag_lycan',     scale: 1.04, x: -14.2,z: -9.8, track: 'ci-healer',     chips: ['CI GREEN', '0 FAILING', 'OWASP'] },
    { id: 'mercury',   name: 'MERCURY',   role: 'SHIP',     color: '#F59E0B', home: 'velocity', kind: 'sheet',   sheet: 'ag_mercury',   scale: 1.04, x: -11.8,z: 3.8,  track: 'pr-auditor',    chips: ['PR MERGED', 'VERIFIED', 'RELEASE'] },
    { id: 'ignis',     name: 'IGNIS',     role: 'REFACTOR', color: '#F97316', home: 'velocity', kind: 'sheet',   sheet: 'ag_ignis',     scale: 1.02, x: -14.8,z: 6.4,  track: 'readme',        chips: ['README v3', 'QA PASS', 'BUILD'] },
    { id: 'kitsune',   name: 'KITSUNE',   role: 'ART',      color: '#F472B6', home: 'art',      kind: 'sheet',   sheet: 'ag_kitsune',   scale: 1.04, x: 11.4, z: -8.6, track: 'art',           chips: ['QUADRO 3D', 'COLAB T4', 'SHADERS'] },
    { id: 'nexus',     name: 'NEXUS',     role: 'FORGE',    color: '#D97706', home: 'forge',    kind: 'sheet',   sheet: 'ag_nexus',     scale: 1.06, x: 14.5, z: -8.2, track: 'colab-gpu',     chips: ['T4 CUDA', 'PBR ORB', 'QUEST 3S'] },
    { id: 'chronos',   name: 'CHRONOS',   role: 'GIT',      color: '#06B6D4', home: 'plaza',    kind: 'sheet',   sheet: 'ag_chronos',   scale: 1.00, x: -5.8, z: -2.5, track: 'os-foundry',    chips: ['440 CLIS', 'DEBIAN 13', 'SYNC'] },
    { id: 'aether',    name: 'AETHER',    role: 'SWARM',    color: '#EAB308', home: 'plaza',    kind: 'sheet',   sheet: 'ag_aether',    scale: 1.02, x: 6.2,  z: -2.2, track: 'x-poster',      chips: ['12 TRACKS', 'TAILNET', 'SWARM'] },
    { id: 'shiba',     name: 'SHIBA',     role: 'MASCOT',   color: '#34D399', home: 'plaza',    kind: 'mascot',  scale: 0.74, x: -3.2, z: 4.5,  track: 'mascot',        chips: ['♪', 'GG', '200 OK'] },
    { id: 'neko',      name: 'NEKO',      role: 'MASCOT',   color: '#FB923C', home: 'plaza',    kind: 'mascot',  scale: 0.72, x: 3.6,  z: 4.2,  track: 'mascot',        chips: ['♥', 'VIBE', 'ZOTH'] },
  ];

  // Track -> Agent Specialist mapping for live telemetry beams
  const TRACK_TO_AGENT = {
    'site-sentinel': 'athena',
    'nullai-ops':    'athena',
    'ci-healer':     'lycan',
    'studio-qa':     'lycan',
    'pr-auditor':    'mercury',
    'vr-builder':    'mercury',
    'readme':        'ignis',
    'colab-gpu':     'nexus',
    'art':           'kitsune',
    'os-foundry':    'chronos',
    'x-poster':      'aether',
    'growth-ops':    'aether',
    'nft-ops':       'aether',
  };

  // Waypoint graph along the glowing obsidian-gold lattice pathways
  const WAYPOINTS = {
    plaza:    [[-3.6, 3.2], [3.6, 3.2], [-4.8, -2.0], [4.8, -2.0], [0.0, 5.2], [-2.2, 1.8], [2.4, 1.8]],
    citadel:  [[-10.2, -7.8], [-14.2, -9.2], [-8.8, -11.4], [-12.0, -5.2], [-6.5, -4.5]],
    forge:    [[10.6, -7.4], [14.6, -7.6], [11.2, -10.8], [8.5, -4.2], [15.5, -10.4]],
    art:      [[10.8, -9.5], [14.2, -10.2], [9.2, -6.5], [12.8, -6.0]],
    velocity: [[-11.0, 2.2], [-14.4, 5.6], [-10.2, 6.4], [-7.2, 2.8], [-12.6, -0.8]],
    sponsor:  [[10.2, 3.4], [13.2, 6.2], [9.4, 6.0], [6.5, 2.5]],
  };

  // Braille Astrolabe Sky-Ring precomputed 3D points
  const BRAILLE_GLYPHS = ['⣿', '⣶', '⣤', '⠛', '⠿', '⡿', '⣷', '⣯', '⣟', '⣾', '⣽', '⣻'];
  const SKY_RING_PTS = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    SKY_RING_PTS.push({ a, r: 11.5, y: 12.6, tilt: 0.22, glyph: BRAILLE_GLYPHS[i % BRAILLE_GLYPHS.length], col: i % 3 === 0 ? '#22D3EE' : '#F5B82E' });
  }
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    SKY_RING_PTS.push({ a, r: 7.4, y: 13.8, tilt: -0.32, glyph: BRAILLE_GLYPHS[(i + 5) % BRAILLE_GLYPHS.length], col: i % 2 === 0 ? '#34D399' : '#FCD34D' });
  }

  // Stars (fixed deterministic parallax skyfield)
  const STARS = [];
  for (let i = 0; i < 110; i++) {
    const s1 = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const s3 = Math.sin(i * 419.2 + 91.1) * 43758.5453;
    STARS.push({
      x: (s1 - Math.floor(s1)) * W,
      y: (s2 - Math.floor(s2)) * (H * 0.42),
      r: 0.6 + (s3 - Math.floor(s3)) * 1.4,
      ph: (s1 - Math.floor(s1)) * 6.28,
      gold: i % 5 === 0,
    });
  }

  // Precomputed 1:1 Volumetric 3D GhostByte Voxel Mesh from World of Zoth (src/ghostbyte.js)
  // Dome (#00d5ff -> #32ff85) + 6-lobe draped undulating skirt (#00d5ff -> #32ff85 -> #f5b82e)
  const GHOSTBYTE_VOXELS = [];
  (function buildGhostByteVoxels() {
    for (let lat = 0; lat <= 7; lat++) {
      const v = lat / 7;
      const phi = v * Math.PI * 0.5;
      const y = 0.36 + Math.cos(phi) * 0.35;
      const r = Math.sin(phi) * 0.33;
      const steps = Math.max(5, Math.round(5 + v * 11));
      const col = v < 0.55 ? '#00D5FF' : '#26EEBF';
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        GHOSTBYTE_VOXELS.push({ a, r, y, col, kind: 'dome', v });
      }
    }
    for (let row = 1; row <= 5; row++) {
      const v = row / 5;
      const y = 0.36 - v * 0.50;
      const baseR = 0.33 + v * 0.095;
      const steps = 14;
      const col = v > 0.68 ? '#F5B82E' : (v > 0.34 ? '#32FF85' : '#00D5FF');
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const waveR = Math.sin(a * 6) * 0.044 * v;
        const waveY = Math.cos(a * 6) * 0.028 * v;
        GHOSTBYTE_VOXELS.push({ a, r: baseR + waveR, y: y + waveY, col, kind: 'skirt', v });
      }
    }
  })();

  // GhostByte Aerial Roaming Patrol Waypoints around the 3D World of Zoth (x, altitude, z)
  const GHOSTBYTE_FLIGHT_WAYPOINTS = [
    { x: 0.4,   y: 2.35, z: 2.6,   label: 'PLAZA PATROL' },
    { x: 5.5,   y: 3.10, z: -2.5,  label: 'SWARM ARC' },
    { x: 11.8,  y: 3.45, z: -9.8,  label: 'GPU FORGE SCAN' },
    { x: 0.0,   y: 4.15, z: -13.5, label: 'STARGATE RESONANCE' },
    { x: -10.4, y: 3.35, z: -9.5,  label: 'CITADEL AUDIT' },
    { x: -12.5, y: 2.95, z: 2.8,   label: 'RELEASE HANGAR' },
    { x: 11.2,  y: 3.15, z: 3.2,   label: 'SPONSOR BEACON' },
  ];

  // Rotating Product Promo Screens shown on the handheld titanium phone (different product every appearance!)
  const PHONE_PRODUCT_PROMOS = [
    { tag: 'UNIFIED PLATFORM', name: 'ZOTH', sub: 'Studio · ZothOS · Lite · Net', bullets: ['88 free open-access tools', '43 Web/WebGPU + 45 CLI', 'Zero paywalls · zero logins'], url: 'zoth.nullai.tech', c1: '#D4AF37', c2: '#00D5FF' },
    { tag: 'LIVE SPRINT · S3', name: '100 SITES', sub: 'Gemini Helium Autopilot', bullets: ['73/100+ shipped live on Pages', 'Zero duplicates vs 200+ repos', 'Auto-updates every 30 sec'], url: 'nealfrazier.tech/autopilot-100', c1: '#22D3EE', c2: '#F5B82E' },
    { tag: 'FREE AI COURSE', name: 'DINORAWR', sub: 'AI Basics — No Fluff', bullets: ['9 plain-English AI lessons', 'Free downloadable ebook', 'Follow @dinorawrai live'], url: 'rawr-ai.netlify.app', c1: '#34D399', c2: '#FCD34D' },
    { tag: 'SOVEREIGN LAB', name: 'NULLAI', sub: 'Local-First AI Research', bullets: ['FieldKit smart-glasses spec', 'GhostByte & open MCP tools', 'Zero-egress architecture'], url: 'nullai.tech', c1: '#38BDF8', c2: '#818CF8' },
    { tag: 'META QUEST 3S MR', name: 'CHROMAFLOW', sub: 'Mixed Reality v1.0.4', bullets: ['40 MB signed OpenXR APK', 'Colab T4 1024×1024 PBR', '16 Quest 3S VR apps total'], url: 'github.com/1nc0gn30', c1: '#A78BFA', c2: '#22D3EE' },
    { tag: 'ANDROID · PRIVATE', name: 'HELD v4.1', sub: 'On-Device LiteRT-LM AI', bullets: ['Offline habit & grounding', 'Zero cloud tracking ever', 'Signed Play Store build'], url: 'nullai.tech/held/privacy', c1: '#F5B82E', c2: '#34D399' },
    { tag: 'FREE 3D CYBER-RPG', name: 'WORLD OF ZOTH', sub: '+ GhostByte AI Academy', bullets: ['20 cybernetic districts', '10 narrated AI chapters', 'Browser & Meta Quest 3S'], url: '1nc0gn30.si/world-of-zoth', c1: '#00D5FF', c2: '#32FF85' },
    { tag: 'MCP GOVERNOR', name: 'AUTOBOT v4.3', sub: 'Port :8192 · 18 MCP Tools', bullets: ['56 OpenAPI 3.1 endpoints', '10/10 Doctor · 76 bots', 'AGY × Hermes × Muse'], url: 'zoth.nullai.tech/autobot', c1: '#10B981', c2: '#00D5FF' },
    { tag: 'COLAB TESLA T4', name: 'GPU FORGE', sub: '54 CUDA Runs · $0 Idle', bullets: ['16 Quest 3S PBR packs', '10 raymarched art loops', '360° Obsidian skyboxes'], url: 'nullai.tech · Colab CLI', c1: '#F5B82E', c2: '#FB7185' },
    { tag: '757 HAMPTON ROADS', name: '757 TECH PRO', sub: 'Neal Frazier Tech HQ', bullets: ['48h custom web builds', 'AI agents & automation', 'CoastalCurb & HatchVB'], url: '757tech.pro', c1: '#22D3EE', c2: '#D4AF37' },
  ];

  // Agents eligible to step up to camera and hold the live phone / product promo
  const PHONE_HOLDER_AGENTS = ['1nc0gn30', 'mercury', 'athena', 'aether', 'chronos', 'kitsune', 'nexus', 'lycan'];

  // Octahedron Core 3D wireframe geometry (levitates above Pantheon Hearth)
  const CORE_VERTS = [
    [0, 1.35, 0], [0, -1.35, 0],
    [1.05, 0, 0], [-1.05, 0, 0],
    [0, 0, 1.05], [0, 0, -1.05],
  ];
  const CORE_EDGES = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
  ];

  // Bounded Image Asset Cache (loads once, never recreates -> flat FD/RAM!)
  const IMG_CACHE = Object.create(null);
  function loadSprite(key, url) {
    if (IMG_CACHE[key]) return IMG_CACHE[key];
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
    IMG_CACHE[key] = im;
    return im;
  }

  function preloadAssets() {
    for (const pose of ['front', 'three-quarter', 'side', 'back', 'walk', 'type', 'idle', 'hero', 'phone-hold']) {
      loadSprite(`1nc0gn30-${pose}`, `/world-asset/sprites/1nc0gn30-${pose}.png?v=hq2`);
    }
    for (const sp of CREW_SPECS) {
      if (sp.sheet) loadSprite(sp.sheet, `/world-asset/sprites/${sp.sheet}.png`);
    }
    // Preload Colab Tesla T4 CUDA Skyboxes & Sanctuary Floor Seal
    for (const sky of Object.keys(ATMOSPHERES)) {
      loadSprite(`sky:${sky}`, `/world-asset/skyboxes/${sky}.jpg`);
    }
    loadSprite('sanctuary-seal', '/world-asset/sanctuary-seal.png');
  }

  // Crisp 14x14 pixel-art Companion Mascots (Pixel-Shiba & Pixel-Neko) drawn onto offscreen tiny sprites
  function buildMascotSprites() {
    const make = (palette, rows) => {
      const c = document.createElement('canvas');
      c.width = 14; c.height = 14;
      const g = c.getContext('2d');
      for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows[y].length; x++) {
          const ch = rows[y][x];
          if (palette[ch]) { g.fillStyle = palette[ch]; g.fillRect(x, y, 1, 1); }
        }
      }
      return c;
    };
    const shiba = make(
      { o: '#D97706', y: '#FBBF24', w: '#FEF3C7', k: '#090D0C', g: '#34D399' },
      [
        '..............',
        '..oo......oo..',
        '.oyyo....oyyo.',
        '.oyyyyyyyyyyo.',
        '.oywkkyykkwyo.',
        '.oywwwwwwwwyo.',
        '..ywwwkkwwwy..',
        '...gggggggg...',
        '..oyyyyyyyyo..',
        '..oyyywwyyyo.o',
        '..oyyywwyyyoo.',
        '...yy....yy...',
        '...ww....ww...',
        '..............',
      ]
    );
    const neko = make(
      { p: '#F472B6', o: '#FB923C', w: '#FFF7ED', k: '#090D0C', c: '#22D3EE' },
      [
        '..............',
        '..o........o..',
        '.opo......opo.',
        '.oooooooooooo.',
        '.oocwoooowcoo.',
        '.oowwwoowwwoo.',
        '..owwwppwwwo..',
        '...cccccccc...',
        '..oooooooooo..',
        '..oowwwwwwoo.o',
        '..oowwwwwwooo.',
        '...oo....oo...',
        '...ww....ww...',
        '..............',
      ]
    );
    return { shiba, neko };
  }

  // Procedural fallback perimeter terrain if world-terrain.json isn't loaded yet
  function buildFallbackTerrain() {
    const rings = [];
    const specs = [
      { name: 'inner_ridge', r: 25.5, baseH: 2.2, amp: 3.8, seed: 1.3 },
      { name: 'mid_peaks',   r: 33.0, baseH: 4.8, amp: 7.2, seed: 4.7 },
      { name: 'outer_spire', r: 42.0, baseH: 7.5, amp: 9.8, seed: 9.1 },
    ];
    for (const sp of specs) {
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const h = 0.5 * Math.abs(Math.sin(a * 3 + sp.seed)) + 0.3 * Math.abs(Math.cos(a * 7 - sp.seed)) + 0.2 * Math.max(0, Math.sin(a * 11 + sp.seed));
        const gate = 1 - 0.72 * Math.exp(-Math.pow(a - Math.PI * 0.5, 2) / 0.42);
        pts.push([Math.cos(a) * sp.r, (sp.baseH + sp.amp * h) * gate, Math.sin(a) * sp.r - 4.0, h > 0.55 ? 0.85 : 0.2]);
      }
      rings.push({ name: sp.name, radius: sp.r, points: pts });
    }
    return { gpu: 'Procedural Fallback', rings };
  }

  class WorldOfZothEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.mascots = buildMascotSprites();
      preloadAssets();

      // Load Colab PyTorch CUDA 3D Terrain Heightfield once
      this.terrain = buildFallbackTerrain();
      fetch('/world-asset/world-terrain.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d && Array.isArray(d.rings) && d.rings.length) this.terrain = d; })
        .catch(() => {});

      // Live external state snapshots
      this.telemetry = null;
      this.audio = { track: { title: 'Midnight Sovereign', bpm: 84 }, host: { speaking: false, speaker: null, level: 0 }, cue: null };
      this.worldCfg = { camera: 'auto', focusChar: null, popupMode: 'auto_narration', popupPinned: null, atmosphere: 'auto', showBadges: true };
      this.popupOpen = false;
      this.popupRatio = 0;
      this.bottomOverlayOpen = false;
      this.showRadar = true;
      this.activeArtImg = null;
      this.activeArtUrl = '';
      this.activeArtGpu = 'QUADRO P1000';
      this.activeArtTitle = '';
      this.activePbrImg = null;
      this.activePbrUrl = '';

      // Smooth Atmosphere / Skybox Crossfade
      this.currentSky = 'obsidian_aurora';
      this.prevSky = 'obsidian_aurora';
      this.skyBlend = 1;

      // Smooth damped 3D Camera + Interactive User Orbit/Zoom Offsets
      const p0 = CAMERA_PRESETS.plaza;
      this.cam = { x: p0.x, y: p0.y, z: p0.z, lx: p0.lx, ly: p0.ly, lz: p0.lz };
      this.targetPreset = 'plaza';
      this.userFocusChar = null;
      this.userFocusDistrict = null;
      this.orbitYawOff = 0;
      this.orbitPitchOff = 0;
      this.zoomMult = 1.0;
      this.lastUserInteractAt = 0;
      this.hoveredTarget = null;
      this.hitTargets = [];
      this.lastCamBasis = null;

      this.t = 0;
      this.lastTs = 0;
      this.lastDrawTs = 0;
      this.celebrateTimer = 0;
      this.lastPrCount = 0;
      this.lastRunId = 0;

      // Interactive World Event State (10 rich spectacles!)
      this.activeEvent = null; // { type, startedAt, duration, label, accent, colabPieceIdx }
      this.ambientEventTimer = 28;
      this.ambientEventIdx = 0;
      this.colabArtPinUntil = 0;
      this.colabArtIdx = 0;

      // Floating Volumetric GhostByte Game Flight State + Luminous Wake Particles
      this.gbRotY = 0;
      this.gbRing1A = 0;
      this.gbRing2A = 0;
      this.gbSpinBoost = 0;
      this.gbMode = 'companion'; // 'companion' | 'roam' | 'aurora'
      this.gbModeTimer = 14;
      this.gbWpIdx = 0;
      this.gbTrail = []; // { x, y, z, vy, col, life, dur }

      // Live Zoth Cursorz x Muse Phone Showcase State (Zero-Leak Double-Buffered Frame Loader!)
      this.phoneFeed = null;
      this.phoneFrameImg = null;
      this.phoneFrameLoader = null;
      this.lastPhoneFrameSeq = -1;
      this.phoneZoom = 0;
      this.phoneHolderId = 'mercury';
      this.phoneHolderIdx = 0;
      this.phoneAutoShowcaseTimer = 46;
      this.phonePromoIdx = 0;
      this.phonePromoWasActive = false;
      this.paused = false;

      // Extra Spectacle VFX Pools (Meteor Shower & Holographic Sponsor Sky-Blimp)
      this.meteors = [];
      this.blimp = { active: false, x: -24, y: 10.6, z: -6.5, t: 0, dur: 14, ad: null };

      // Bounded dynamic VFX pools (strict caps -> zero memory growth!)
      this.beams = [];    // { x0, y0, z0, x1, y1, z1, col, t, dur, arcH }
      this.floaters = []; // { x, y, z, text, col, t, dur }
      this.ripples = [];  // { x, z, maxR, col, t, dur }

      // Crew-to-Crew Social Micro-Conversation state
      this.activeConvo = null; // { aId, bId, lineA, lineB, t, dur, col }
      this.convoCooldown = 10;
      this.telemetryPulseCooldown = 9;

      // Ambient particles (campfire embers, data packets)
      this.sparks = [];
      for (let i = 0; i < 42; i++) {
        this.sparks.push({
          x: (Math.random() - 0.5) * 2.2,
          y: Math.random() * 4.5,
          z: (Math.random() - 0.5) * 2.2,
          vy: 0.45 + Math.random() * 0.9,
          col: i % 3 === 0 ? '#22D3EE' : '#F5B82E',
          life: Math.random(),
        });
      }
      this.packets = [];
      for (let i = 0; i < 18; i++) {
        this.packets.push({ t: Math.random(), spd: 0.18 + Math.random() * 0.25, from: i % 6, to: (i + 2) % 6, col: i % 2 === 0 ? '#34D399' : '#22D3EE' });
      }

      // 2 Autonomous 3D Surveyor Drones
      this.drones = [
        { id: 'DRONE-01', col: '#34D399', cx: -7.5, cz: -7.5, rx: 8.2, rz: 6.4, yBase: 7.4, spd: 0.34, ph: 0.0, trail: [] },
        { id: 'DRONE-02', col: '#F5B82E', cx: 8.2,  cz: -5.5, rx: 7.8, rz: 7.5, yBase: 6.8, spd: -0.29, ph: 2.4, trail: [] },
      ];

      // Ambient Volumetric Dust Motes & Orbital Shooting Comet
      this.motes = [];
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: (Math.random() - 0.5) * 34,
          y: 0.8 + Math.random() * 10.5,
          z: (Math.random() - 0.5) * 30 - 3,
          vx: (Math.random() - 0.5) * 0.35,
          vy: 0.08 + Math.random() * 0.16,
          col: i % 3 === 0 ? '#22D3EE' : (i % 2 === 0 ? '#F5B82E' : '#34D399'),
          ph: Math.random() * 6.28,
        });
      }
      this.comet = { active: false, x: 0, y: 60, vx: 260, vy: 32, life: 0, dur: 1.6, nextIn: 7.5 };

      // Autonomous Characters State
      this.chars = CREW_SPECS.map((s, idx) => ({
        ...s,
        vx: 0, vz: 0,
        tx: s.x, tz: s.z,
        facing: 1,
        state: s.id === '1nc0gn30' || s.id === 'ghostbyte' ? 'idle' : 'walk',
        stateTimer: 1.5 + idx * 0.65,
        animPhase: idx * 1.1,
        chipText: s.chips[0],
        chipAlpha: 0,
        chipTimer: 3 + idx * 1.4,
        speaking: false,
        yOff: s.kind === 'ghostbyte_3d' ? 2.25 : 0,
        saluteTimer: 0,
      }));

      // Rolling FPS & World Stats
      this.fpsFrames = 0;
      this.fpsStamp = performance.now();
      this.stats = {
        fps: 30,
        frameMs: 12,
        camera: 'plaza',
        atmosphere: 'obsidian_aurora',
        activeEvent: null,
        activeCharacters: this.chars.length,
        colabGpu: null,
      };
      window.__WORLD_STATS__ = this.stats;

      this._bindPointerControls();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _spawnBeam(x0, y0, z0, x1, y1, z1, col, dur = 2.2, arcH = 2.6) {
      if (this.beams.length >= 20) this.beams.shift();
      this.beams.push({ x0, y0, z0, x1, y1, z1, col, t: 0, dur, arcH });
    }

    _spawnFloater(x, y, z, text, col = '#FCD34D', dur = 3.4) {
      if (this.floaters.length >= 16) this.floaters.shift();
      this.floaters.push({ x, y, z, text: String(text).slice(0, 32), col, t: 0, dur });
    }

    _spawnRipple(x, z, maxR = 14, col = '#F5B82E', dur = 2.4) {
      if (this.ripples.length >= 14) this.ripples.shift();
      this.ripples.push({ x, z, maxR, col, t: 0, dur });
    }

    _bindPointerControls() {
      const el = this.canvas;
      if (!el || typeof el.addEventListener !== 'function') return;
      let dragging = false;
      let movedPx = 0;
      let lastX = 0;
      let lastY = 0;

      const toCanvasCoords = (ev) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return { mx: W / 2, my: H / 2 };
        return {
          mx: ((ev.clientX - r.left) / r.width) * W,
          my: ((ev.clientY - r.top) / r.height) * H,
        };
      };

      el.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0 && ev.pointerType === 'mouse') return;
        dragging = true;
        movedPx = 0;
        lastX = ev.clientX;
        lastY = ev.clientY;
        this.lastUserInteractAt = performance.now();
        el.style.cursor = 'grabbing';
      });

      window.addEventListener('pointermove', (ev) => {
        const { mx, my } = toCanvasCoords(ev);
        if (dragging) {
          const dx = ev.clientX - lastX;
          const dy = ev.clientY - lastY;
          movedPx += Math.hypot(dx, dy);
          lastX = ev.clientX;
          lastY = ev.clientY;
          this.orbitYawOff = Math.max(-1.45, Math.min(1.45, this.orbitYawOff - dx * 0.0045));
          this.orbitPitchOff = Math.max(-2.6, Math.min(5.2, this.orbitPitchOff + dy * 0.018));
          this.lastUserInteractAt = performance.now();
          return;
        }
        // Hit-test hover targets
        const hit = this._pickTarget(mx, my);
        this.hoveredTarget = hit;
        el.style.cursor = hit ? 'pointer' : 'grab';
      });

      window.addEventListener('pointerup', (ev) => {
        if (!dragging) return;
        dragging = false;
        el.style.cursor = this.hoveredTarget ? 'pointer' : 'grab';
        if (movedPx < 7) {
          const { mx, my } = toCanvasCoords(ev);
          this._handleCanvasClick(mx, my);
        }
      });

      el.addEventListener('dblclick', () => {
        this.orbitYawOff = 0;
        this.orbitPitchOff = 0;
        this.zoomMult = 1.0;
        this.userFocusChar = null;
        this.userFocusDistrict = null;
        this._spawnRipple(0, 0, 12, '#22D3EE', 1.8);
      });

      el.addEventListener('wheel', (ev) => {
        ev.preventDefault();
        this.zoomMult = Math.max(0.68, Math.min(1.45, this.zoomMult + (ev.deltaY > 0 ? 0.07 : -0.07)));
        this.lastUserInteractAt = performance.now();
      }, { passive: false });

      window.addEventListener('keydown', (ev) => {
        if (ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return;
        if (ev.key === '1') this.triggerWorldEvent('pulse_wave');
        else if (ev.key === '2') this.triggerWorldEvent('colab_forge_drop');
        else if (ev.key === '3') this.triggerWorldEvent('crew_huddle');
        else if (ev.key === '4') this.triggerWorldEvent('pr_launch');
        else if (ev.key === '5') this.triggerWorldEvent('sentinel_sweep');
        else if (ev.key === '6') this.triggerWorldEvent('ghostbyte_aurora');
        else if (ev.key === '7') this.triggerWorldEvent('cursorz_phone_cam');
        else if (ev.key === '8') this.triggerWorldEvent('stargate_warp');
        else if (ev.key === '9') this.triggerWorldEvent('meteor_shower');
        else if (ev.key === '0') this.triggerWorldEvent('sponsor_blimp');
        else if (ev.key === 'r' || ev.key === 'R') {
          this.orbitYawOff = 0; this.orbitPitchOff = 0; this.zoomMult = 1.0;
          this.userFocusChar = null; this.userFocusDistrict = null;
        } else if (ev.key === 'm' || ev.key === 'M') {
          this.showRadar = !this.showRadar;
        } else if (ev.key === ' ') {
          this.triggerCelebrate();
        }
      });
    }

    _pickTarget(mx, my) {
      let best = null;
      let bestD = Infinity;
      for (const h of this.hitTargets) {
        const d = Math.hypot(mx - h.sx, my - h.sy);
        if (d <= h.r && d < bestD) {
          bestD = d;
          best = h;
        }
      }
      return best;
    }

    _unprojectToFloor(mx, my) {
      const b = this.lastCamBasis;
      if (!b) return null;
      const nx = (mx - b.cx) / FOV;
      const ny = (b.cy - my) / FOV;
      const dx = b.fwd[0] + nx * b.right[0] + ny * b.up[0];
      const dy = b.fwd[1] + nx * b.right[1] + ny * b.up[1];
      const dz = b.fwd[2] + nx * b.right[2] + ny * b.up[2];
      if (dy >= -0.02) return null;
      const t = -this.cam.y / dy;
      if (t <= 0 || t > 65) return null;
      return { x: Math.max(-22, Math.min(22, this.cam.x + dx * t)), z: Math.max(-22, Math.min(14, this.cam.z + dz * t)) };
    }

    _handleCanvasClick(mx, my) {
      this.lastUserInteractAt = performance.now();
      const hit = this._pickTarget(mx, my);
      if (hit) {
        if (hit.kind === 'char') {
          const ch = this.chars.find((c) => c.id === hit.id);
          if (ch) {
            this.userFocusDistrict = null;
            this.userFocusChar = (this.userFocusChar === ch.id) ? null : ch.id;
            ch.saluteTimer = 2.6;
            ch.chipText = ch.chips[0];
            ch.chipAlpha = 1.0;
            this._spawnRipple(ch.x, ch.z, 5.5, ch.color, 1.4);
            this._spawnFloater(ch.x, 3.6, ch.z, `${ch.name} · ${ch.chips[0]}`, ch.color, 3.2);
            this._spawnBeam(ch.x, 1.8, ch.z, 0, 2.2, 0, ch.color, 1.8, 2.0);
          }
          return;
        }
        if (hit.kind === 'district') {
          if (hit.id === 'gate') {
            const skies = Object.keys(ATMOSPHERES);
            const nextSky = skies[(skies.indexOf(this.currentSky) + 1) % skies.length];
            this.worldCfg.atmosphere = nextSky;
            this._spawnRipple(0, -19.5, 22, '#22D3EE', 2.4);
            this._spawnFloater(0, 8.6, -19.5, `PORTAL SHIFT · ${nextSky.replace('_', ' ').toUpperCase()}`, '#22D3EE', 3.4);
            return;
          }
          const dist = DISTRICTS[hit.id];
          if (dist) {
            this.userFocusChar = null;
            this.userFocusDistrict = (this.userFocusDistrict === dist.cam) ? null : dist.cam;
            this._spawnRipple(dist.x, dist.z, 12, dist.col, 2.0);
            this.triggerWorldEvent(dist.event);
          }
          return;
        }
      }
      // Clicked open Sanctuary floor -> spawn Quantum Ping Ripple & call Shiba + Neko!
      const pt = this._unprojectToFloor(mx, my);
      if (pt) {
        this._spawnRipple(pt.x, pt.z, 7.5, '#F5B82E', 1.8);
        this._spawnFloater(pt.x, 1.4, pt.z, '✦ PING', '#FCD34D', 1.8);
        for (const m of this.chars) {
          if (m.kind === 'mascot') {
            m.tx = pt.x + (m.id === 'shiba' ? -1.0 : 1.0);
            m.tz = pt.z + (m.id === 'shiba' ? 0.4 : -0.4);
            m.state = 'walk';
            m.stateTimer = 6.0;
            m.chipText = m.id === 'shiba' ? 'WOOF!' : 'NYA!';
            m.chipAlpha = 1.0;
          }
        }
      }
    }

    setTelemetry(tel) {
      if (!tel) return;
      if (this.lastPrCount && Number(tel.prTotal || 0) > this.lastPrCount) {
        this.triggerWorldEvent('pr_launch');
      }
      this.lastPrCount = Number(tel.prTotal || this.lastPrCount || 0);

      // Detect fresh autonomous SQLite fleet execution and fire a live 3D telemetry beam!
      const topRun = Array.isArray(tel.runs) && tel.runs.length ? tel.runs[0] : null;
      const runKey = topRun ? `${topRun.id || ''}:${topRun.track || ''}:${topRun.target || ''}` : '';
      if (runKey && this.lastRunId && runKey !== this.lastRunId) {
        this._fireTelemetryRunBeam(topRun);
      }
      if (runKey) this.lastRunId = runKey;

      this.telemetry = tel;
      if (tel.colabForge?.gpu) this.stats.colabGpu = tel.colabForge.gpu;
      if (tel.worldState) this.worldCfg = { ...this.worldCfg, ...tel.worldState };
      if (tel.phoneFeed) this.setPhoneFeed(tel.phoneFeed);

      // Sync live GPU Art Monolith texture (Quadro P1000 GLSL + Colab Tesla T4 SDXL-Turbo CUDA!)
      const gallery = tel.artGallery || [];
      const artSt = tel.artState || {};
      if (gallery.length) {
        let piece = null;
        if (this.t < this.colabArtPinUntil) {
          const t4Pieces = gallery.filter((g) => String(g.id || '').startsWith('t4-') || String(g.gpu || '').toLowerCase().includes('t4'));
          if (t4Pieces.length) piece = t4Pieces[this.colabArtIdx % t4Pieces.length];
        }
        if (!piece) {
          piece = (artSt.pieceId && gallery.find((g) => g.id === artSt.pieceId))
            || gallery[Math.floor((Date.now() / ((artSt.rotateSec || 18) * 1000)) % gallery.length)];
        }
        const url = piece && (piece.stillUrl || piece.loopUrl);
        if (url && url !== this.activeArtUrl) {
          this.activeArtUrl = url;
          this.activeArtImg = loadSprite(`art:${url}`, url);
          this.activeArtGpu = piece.gpu
            ? String(piece.gpu).toUpperCase().replace(/^NVIDIA\s+/i, '').replace(/\/PCIE\/SSE2$/i, '').trim()
            : 'QUADRO P1000';
          this.activeArtTitle = piece.title || '';
        }
      }

      // Sync live Quest 3S PBR Orb texture
      const mats = tel.gpuMaterials || [];
      if (mats.length) {
        const chosen = (tel.pbrPin && mats.find((m) => m.slug === tel.pbrPin)) || mats[0];
        const purl = chosen && chosen.albedoUrl;
        if (purl && purl !== this.activePbrUrl) {
          this.activePbrUrl = purl;
          this.activePbrImg = loadSprite(`pbr:${purl}`, purl);
        }
      }

      // Update live crew micro-chips with real VPS metrics
      const sitesOk = (tel.sites || []).filter((s) => s.ok).length;
      const sitesAll = (tel.sites || []).length || 12;
      const cAthena = this.chars.find((c) => c.id === 'athena');
      if (cAthena) cAthena.chips[0] = `${sitesOk}/${sitesAll} 200 OK`;
      const cMerc = this.chars.find((c) => c.id === 'mercury');
      if (cMerc) cMerc.chips[0] = `${tel.prTotal || 140} PRS`;
      const cIgnis = this.chars.find((c) => c.id === 'ignis');
      if (cIgnis && tel.readmeStats) {
        if (Array.isArray(tel.readmeStats)) {
          const total = tel.readmeStats.reduce((a, r) => a + Number(r.c || 0), 0);
          const done = tel.readmeStats
            .filter((r) => ['pr_opened', 'done', 'merged', 'completed'].includes(String(r.status || '').toLowerCase()))
            .reduce((a, r) => a + Number(r.c || 0), 0);
          if (total > 0) cIgnis.chips[0] = `RM ${done}/${total}`;
        } else if (tel.readmeStats.total) {
          cIgnis.chips[0] = `RM ${tel.readmeStats.done || 0}/${tel.readmeStats.total}`;
        }
      }
      const cNexus = this.chars.find((c) => c.id === 'nexus');
      if (cNexus) cNexus.chips[0] = tel.colabForge?.gpu ? `T4 · ${mats.length || 16} PBRS` : `${mats.length || 16} PBRS`;
    }

    _fireTelemetryRunBeam(run) {
      if (!run) return;
      const agentId = TRACK_TO_AGENT[run.track] || 'aether';
      const ch = this.chars.find((c) => c.id === agentId);
      if (!ch) return;
      const targetDist = DISTRICTS[ch.home] || DISTRICTS.plaza;
      this._spawnBeam(ch.x, 1.8, ch.z, targetDist.x, 3.2, targetDist.z, ch.color, 2.4, 3.2);
      this._spawnBeam(targetDist.x, 3.0, targetDist.z, 0, 2.4, 0, '#22D3EE', 2.2, 2.8);
      this._spawnFloater(ch.x, 3.4, ch.z, `⚡ ${String(run.track || 'OPS').toUpperCase()}`, ch.color, 3.2);
      ch.chipText = String(run.target || run.track || 'RUN OK').replace(/^https?:\/\//, '').slice(0, 16);
      ch.chipAlpha = 1.0;
    }

    setPhoneFeed(pf) {
      if (!pf || typeof pf !== 'object') return;
      this.phoneFeed = pf;
      const seq = Number(pf.frameSeq || 0);
      if (pf.hasFrame && pf.frameUrl && seq !== this.lastPhoneFrameSeq) {
        this.lastPhoneFrameSeq = seq;
        const nextImg = new Image();
        nextImg.decoding = 'async';
        nextImg.onload = () => {
          this.phoneFrameImg = nextImg;
        };
        nextImg.src = pf.frameUrl;
      }
    }

    setAudio(audio) {
      if (!audio) return;
      this.audio = audio;
    }

    setPopupState(isOpen, cameraHint) {
      this.popupOpen = Boolean(isOpen);
      if (cameraHint && CAMERA_PRESETS[cameraHint]) {
        this.targetPreset = cameraHint;
      } else if (!isOpen) {
        this.targetPreset = 'plaza';
      }
    }

    setBottomOverlayOpen(isOpen) {
      this.bottomOverlayOpen = Boolean(isOpen);
    }

    triggerCelebrate() {
      this.triggerWorldEvent('pr_launch');
    }

    triggerWorldEvent(eventName, payload = {}) {
      const ev = String(eventName || 'pulse_wave').toLowerCase();
      const specs = {
        pulse_wave:        { dur: 6.5,  label: 'LATTICE SHOCKWAVE',              accent: '#F5B82E' },
        colab_forge_drop:  { dur: 9.0,  label: 'COLAB TESLA T4 FORGE DROP',      accent: '#22D3EE' },
        crew_huddle:       { dur: 11.0, label: 'PANTHEON WAR-ROOM HUDDLE',       accent: '#FCD34D' },
        pr_launch:         { dur: 8.5,  label: 'PR ORBITAL SKYBEAM LAUNCH',      accent: '#F5B82E' },
        sentinel_sweep:    { dur: 8.5,  label: 'CITADEL SENTINEL RADAR',         accent: '#34D399' },
        ghostbyte_aurora:  { dur: 10.5, label: 'GHOSTBYTE AURORA OVERDRIVE',     accent: '#00D5FF' },
        cursorz_phone_cam: { dur: 16.5, label: 'ZOTH CURSORZ × MUSE · LIVE PHONE', accent: '#A78BFA' },
        stargate_warp:     { dur: 9.5,  label: 'ZOTH STARGATE HYPERSPACE SURGE', accent: '#22D3EE' },
        meteor_shower:     { dur: 9.0,  label: 'SOVEREIGN DATA METEOR SHOWER',   accent: '#FCD34D' },
        sponsor_blimp:     { dur: 13.5, label: 'SPONSOR SKY-BLIMP PARADE',       accent: '#F5B82E' },
      };
      const sp = specs[ev] || specs.pulse_wave;
      this.activeEvent = { type: ev, t: 0, dur: sp.dur, label: sp.label, accent: sp.accent, payload };
      this.stats.activeEvent = ev;

      if (ev === 'pulse_wave') {
        this._spawnRipple(0, 0, 32, '#F5B82E', 2.8);
        this._spawnRipple(0, 0, 26, '#22D3EE', 3.4);
        this._spawnFloater(0, 4.8, 0, '✦ PANTHEON LATTICE SYNC', '#FCD34D', 3.4);
        for (const d of Object.values(DISTRICTS)) {
          if (d.x || d.z) this._spawnBeam(0, 2.5, 0, d.x, 3.0, d.z, d.col, 2.2, 3.6);
        }
      } else if (ev === 'colab_forge_drop') {
        this.colabArtIdx++;
        this.colabArtPinUntil = this.t + 26;
        if (this.telemetry) this.setTelemetry(this.telemetry);
        this._spawnRipple(12.6, -11.0, 16, '#22D3EE', 2.6);
        this._spawnRipple(12.6, -11.0, 11, '#F5B82E', 3.2);
        this._spawnFloater(12.6, 6.2, -11.0, 'TESLA T4 CUDA · ORBITAL DROP', '#22D3EE', 4.2);
        this._spawnFloater(14.5, 8.2, -14.5, 'NEW CUDA ART SYNCED', '#FCD34D', 4.2);
        for (const id of ['nexus', 'kitsune']) {
          const c = this.chars.find((x) => x.id === id);
          if (c) {
            c.tx = id === 'nexus' ? 11.0 : 14.2;
            c.tz = id === 'nexus' ? -9.0 : -9.8;
            c.state = 'walk';
            c.stateTimer = 8.0;
            c.chipText = 'CUDA SYNC!';
            c.chipAlpha = 1.0;
          }
        }
      } else if (ev === 'crew_huddle') {
        this._spawnRipple(0, 0, 14, '#FCD34D', 2.4);
        this._spawnFloater(0, 5.4, 0, '◉ PANTHEON WAR-ROOM SYNC', '#FCD34D', 4.5);
        this.chars.forEach((c, idx) => {
          const ang = (idx / this.chars.length) * Math.PI * 2;
          const r = c.kind === 'mascot' ? 3.0 : 4.6;
          c.tx = Math.cos(ang) * r;
          c.tz = Math.sin(ang) * r;
          c.state = 'walk';
          c.stateTimer = 10.5;
        });
      } else if (ev === 'pr_launch') {
        this.celebrateTimer = 8.0;
        this._spawnRipple(-15.0, 3.5, 18, '#F5B82E', 2.8);
        this._spawnFloater(-15.0, 7.2, 3.5, `★ ${this.lastPrCount || 140} VERIFIED PRS SHIPPED`, '#FCD34D', 4.2);
        for (const c of this.chars) {
          if (['1nc0gn30', 'mercury', 'ignis', 'shiba', 'neko'].includes(c.id)) {
            c.state = 'celebrate';
            c.stateTimer = 6.5;
          }
        }
      } else if (ev === 'sentinel_sweep') {
        this._spawnRipple(-12.5, -13.2, 24, '#34D399', 3.4);
        this._spawnRipple(-12.5, -13.2, 16, '#22D3EE', 2.4);
        const sites = this.telemetry?.sites || [];
        const okCnt = sites.filter((s) => s.ok).length || 12;
        this._spawnFloater(-12.5, 8.0, -13.2, `◉ CITADEL ${okCnt}/${sites.length || 12} HTTP 200`, '#34D399', 4.2);
        const athena = this.chars.find((c) => c.id === 'athena');
        const lycan = this.chars.find((c) => c.id === 'lycan');
        if (athena) this._spawnBeam(athena.x, 1.8, athena.z, -12.5, 5.4, -13.2, '#34D399', 2.6, 2.2);
        if (lycan) this._spawnBeam(lycan.x, 1.8, lycan.z, -12.5, 5.4, -13.2, '#22D3EE', 2.6, 2.2);
      } else if (ev === 'ghostbyte_aurora') {
        this.gbSpinBoost = 3.2;
        this.gbMode = 'aurora';
        this.gbModeTimer = 10.5;
        this._spawnRipple(0, 0, 28, '#00D5FF', 3.0);
        this._spawnRipple(0, 0, 20, '#32FF85', 3.6);
        this._spawnFloater(0, 6.2, 0.5, '✦ GHOSTBYTE AURORA OVERDRIVE', '#00D5FF', 4.4);
        for (const d of Object.values(DISTRICTS)) {
          if (d.x || d.z) this._spawnBeam(0, 4.4, 0.4, d.x, 3.2, d.z, '#00D5FF', 2.8, 4.2);
        }
      } else if (ev === 'cursorz_phone_cam') {
        const requestedHolder = payload && payload.holder && PHONE_HOLDER_AGENTS.includes(payload.holder)
          ? payload.holder
          : PHONE_HOLDER_AGENTS[this.phoneHolderIdx % PHONE_HOLDER_AGENTS.length];
        this.phoneHolderId = requestedHolder;
        this.phoneHolderIdx++;
        this.gbSpinBoost = 1.8;
        const holderCh = this.chars.find((c) => c.id === this.phoneHolderId);
        if (holderCh) {
          this._spawnRipple(holderCh.x, holderCh.z, 9, '#A78BFA', 2.2);
          this._spawnFloater(holderCh.x, 4.2, holderCh.z, `📱 ${holderCh.name} · LIVE CURSORZ × MUSE`, '#A78BFA', 4.2);
          this._spawnBeam(holderCh.x, 2.2, holderCh.z, 0, 3.6, 0, '#A78BFA', 2.2, 2.4);
        }
      } else if (ev === 'stargate_warp') {
        const skies = Object.keys(ATMOSPHERES);
        const nextSky = skies[(skies.indexOf(this.currentSky) + 1) % skies.length];
        this.prevSky = this.currentSky;
        this.currentSky = nextSky;
        this.skyBlend = 0;
        this._spawnRipple(0, -19.5, 30, '#22D3EE', 3.4);
        this._spawnRipple(0, -19.5, 22, '#F5B82E', 2.6);
        this._spawnFloater(0, 9.8, -19.5, `✦ STARGATE WARP · ${nextSky.replace('_', ' ').toUpperCase()}`, '#22D3EE', 4.4);
        this._spawnBeam(0, 5.2, -19.5, 0, 3.8, 0, '#22D3EE', 3.0, 5.0);
        this._spawnBeam(0, 5.2, -19.5, 13.5, 4.0, -12, '#F5B82E', 2.8, 4.0);
        this._spawnBeam(0, 5.2, -19.5, -13.0, 4.0, -13, '#34D399', 2.8, 4.0);
      } else if (ev === 'meteor_shower') {
        this.meteors = [];
        const cols = ['#FEF9C3', '#00D5FF', '#32FF85', '#F5B82E', '#A78BFA', '#38BDF8'];
        for (let i = 0; i < 7; i++) {
          const fromLeft = i % 2 === 0;
          this.meteors.push({
            delay: i * 0.85,
            life: 0,
            dur: 1.55,
            x: fromLeft ? (80 + i * 90) : (W - 80 - i * 85),
            y: 44 + (i % 4) * 34,
            vx: (fromLeft ? 1 : -1) * (460 + (i % 3) * 110),
            vy: 62 + (i % 3) * 28,
            col: cols[i % cols.length],
          });
        }
        this._spawnFloater(0, 7.6, -10.0, '☄ SOVEREIGN DATA METEOR SHOWER', '#FCD34D', 4.2);
      } else if (ev === 'sponsor_blimp') {
        const adsList = this.telemetry?.ads?.ads?.filter((a) => a.active) || [];
        const pickAd = adsList.length ? adsList[Math.floor(this.t / 13) % adsList.length] : null;
        this.blimp = { active: true, x: -10, y: 8.4, z: -2.2, t: 0, dur: 13.5, ad: pickAd };
        this._spawnRipple(14.5, 4.5, 16, '#F5B82E', 2.8);
        this._spawnFloater(14.5, 7.4, 4.5, `✦ ${(pickAd?.brand || 'SPONSOR SPOTLIGHT').toUpperCase()}`, '#FCD34D', 4.0);
      }
    }

    _startAmbientConvo() {
      const tel = this.telemetry || {};
      const sites = tel.sites || [];
      const okSites = sites.filter((s) => s.ok).length || 12;
      const avgMs = sites.length ? Math.round(sites.reduce((a, s) => a + Number(s.latency_ms || 0), 0) / sites.length) : 194;
      const prs = tel.prTotal || 140;
      const pbrs = (tel.gpuMaterials || []).length || 16;
      const runs = tel.totalRuns || 1618;
      const t4 = tel.colabForge?.gpu ? 'Tesla T4 CUDA' : 'Colab T4 GPU';

      const pairs = [
        ['athena',   'lycan',     `${okSites}/${sites.length || 12} HTTP 200 · ${avgMs}ms`, 'CI 0 failing · 371 repos', '#34D399'],
        ['mercury',  'ignis',     `${prs} PRs verified & green`,                            'README v3 factory synced', '#F5B82E'],
        ['nexus',    'kitsune',   `${t4} forged ${pbrs} PBRs`,                              'Art Monolith 60fps locked', '#22D3EE'],
        ['chronos',  'aether',    'ZothOS 440 CLIs synced',                                 `${runs} fleet runs logged`, '#38BDF8'],
        ['1nc0gn30', 'ghostbyte', 'Sanctuary telemetry green',                              'All 12 Pantheon agents live', '#FCD34D'],
      ];
      const pick = pairs[Math.floor(Math.random() * pairs.length)];
      const a = this.chars.find((c) => c.id === pick[0]);
      const b = this.chars.find((c) => c.id === pick[1]);
      if (!a || !b || a.speaking || b.speaking) return;
      this.activeConvo = { aId: pick[0], bId: pick[1], lineA: pick[2], lineB: pick[3], col: pick[4], t: 0, dur: 7.5 };
      this._spawnBeam(a.x, 1.8, a.z, b.x, 1.8, b.z, pick[4], 2.0, 1.4);
    }

    // 3D Camera Basis & Perspective Projection
    _buildCamBasis() {
      const fx = this.cam.lx - this.cam.x;
      const fy = this.cam.ly - this.cam.y;
      const fz = this.cam.lz - this.cam.z;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const fwd = [fx / fl, fy / fl, fz / fl];
      const rl = Math.hypot(-fwd[2], fwd[0]) || 1;
      const right = [-fwd[2] / rl, 0, fwd[0] / rl];
      const up = [
        right[1] * fwd[2] - right[2] * fwd[1],
        right[2] * fwd[0] - right[0] * fwd[2],
        right[0] * fwd[1] - right[1] * fwd[0],
      ];
      const cx = W * (0.50 - 0.145 * this.popupRatio);
      const cy = H * 0.50;
      const yaw = Math.atan2(fwd[0], -fwd[2]);
      return { fwd, right, up, cx, cy, yaw };
    }

    _proj(wx, wy, wz, b) {
      const dx = wx - this.cam.x;
      const dy = wy - this.cam.y;
      const dz = wz - this.cam.z;
      const cz = dx * b.fwd[0] + dy * b.fwd[1] + dz * b.fwd[2];
      if (cz < 1.2) return null;
      const cx3 = dx * b.right[0] + dy * b.right[1] + dz * b.right[2];
      const cy3 = dx * b.up[0] + dy * b.up[1] + dz * b.up[2];
      const scale = FOV / cz;
      return { sx: b.cx + cx3 * scale, sy: b.cy - cy3 * scale, cz, scale };
    }

    _updateSim(dt) {
      this.t += dt;
      if (this.celebrateTimer > 0) this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);

      // Update active interactive World Event
      if (this.activeEvent) {
        this.activeEvent.t += dt;
        // During crew huddle, emit converging beams from agents to central core
        if (this.activeEvent.type === 'crew_huddle' && Math.random() < dt * 3.5) {
          const rc = this.chars[Math.floor(Math.random() * 10)];
          if (rc) this._spawnBeam(rc.x, 1.6, rc.z, 0, 3.8, 0, rc.color, 1.4, 1.2);
        }
        if (this.activeEvent.type === 'ghostbyte_aurora' && Math.random() < dt * 2.8) {
          const rc = this.chars[Math.floor(Math.random() * 10)];
          if (rc && rc.id !== 'ghostbyte') this._spawnBeam(0, 4.3, 0.5, rc.x, 2.0, rc.z, '#00D5FF', 1.6, 2.0);
        }
        if (this.activeEvent.t >= this.activeEvent.dur) {
          this.activeEvent = null;
          this.stats.activeEvent = null;
        }
      } else {
        // Autonomous Ambient Event Choreography every ~38s so 24/7 X stream stays electric & alive!
        this.ambientEventTimer -= dt;
        if (this.ambientEventTimer <= 0) {
          const hasPhone = Boolean(this.phoneFeed && (this.phoneFeed.online || this.phoneFeed.hasFrame));
          const cycle = hasPhone
            ? ['ghostbyte_aurora', 'cursorz_phone_cam', 'sentinel_sweep', 'sponsor_blimp', 'colab_forge_drop', 'cursorz_phone_cam', 'stargate_warp', 'meteor_shower', 'crew_huddle', 'pr_launch']
            : ['ghostbyte_aurora', 'sentinel_sweep', 'sponsor_blimp', 'colab_forge_drop', 'stargate_warp', 'meteor_shower', 'pulse_wave', 'crew_huddle', 'pr_launch', 'cursorz_phone_cam'];
          this.triggerWorldEvent(cycle[this.ambientEventIdx % cycle.length]);
          this.ambientEventIdx++;
          this.ambientEventTimer = 38;
        }
      }

      // Update Sponsor Sky-Blimp & Meteor Shower Pools
      if (this.blimp.active) {
        this.blimp.t += dt;
        const bp = this.blimp.t / this.blimp.dur;
        this.blimp.x = -12 + bp * 32;
        this.blimp.y = 8.4 + Math.sin(this.t * 1.4) * 0.42;
        this.blimp.z = -3.8 + Math.sin(bp * Math.PI) * 4.5;
        if (this.blimp.t >= this.blimp.dur) this.blimp.active = false;
      }
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        if (m.delay > 0) { m.delay -= dt; continue; }
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.dur) this.meteors.splice(i, 1);
      }

      // Smoothly animate Zoomed-In Agent Holding Live Zoth Cursorz x Muse Phone Showcase
      const wantPhoneShowcase = (this.activeEvent && this.activeEvent.type === 'cursorz_phone_cam')
        || this.worldCfg.camera === 'phone_cam'
        || this.targetPreset === 'phone_cam';
      const targetPhoneZoom = wantPhoneShowcase ? 1 : 0;
      this.phoneZoom += (targetPhoneZoom - this.phoneZoom) * Math.min(1, dt * 4.2);
      if (this.phoneZoom < 0.005 && targetPhoneZoom === 0) this.phoneZoom = 0;

      // Update Floating Volumetric GhostByte Orbital Rings & Luminous Wake Trail
      const gbSpeaking = Boolean(this.audio?.host?.speaking && this.audio?.host?.speaker === 'ghostbyte');
      this.gbSpinBoost = Math.max(0, this.gbSpinBoost - dt * 1.1);
      const gbBoost = gbSpeaking ? 2.4 : this.gbSpinBoost;
      this.gbRotY += dt * (0.95 + gbBoost * 2.2);
      this.gbRing1A += dt * (1.85 + gbBoost * 2.8);
      this.gbRing2A -= dt * (1.42 + gbBoost * 2.3);
      for (let i = this.gbTrail.length - 1; i >= 0; i--) {
        const p = this.gbTrail[i];
        p.life += dt;
        p.y += p.vy * dt;
        if (p.life >= p.dur) this.gbTrail.splice(i, 1);
      }

      // Smoothly return manual orbit/zoom after 15s of user idle
      if (performance.now() - this.lastUserInteractAt > 15000) {
        this.orbitYawOff += (0 - this.orbitYawOff) * Math.min(1, dt * 1.2);
        this.orbitPitchOff += (0 - this.orbitPitchOff) * Math.min(1, dt * 1.2);
        this.zoomMult += (1.0 - this.zoomMult) * Math.min(1, dt * 1.2);
      }

      // Smooth framing shift when spatial holographic window is open
      const targetPop = this.popupOpen ? 1 : 0;
      this.popupRatio += (targetPop - this.popupRatio) * Math.min(1, dt * 4.5);

      const host = this.audio?.host || {};
      const cue = this.audio?.cue || {};
      const speaking = Boolean(host.speaking);
      const speakerId = host.speaker || '';
      const bpm = Number(this.audio?.track?.bpm || 84);
      const beatPhase = (this.t * bpm) / 60;

      // Determine active camera preset
      let presetName = this.targetPreset || 'plaza';
      if (this.userFocusDistrict && CAMERA_PRESETS[this.userFocusDistrict]) {
        presetName = this.userFocusDistrict;
      } else if (this.worldCfg.camera && this.worldCfg.camera !== 'auto' && CAMERA_PRESETS[this.worldCfg.camera]) {
        presetName = this.worldCfg.camera;
      } else if (this.activeEvent && !speaking) {
        if (this.activeEvent.type === 'colab_forge_drop') presetName = 'forge';
        else if (this.activeEvent.type === 'sentinel_sweep') presetName = 'citadel';
        else if (this.activeEvent.type === 'pr_launch') presetName = 'velocity';
        else if (this.activeEvent.type === 'crew_huddle' || this.activeEvent.type === 'ghostbyte_aurora') presetName = 'plaza';
        else if (this.activeEvent.type === 'cursorz_phone_cam') presetName = 'phone_cam';
        else if (this.activeEvent.type === 'stargate_warp') presetName = 'gate';
        else if (this.activeEvent.type === 'sponsor_blimp') presetName = 'plaza';
      } else if (speaking && cue && cue.camera && CAMERA_PRESETS[cue.camera]) {
        presetName = cue.camera;
      } else if (!this.popupOpen) {
        const tour = ['plaza', 'gate', 'citadel', 'forge', 'drone_cam', 'velocity', 'plaza', 'art'];
        presetName = tour[Math.floor(this.t / 22) % tour.length];
      }
      this.stats.camera = presetName;
      const cp = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.plaza;

      // Resolve Target Atmosphere / Colab CUDA Skybox
      const wantedSky = (this.worldCfg.atmosphere && this.worldCfg.atmosphere !== 'auto' && ATMOSPHERES[this.worldCfg.atmosphere])
        ? this.worldCfg.atmosphere
        : (cp.sky || 'obsidian_aurora');
      if (wantedSky !== this.currentSky) {
        this.prevSky = this.currentSky;
        this.currentSky = wantedSky;
        this.skyBlend = 0;
      }
      if (this.skyBlend < 1) this.skyBlend = Math.min(1, this.skyBlend + dt * 0.85);
      this.stats.atmosphere = this.currentSky;

      // Smooth damped camera tracking + DRONE-01 aerial chase cam + manual orbit/zoom support
      let tlx = cp.lx;
      let tly = cp.ly;
      let tlz = cp.lz;
      let baseDx = (cp.x + Math.sin(this.t * cp.orbitSpd) * cp.orbitR) - tlx;
      let baseDy = (cp.y + Math.sin(this.t * 0.23) * 0.35) - tly;
      let baseDz = (cp.z + Math.cos(this.t * cp.orbitSpd) * (cp.orbitR * 0.55)) - tlz;

      if (presetName === 'drone_cam') {
        const a = this.t * 0.22;
        tlx = Math.sin(a * 0.5) * 4.5;
        tly = 2.4;
        tlz = -5.5 + Math.cos(a * 0.5) * 3.0;
        baseDx = Math.cos(a) * 19.5 - tlx;
        baseDy = 7.8 + Math.sin(this.t * 0.55) * 1.4 - tly;
        baseDz = Math.sin(a) * 17.5 + 4.0 - tlz;
      }

      const focusId = this.userFocusChar || this.worldCfg.focusChar;
      if (focusId) {
        const fc = this.chars.find((c) => c.id === focusId);
        if (fc) {
          tlx = fc.x; tly = 1.6; tlz = fc.z;
          baseDx = Math.sin(this.t * 0.16) * 4.2;
          baseDy = 2.0;
          baseDz = 9.0;
        }
      }

      // Apply interactive yaw orbit + pitch + zoom around look target
      const cosY = Math.cos(this.orbitYawOff);
      const sinY = Math.sin(this.orbitYawOff);
      const rdx = (baseDx * cosY - baseDz * sinY) * this.zoomMult;
      const rdz = (baseDx * sinY + baseDz * cosY) * this.zoomMult;
      const tx = tlx + rdx;
      const ty = Math.max(1.8, tly + baseDy * this.zoomMult + this.orbitPitchOff);
      const tz = tlz + rdz;

      const camSmooth = Math.min(1, dt * 2.4);
      this.cam.x += (tx - this.cam.x) * camSmooth;
      this.cam.y += (ty - this.cam.y) * camSmooth;
      this.cam.z += (tz - this.cam.z) * camSmooth;
      this.cam.lx += (tlx - this.cam.lx) * camSmooth;
      this.cam.ly += (tly - this.cam.ly) * camSmooth;
      this.cam.lz += (tlz - this.cam.lz) * camSmooth;

      // Update Sparks, Packets, Drones, Beams, Floaters, Ripples
      for (const sp of this.sparks) {
        sp.y += sp.vy * dt;
        sp.x += Math.sin(this.t * 2.4 + sp.life * 10) * 0.18 * dt;
        if (sp.y > 5.4) {
          sp.y = 0.25;
          sp.x = (Math.random() - 0.5) * 1.6;
          sp.z = (Math.random() - 0.5) * 1.6;
        }
      }
      for (const pk of this.packets) pk.t = (pk.t + pk.spd * dt) % 1;

      for (const dr of this.drones) {
        const a = this.t * dr.spd + dr.ph;
        dr.x = dr.cx + Math.cos(a) * dr.rx;
        dr.z = dr.cz + Math.sin(a) * dr.rz;
        dr.y = dr.yBase + Math.sin(this.t * 1.7 + dr.ph) * 0.55;
        if (Math.floor(this.t * 12) !== dr._lastT) {
          dr._lastT = Math.floor(this.t * 12);
          dr.trail.push([dr.x, dr.y, dr.z]);
          if (dr.trail.length > 8) dr.trail.shift();
        }
      }

      // Drift ambient volumetric air motes + periodic horizon comet
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y > 12.0) { m.y = 0.7; m.x = (Math.random() - 0.5) * 34; m.z = (Math.random() - 0.5) * 30 - 3; }
      }
      if (this.comet.active) {
        this.comet.life += dt;
        this.comet.x += this.comet.vx * dt;
        this.comet.y += this.comet.vy * dt;
        if (this.comet.life >= this.comet.dur) {
          this.comet.active = false;
          this.comet.nextIn = 12 + Math.random() * 11;
        }
      } else {
        this.comet.nextIn -= dt;
        if (this.comet.nextIn <= 0) {
          const fromLeft = Math.random() < 0.5;
          this.comet.active = true;
          this.comet.life = 0;
          this.comet.dur = 1.4;
          this.comet.x = fromLeft ? 120 : W - 120;
          this.comet.y = 58 + Math.random() * 110;
          this.comet.vx = (fromLeft ? 1 : -1) * (420 + Math.random() * 180);
          this.comet.vy = 45 + Math.random() * 45;
        }
      }

      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].t += dt;
        if (this.beams[i].t >= this.beams[i].dur) this.beams.splice(i, 1);
      }
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        this.floaters[i].t += dt;
        this.floaters[i].y += dt * 0.65;
        if (this.floaters[i].t >= this.floaters[i].dur) this.floaters.splice(i, 1);
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].t += dt;
        if (this.ripples[i].t >= this.ripples[i].dur) this.ripples.splice(i, 1);
      }

      // Crew-to-crew micro-conversations & ambient live telemetry beam pulses
      if (this.activeConvo) {
        this.activeConvo.t += dt;
        if (this.activeConvo.t >= this.activeConvo.dur) this.activeConvo = null;
      } else {
        this.convoCooldown -= dt;
        if (this.convoCooldown <= 0 && !speaking) {
          this._startAmbientConvo();
          this.convoCooldown = 16 + Math.random() * 8;
        }
      }
      this.telemetryPulseCooldown -= dt;
      if (this.telemetryPulseCooldown <= 0 && this.telemetry?.runs?.length) {
        const pickRun = this.telemetry.runs[Math.floor(Math.random() * Math.min(8, this.telemetry.runs.length))];
        this._fireTelemetryRunBeam(pickRun);
        this.telemetryPulseCooldown = 14 + Math.random() * 6;
      }

      // Update Continuously Alive 1nc0gn30 & Pantheon Crew Simulation
      const cueChars = Array.isArray(cue?.characters) ? cue.characters : [];
      const inHuddle = this.activeEvent && this.activeEvent.type === 'crew_huddle';
      for (const c of this.chars) {
        c.animPhase += dt * (c.state === 'walk' ? 8.5 : (c.state === 'celebrate' ? 10.0 : 4.2));
        if (c.saluteTimer > 0) c.saluteTimer = Math.max(0, c.saluteTimer - dt);
        const isSpeakingSelf = speaking && speakerId === c.id;
        c.speaking = isSpeakingSelf;

        // Special Game-Faithful Volumetric 3D Hover & Free-Roaming Flight for GHOSTBYTE!
        if (c.kind === 'ghostbyte_3d') {
          const hostChar = this.chars.find((p) => p.id === '1nc0gn30');
          let gx = c.x, gy = 2.25, gz = c.z;
          if (this.activeEvent && this.activeEvent.type === 'ghostbyte_aurora') {
            gx = Math.sin(this.t * 1.4) * 1.4;
            gy = 4.25 + Math.sin(this.t * 3.1) * 0.35;
            gz = 0.6 + Math.cos(this.t * 1.4) * 1.1;
            c.state = 'speak';
          } else if (isSpeakingSelf) {
            gx = (presetName === 'plaza' || presetName === 'hosts') ? 1.55 : (tlx + 1.8);
            gz = (presetName === 'plaza' || presetName === 'hosts') ? 3.3 : (tlz + 4.2);
            gy = 2.15 + Math.sin(this.t * 3.2) * 0.24 + (host.level || 0) * 0.35;
            c.state = 'speak';
          } else if (speaking && speakerId === '1nc0gn30' && hostChar) {
            // Game signature: hover smoothly off 1nc0gn30's right shoulder (world-of-zoth/src/ghostbyte.js!)
            gx = hostChar.x + 1.85 + Math.sin(this.t * 0.9) * 0.18;
            gz = hostChar.z + 0.45 + Math.cos(this.t * 0.8) * 0.14;
            gy = 2.28 + Math.sin(this.t * 2.8) * 0.22;
            c.state = 'idle';
          } else if (inHuddle) {
            gx = Math.cos(this.t * 0.9) * 2.6;
            gz = Math.sin(this.t * 0.9) * 2.6;
            gy = 3.25 + Math.sin(this.t * 2.8) * 0.25;
            c.state = 'work';
          } else {
            // Alternate between floating beside 1nc0gn30's shoulder and soaring freely around World of Zoth!
            this.gbModeTimer -= dt;
            if (this.gbModeTimer <= 0) {
              if (this.gbMode === 'companion') {
                this.gbMode = 'roam';
                this.gbModeTimer = 26;
                this.gbWpIdx = (this.gbWpIdx + 1) % GHOSTBYTE_FLIGHT_WAYPOINTS.length;
              } else {
                this.gbMode = 'companion';
                this.gbModeTimer = 14;
              }
            }
            if (this.gbMode === 'companion' && hostChar) {
              gx = hostChar.x + 1.95 + Math.sin(this.t * 0.95) * 0.45;
              gz = hostChar.z + 0.55 + Math.cos(this.t * 0.85) * 0.35;
              gy = 2.22 + Math.sin(this.t * 2.8) * 0.26;
            } else {
              const wp = GHOSTBYTE_FLIGHT_WAYPOINTS[this.gbWpIdx % GHOSTBYTE_FLIGHT_WAYPOINTS.length];
              gx = wp.x + Math.sin(this.t * 0.7) * 1.4;
              gz = wp.z + Math.cos(this.t * 0.65) * 1.2;
              gy = wp.y + Math.sin(this.t * 2.8) * 0.32;
              if (Math.hypot(gx - c.x, gz - c.z) < 1.35) {
                this.gbWpIdx = (this.gbWpIdx + 1) % GHOSTBYTE_FLIGHT_WAYPOINTS.length;
                c.chipText = GHOSTBYTE_FLIGHT_WAYPOINTS[this.gbWpIdx].label;
                c.chipAlpha = 0.95;
              }
            }
            c.state = 'walk';
          }
          const k = 1 - Math.exp(-2.6 * dt);
          const prevX = c.x;
          c.x += (gx - c.x) * k;
          c.z += (gz - c.z) * k;
          c.yOff += (gy - (c.yOff || 2.15)) * (1 - Math.exp(-3.4 * dt));
          c.vx = (c.x - prevX) / Math.max(0.016, dt);
          if (Math.abs(c.vx) > 0.15) c.facing = c.vx > 0 ? 1 : -1;

          // Emit luminous cyan & gold particle wake behind floating GhostByte (just like src/ghostbyte.js!)
          if (Math.random() < dt * (isSpeakingSelf ? 16 : 7.5)) {
            if (this.gbTrail.length >= 36) this.gbTrail.shift();
            this.gbTrail.push({
              x: c.x + (Math.random() - 0.5) * 0.5,
              y: c.yOff + 0.25 + (Math.random() - 0.5) * 0.3,
              z: c.z + (Math.random() - 0.5) * 0.5,
              vy: 0.42 + Math.random() * 0.35,
              col: Math.random() < 0.62 ? '#00D5FF' : (Math.random() < 0.5 ? '#32FF85' : '#F5B82E'),
              life: 0,
              dur: 0.9 + Math.random() * 0.45,
            });
          }

          c.chipTimer -= dt;
          if (c.chipTimer <= 0) {
            c.chipText = c.chips[Math.floor(Math.random() * c.chips.length)];
            c.chipAlpha = 1.0;
            c.chipTimer = 10 + Math.random() * 12;
          } else if (c.chipAlpha > 0) {
            c.chipAlpha = Math.max(0, c.chipAlpha - dt * 0.22);
          }
          continue;
        }

        if (isSpeakingSelf) {
          const spotX = (presetName === 'plaza' || presetName === 'hosts')
            ? (c.id === 'ghostbyte' ? 1.5 : -1.4)
            : tlx + (c.id === 'ghostbyte' ? 1.8 : -1.6);
          const spotZ = (presetName === 'plaza' || presetName === 'hosts') ? 3.2 : tlz + 4.4;
          const dx = spotX - c.x, dz = spotZ - c.z, dist = Math.hypot(dx, dz);
          if (dist > 0.35) {
            const spd = Math.min(4.8, dist * 2.2);
            c.vx = (dx / dist) * spd; c.vz = (dz / dist) * spd;
            c.x += c.vx * dt; c.z += c.vz * dt;
            c.facing = c.vx >= 0 ? 1 : -1;
            c.state = 'walk';
          } else {
            c.vx = 0; c.vz = 0; c.state = 'speak';
          }
          c.yOff = Math.abs(Math.sin(beatPhase * Math.PI)) * (0.06 + (host.level || 0) * 0.14);
          continue;
        }

        // Listening co-host stands attentively beside speaker
        if (speaking && ((speakerId === '1nc0gn30' && c.id === 'ghostbyte') || (speakerId === 'ghostbyte' && c.id === '1nc0gn30'))) {
          const peer = this.chars.find((p) => p.id === speakerId);
          const txL = peer ? peer.x + (c.id === 'ghostbyte' ? 3.2 : -3.2) : (c.id === 'ghostbyte' ? 2.4 : -2.4);
          const tzL = peer ? peer.z - 0.5 : 2.6;
          const dx = txL - c.x, dz = tzL - c.z, dist = Math.hypot(dx, dz);
          if (dist > 0.45) {
            const spd = Math.min(3.6, dist * 1.8);
            c.vx = (dx / dist) * spd; c.vz = (dz / dist) * spd;
            c.x += c.vx * dt; c.z += c.vz * dt;
            c.facing = c.vx >= 0 ? 1 : -1;
            c.state = 'walk';
          } else {
            c.vx = 0; c.vz = 0;
            c.facing = (peer && peer.x < c.x) ? -1 : 1;
            c.state = 'idle';
          }
          c.yOff = Math.sin(this.t * 2.5 + c.animPhase) * 0.04;
          continue;
        }

        // Mascots trot over to active speaker if no user click is pulling them
        if (c.kind === 'mascot' && speaking && c.state !== 'celebrate' && performance.now() - this.lastUserInteractAt > 8000) {
          const spk = this.chars.find((p) => p.speaking);
          if (spk) {
            c.tx = spk.x + (c.id === 'shiba' ? -2.2 : 2.2);
            c.tz = spk.z + 1.4;
            c.state = 'walk';
          }
        }

        if (c.state === 'celebrate') {
          c.stateTimer -= dt;
          c.yOff = Math.abs(Math.sin(c.animPhase * 0.9)) * 0.58;
          if (c.stateTimer <= 0) c.state = 'walk';
          continue;
        }

        // Autonomous life cycle
        c.stateTimer -= dt;
        if (c.state === 'walk') {
          const dx = c.tx - c.x, dz = c.tz - c.z, dist = Math.hypot(dx, dz);
          if (dist > 0.30) {
            const baseSpd = inHuddle ? 3.8 : (c.kind === 'mascot' ? 3.1 : (c.id === '1nc0gn30' ? 2.2 : 1.85));
            c.vx = (dx / dist) * baseSpd; c.vz = (dz / dist) * baseSpd;
            c.x += c.vx * dt; c.z += c.vz * dt;
            if (Math.abs(c.vx) > 0.08) c.facing = c.vx > 0 ? 1 : -1;
            c.yOff = Math.abs(Math.sin(c.animPhase)) * (c.kind === 'mascot' ? 0.26 : 0.14);
          } else {
            c.vx = 0; c.vz = 0;
            if (inHuddle) {
              c.facing = c.x > 0 ? -1 : 1;
              c.state = 'work';
            } else {
              c.state = (c.kind === 'mascot') ? 'idle' : (Math.random() < 0.62 ? 'work' : 'idle');
              c.stateTimer = c.kind === 'mascot' ? (1.8 + Math.random() * 2.2) : (4.5 + Math.random() * 5.0);
            }
          }
        } else {
          c.vx = 0; c.vz = 0;
          const salBounce = c.saluteTimer > 0 ? Math.abs(Math.sin(this.t * 11)) * 0.45 : 0;
          c.yOff = Math.abs(Math.sin(beatPhase * Math.PI + c.id.length)) * 0.055 + salBounce;
          if (c.stateTimer <= 0 && !inHuddle) {
            let zone = c.home;
            if (cueChars.includes(c.id) && cue?.camera && WAYPOINTS[cue.camera]) zone = cue.camera;
            else if (c.kind === 'mascot') {
              // Playfully chase each other or visit plaza/velocity
              const other = this.chars.find((o) => o.kind === 'mascot' && o.id !== c.id);
              if (other && Math.random() < 0.45) {
                c.tx = other.x + (Math.random() - 0.5) * 3.0;
                c.tz = other.z + (Math.random() - 0.5) * 3.0;
                c.state = 'walk'; c.stateTimer = 6.0;
                continue;
              }
              zone = Math.random() < 0.7 ? 'plaza' : 'velocity';
            } else if (Math.random() < 0.25) zone = 'plaza';
            const pts = WAYPOINTS[zone] || WAYPOINTS.plaza;
            const pick = pts[Math.floor(Math.random() * pts.length)];
            c.tx = pick[0] + (Math.random() - 0.5) * 1.4;
            c.tz = pick[1] + (Math.random() - 0.5) * 1.4;
            c.state = 'walk';
            c.stateTimer = 8.0;
          }
        }

        // Ambient micro-status chips
        c.chipTimer -= dt;
        if (c.chipTimer <= 0) {
          c.chipText = c.chips[Math.floor(Math.random() * c.chips.length)];
          c.chipAlpha = 1.0;
          c.chipTimer = 9 + Math.random() * 14;
        } else if (c.chipAlpha > 0) {
          c.chipAlpha = Math.max(0, c.chipAlpha - dt * 0.22);
        }
      }
    }

    _drawSkyPanorama(ctx, skyKey, alpha, yaw) {
      const im = IMG_CACHE[`sky:${skyKey}`];
      if (!im || !im.complete || im.naturalWidth <= 0 || alpha <= 0.01) return;
      const panW = W;
      const panH = 420;
      const u = (((yaw / (Math.PI * 2)) + 0.5) % 1 + 1) % 1;
      const shiftX = Math.floor(u * panW);
      ctx.save();
      ctx.globalAlpha = alpha;
      // Seamless wrapped 360-degree horizontal blit
      ctx.drawImage(im, -shiftX, 24, panW, panH);
      ctx.drawImage(im, panW - shiftX, 24, panW, panH);
      ctx.restore();
    }

    _drawSkyAndAtmosphere(ctx, b) {
      const atm = ATMOSPHERES[this.currentSky] || ATMOSPHERES.obsidian_aurora;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0.0, atm.top);
      skyGrad.addColorStop(0.36, atm.mid);
      skyGrad.addColorStop(0.60, atm.hor);
      skyGrad.addColorStop(1.0, '#040707');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Colab Tesla T4 CUDA 360-degree seamless horizon skybox with smooth mood crossfade!
      if (this.skyBlend < 1 && this.prevSky !== this.currentSky) {
        this._drawSkyPanorama(ctx, this.prevSky, (1 - this.skyBlend) * 0.92, b.yaw);
        this._drawSkyPanorama(ctx, this.currentSky, this.skyBlend * 0.92, b.yaw);
      } else {
        this._drawSkyPanorama(ctx, this.currentSky, 0.92, b.yaw);
      }

      // Volumetric horizon aura behind the sanctuary
      const horP = this._proj(0, 1.5, -24, b);
      const hx = horP ? Math.max(180, Math.min(W - 180, horP.sx)) : W * 0.45;
      const hy = horP ? Math.max(120, Math.min(H * 0.56, horP.sy)) : H * 0.40;
      const glow = ctx.createRadialGradient(hx, hy, 18, hx, hy, 480);
      glow.addColorStop(0.0, atm.glowA);
      glow.addColorStop(0.38, atm.glowB);
      glow.addColorStop(1.0, 'rgba(4, 7, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Parallax twinkling starfield
      const yawOff = b.yaw * 220;
      for (const s of STARS) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.t * 1.4 + s.ph));
        const sx = ((s.x - yawOff) % W + W) % W;
        ctx.fillStyle = s.gold ? `rgba(252,211,77,${(tw * 0.72).toFixed(2)})` : `rgba(210,240,245,${(tw * 0.55).toFixed(2)})`;
        ctx.fillRect(sx, s.y, s.r, s.r);
      }

      // Periodic orbital shooting comet streaking across the Colab CUDA skybox
      if (this.comet.active) {
        const p = this.comet.life / this.comet.dur;
        const a = Math.sin(Math.min(1, p) * Math.PI) * 0.85;
        const tx = this.comet.x - this.comet.vx * 0.14;
        const ty = this.comet.y - this.comet.vy * 0.14;
        const cg = ctx.createLinearGradient(this.comet.x, this.comet.y, tx, ty);
        cg.addColorStop(0, `rgba(254, 249, 195, ${a.toFixed(2)})`);
        cg.addColorStop(0.4, `rgba(34, 211, 238, ${(a * 0.55).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.strokeStyle = cg;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(this.comet.x, this.comet.y); ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      // Meteor Shower Event — burst of glowing telemetry comets across skybox
      for (const m of this.meteors) {
        if (m.delay > 0) continue;
        const p = m.life / m.dur;
        const a = Math.sin(Math.min(1, p) * Math.PI) * 0.92;
        const tx = m.x - m.vx * 0.18;
        const ty = m.y - m.vy * 0.18;
        const mg = ctx.createLinearGradient(m.x, m.y, tx, ty);
        mg.addColorStop(0, '#FFFFFF');
        mg.addColorStop(0.32, m.col);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = mg;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(m.x, m.y, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // GhostByte Aurora Overdrive Sky Ribbon Curtain
      if (this.activeEvent && this.activeEvent.type === 'ghostbyte_aurora') {
        const prog = this.activeEvent.t / this.activeEvent.dur;
        const env = Math.sin(Math.min(1, prog) * Math.PI);
        ctx.save();
        for (let band = 0; band < 3; band++) {
          ctx.beginPath();
          const baseY = 78 + band * 34;
          for (let x = 0; x <= W; x += 28) {
            const y = baseY + Math.sin(x * 0.008 + this.t * (1.8 + band * 0.45) + band) * 26;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = band === 0 ? '#00D5FF' : (band === 1 ? '#32FF85' : '#F5B82E');
          ctx.globalAlpha = env * (0.34 - band * 0.06);
          ctx.lineWidth = 10 - band * 2;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawCudaTerrainRidges(ctx, b) {
      const rings = this.terrain?.rings;
      if (!Array.isArray(rings) || !rings.length) return;
      const atm = ATMOSPHERES[this.currentSky] || ATMOSPHERES.obsidian_aurora;
      // Draw from outermost to innermost canyon ridge
      for (let ri = rings.length - 1; ri >= 0; ri--) {
        const pts = rings[ri].points;
        if (!pts || pts.length < 4) continue;
        const fillCol = ri === 2 ? 'rgba(5, 10, 11, 0.72)' : (ri === 1 ? 'rgba(7, 13, 14, 0.80)' : 'rgba(9, 16, 17, 0.86)');
        const strokeAlpha = ri === 2 ? 0.20 : (ri === 1 ? 0.30 : 0.42);
        const n = pts.length;
        for (let i = 0; i < n; i++) {
          const a = pts[i];
          const c = pts[(i + 1) % n];
          const topA = this._proj(a[0], a[1], a[2], b);
          const topC = this._proj(c[0], c[1], c[2], b);
          const botA = this._proj(a[0], 0, a[2], b);
          const botC = this._proj(c[0], 0, c[2], b);
          if (!topA || !topC || !botA || !botC) continue;
          if (Math.max(topA.sx, topC.sx) < -40 || Math.min(topA.sx, topC.sx) > W + 40) continue;
          if (Math.abs(topA.sx - topC.sx) > W * 0.65) continue;

          ctx.fillStyle = fillCol;
          ctx.beginPath();
          ctx.moveTo(botA.sx, botA.sy);
          ctx.lineTo(topA.sx, topA.sy);
          ctx.lineTo(topC.sx, topC.sy);
          ctx.lineTo(botC.sx, botC.sy);
          ctx.closePath();
          ctx.fill();

          // Glowing Colab CUDA mineral contour ridgeline
          const vein = (a[3] + c[3]) * 0.5;
          ctx.strokeStyle = vein > 0.55 ? atm.vein : '#F5B82E';
          ctx.globalAlpha = strokeAlpha * (0.55 + vein * 0.65);
          ctx.lineWidth = ri === 0 ? 1.2 : 0.85;
          ctx.beginPath();
          ctx.moveTo(topA.sx, topA.sy);
          ctx.lineTo(topC.sx, topC.sy);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    _drawLatticeFloor(ctx, b) {
      const bpm = Number(this.audio?.track?.bpm || 84);
      const pulse = 0.5 + 0.5 * Math.sin((this.t * bpm / 60) * Math.PI * 2);

      // Perspective Obsidian-Gold Circuit Grid Lines
      ctx.lineWidth = 1;
      for (let gx = -26; gx <= 26; gx += 4) {
        const p1 = this._proj(gx, 0, -26, b);
        const p2 = this._proj(gx, 0, 14, b);
        if (!p1 || !p2) continue;
        const isAxis = gx === 0 || gx === -12 || gx === 12;
        ctx.strokeStyle = isAxis
          ? `rgba(245, 184, 46, ${(0.22 + pulse * 0.10).toFixed(2)})`
          : 'rgba(52, 211, 153, 0.11)';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      for (let gz = -26; gz <= 14; gz += 4) {
        const p1 = this._proj(-26, 0, gz, b);
        const p2 = this._proj(26, 0, gz, b);
        if (!p1 || !p2) continue;
        const isAxis = gz === 0 || gz === -12;
        ctx.strokeStyle = isAxis
          ? `rgba(245, 184, 46, ${(0.22 + pulse * 0.10).toFixed(2)})`
          : 'rgba(52, 211, 153, 0.10)';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      // Colab PyTorch CUDA Raymarched Sanctuary Floor Seal centered at (0, 0.03, 0)
      const sealImg = IMG_CACHE['sanctuary-seal'];
      const sc = this._proj(0, 0.03, 0, b);
      if (sc && sealImg && sealImg.complete && sealImg.naturalWidth > 0) {
        const rx = Math.max(40, Math.min(340, sc.scale * 6.2));
        const ry = rx * 0.34;
        const boost = this.audio?.host?.speaking || this.activeEvent ? 0.82 : 0.56;
        ctx.save();
        ctx.translate(sc.sx, sc.sy);
        ctx.scale(1, ry / rx);
        ctx.rotate(this.t * 0.14);
        ctx.globalAlpha = boost;
        ctx.drawImage(sealImg, -rx, -rx, rx * 2, rx * 2);
        ctx.restore();
      }

      // Expanding BPM Gold Pulse Ring on Central Plaza Floor
      const ringR = 2.0 + ((this.t * (bpm / 60) * 1.9) % 16.0);
      const ringAlpha = Math.max(0, 1 - ringR / 18.0) * 0.34;
      if (ringAlpha > 0.02) this._drawFloorRing(ctx, b, 0, 0, ringR, `rgba(245, 184, 46, ${ringAlpha.toFixed(2)})`, 1.6);

      // Interactive & Event 3D Ground Ripples (click pings, shockwaves, radar sweeps)
      for (const rp of this.ripples) {
        const prog = rp.t / rp.dur;
        const rad = 0.8 + prog * rp.maxR;
        const a = Math.max(0, 1 - prog);
        ctx.globalAlpha = a * 0.88;
        this._drawFloorRing(ctx, b, rp.x, rp.z, rad, rp.col, 2.2 + (1 - prog) * 1.6);
        if (prog < 0.7) {
          ctx.globalAlpha = a * 0.35;
          this._drawFloorRing(ctx, b, rp.x, rp.z, rad * 0.72, rp.col, 1.2);
        }
      }
      ctx.globalAlpha = 1;

      // Glowing District Bridges
      const bridges = [
        [DISTRICTS.plaza, DISTRICTS.citadel, '#34D399'],
        [DISTRICTS.plaza, DISTRICTS.forge, '#F5B82E'],
        [DISTRICTS.plaza, DISTRICTS.velocity, '#38BDF8'],
        [DISTRICTS.plaza, DISTRICTS.sponsor, '#A78BFA'],
        [DISTRICTS.citadel, DISTRICTS.forge, '#22D3EE'],
        [DISTRICTS.citadel, DISTRICTS.velocity, '#34D399'],
      ];
      for (let i = 0; i < bridges.length; i++) {
        const [a, c, col] = bridges[i];
        const p1 = this._proj(a.x, 0.05, a.z, b);
        const p2 = this._proj(c.x, 0.05, c.z, b);
        if (!p1 || !p2) continue;
        ctx.strokeStyle = col + '44';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      // Animated Light-Packets Traveling Along District Bridges
      for (const pk of this.packets) {
        const br = bridges[pk.from % bridges.length];
        const x = br[0].x + (br[1].x - br[0].x) * pk.t;
        const z = br[0].z + (br[1].z - br[0].z) * pk.t;
        const y = 0.25 + Math.sin(pk.t * Math.PI) * 1.1;
        const p = this._proj(x, y, z, b);
        if (!p) continue;
        const rad = Math.max(1.5, Math.min(5.0, p.scale * 0.14));
        ctx.fillStyle = pk.col;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawFloorRing(ctx, b, cx, cz, rad, strokeStyle, lineWidth) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const pt = this._proj(cx + Math.cos(a) * rad, 0.05, cz + Math.sin(a) * rad, b);
        if (!pt) continue;
        if (!started) { ctx.moveTo(pt.sx, pt.sy); started = true; }
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
    }

    _drawBrailleSkyRing(ctx, b) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const pt of SKY_RING_PTS) {
        const a = pt.a + this.t * (pt.tilt > 0 ? 0.16 : -0.22);
        const x = Math.cos(a) * pt.r;
        const z = Math.sin(a) * pt.r - 3.5;
        const y = pt.y + Math.sin(a) * pt.r * pt.tilt;
        const p = this._proj(x, y, z, b);
        if (!p || p.sy < -20 || p.sy > H * 0.58) continue;
        const fs = Math.max(9, Math.min(20, Math.round(p.scale * 0.42)));
        const alpha = Math.max(0.18, Math.min(0.85, 22 / p.cz));
        ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
        ctx.fillStyle = pt.col;
        ctx.globalAlpha = alpha;
        ctx.fillText(pt.glyph, p.sx, p.sy);
      }
      ctx.globalAlpha = 1;
    }

    _drawPrismTower(ctx, b, wx, wz, radius, height, accentCol, label, sublabel, isOk) {
      const basePts = [];
      const topPts = [];
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const bp = this._proj(wx + Math.cos(ang) * radius, 0, wz + Math.sin(ang) * radius, b);
        const tp = this._proj(wx + Math.cos(ang) * (radius * 0.68), height, wz + Math.sin(ang) * (radius * 0.68), b);
        if (!bp || !tp) return;
        basePts.push(bp); topPts.push(tp);
      }
      const peak = this._proj(wx, height + radius * 1.4, wz, b);
      if (!peak) return;

      const centerBase = this._proj(wx, 0.04, wz, b);
      if (centerBase) {
        const rx = Math.max(8, centerBase.scale * radius * 1.7);
        ctx.fillStyle = accentCol + '22';
        ctx.beginPath();
        ctx.ellipse(centerBase.sx, centerBase.sy, rx, rx * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const sweepFlash = this.activeEvent && this.activeEvent.type === 'sentinel_sweep' && wx < -5;
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const p0 = basePts[i], p1 = basePts[j], p2 = topPts[j], p3 = topPts[i];
        const cross = (p1.sx - p0.sx) * (p3.sy - p0.sy) - (p1.sy - p0.sy) * (p3.sx - p0.sx);
        if (cross > 0) continue;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(9, 15, 16, 0.92)' : 'rgba(14, 24, 25, 0.92)';
        ctx.strokeStyle = sweepFlash ? '#34D399cc' : (accentCol + '66');
        ctx.lineWidth = sweepFlash ? 1.6 : 1.1;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = isOk ? accentCol + (sweepFlash ? '77' : '44') : 'rgba(239,68,68,0.45)';
        ctx.beginPath();
        ctx.moveTo(p3.sx, p3.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(peak.sx, peak.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = accentCol + 'aa';
        ctx.stroke();
      }

      const skyTip = this._proj(wx, height + radius * 1.4 + 4.5, wz, b);
      if (skyTip) {
        const g = ctx.createLinearGradient(peak.sx, peak.sy, skyTip.sx, skyTip.sy);
        g.addColorStop(0, accentCol + '66');
        g.addColorStop(1, accentCol + '00');
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(1.5, peak.scale * 0.14);
        ctx.beginPath();
        ctx.moveTo(peak.sx, peak.sy); ctx.lineTo(skyTip.sx, skyTip.sy);
        ctx.stroke();
      }

      if (label && peak.cz < 34) {
        const fs = Math.max(8, Math.min(11, Math.round(peak.scale * 0.24)));
        ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(5, 9, 9, 0.84)';
        const tw = ctx.measureText(label).width + 10;
        ctx.fillRect(peak.sx - tw / 2, peak.sy - fs - 10, tw, fs + 6);
        ctx.strokeStyle = accentCol + '77';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(peak.sx - tw / 2, peak.sy - fs - 10, tw, fs + 6);
        ctx.fillStyle = '#ECFDF5';
        ctx.fillText(label, peak.sx, peak.sy - 7);
        if (sublabel && peak.cz < 26) {
          ctx.fillStyle = accentCol;
          ctx.font = `700 ${Math.max(7, fs - 2)}px "JetBrains Mono", monospace`;
          ctx.fillText(sublabel, peak.sx, peak.sy - fs - 14);
        }
      }
    }

    _drawCentralHearth(ctx, b) {
      const center = this._proj(0, 0.08, 0, b);
      if (!center) return;
      const rx = Math.max(22, center.scale * 2.5);
      this.hitTargets.push({ kind: 'district', id: 'plaza', sx: center.sx, sy: center.sy - rx * 0.3, r: Math.max(36, rx * 0.9), label: 'PANTHEON PLAZA HEARTH', sub: 'Click to trigger Lattice Pulse' });

      // 12-Pillar 3D Audio-Reactive Spectrum Ring around the Hearth
      const lvl = Number(this.audio?.host?.level || 0);
      const spk = Boolean(this.audio?.host?.speaking);
      const bpm = Number(this.audio?.track?.bpm || 84);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + this.t * 0.22;
        const px = Math.cos(ang) * 3.15;
        const pz = Math.sin(ang) * 3.15;
        const wave = 0.35 + 0.65 * Math.abs(Math.sin(this.t * (bpm / 30) + i * 0.6));
        const colH = 0.45 + wave * (spk ? (1.1 + lvl * 1.9) : 0.72);
        const pBot = this._proj(px, 0.04, pz, b);
        const pTop = this._proj(px, colH, pz, b);
        if (!pBot || !pTop) continue;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(245, 184, 46, 0.68)' : 'rgba(34, 211, 238, 0.62)';
        ctx.lineWidth = Math.max(2, Math.min(4.5, pBot.scale * 0.085));
        ctx.beginPath();
        ctx.moveTo(pBot.sx, pBot.sy); ctx.lineTo(pTop.sx, pTop.sy);
        ctx.stroke();
      }

      // Obsidian hexagonal plinth ring
      ctx.fillStyle = 'rgba(8, 13, 12, 0.88)';
      ctx.strokeStyle = 'rgba(245, 184, 46, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(center.sx, center.sy, rx, rx * 0.34, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Warm glowing Pantheon Campfire / Command Core
      const pulse = 0.82 + 0.18 * Math.sin(this.t * 4.8);
      const fireG = ctx.createRadialGradient(center.sx, center.sy - rx * 0.18, 2, center.sx, center.sy - rx * 0.18, rx * 0.85);
      fireG.addColorStop(0.0, `rgba(254, 240, 138, ${(0.95 * pulse).toFixed(2)})`);
      fireG.addColorStop(0.32, `rgba(245, 184, 46, ${(0.62 * pulse).toFixed(2)})`);
      fireG.addColorStop(0.70, 'rgba(34, 211, 238, 0.18)');
      fireG.addColorStop(1.0, 'rgba(245, 184, 46, 0)');
      ctx.fillStyle = fireG;
      ctx.beginPath();
      ctx.arc(center.sx, center.sy - rx * 0.18, rx * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Levitating Rotating 3D Holographic Octahedron Core above the Hearth
      const coreSpd = (this.activeEvent?.type === 'crew_huddle' || spk) ? 1.8 : 0.65;
      const coreY = 3.6 + Math.sin(this.t * 2.2) * 0.28;
      const rotA = this.t * coreSpd;
      const cosR = Math.cos(rotA), sinR = Math.sin(rotA);
      const coreCol = (spk && this.audio?.host?.speaker === 'ghostbyte') ? '#22D3EE' : '#FCD34D';
      const pVerts = CORE_VERTS.map(([vx, vy, vz]) => {
        const rx3 = vx * cosR - vz * sinR;
        const rz3 = vx * sinR + vz * cosR;
        return this._proj(rx3, coreY + vy, rz3, b);
      });
      ctx.strokeStyle = coreCol;
      ctx.globalAlpha = spk || this.activeEvent ? 0.88 : 0.58;
      ctx.lineWidth = spk || this.activeEvent ? 1.6 : 1.1;
      ctx.beginPath();
      for (const [i, j] of CORE_EDGES) {
        if (pVerts[i] && pVerts[j]) {
          ctx.moveTo(pVerts[i].sx, pVerts[i].sy);
          ctx.lineTo(pVerts[j].sx, pVerts[j].sy);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Vertical central Sanctuary Beacon
      const top = this._proj(0, 13.5, 0, b);
      if (top) {
        const bg = ctx.createLinearGradient(center.sx, center.sy, top.sx, top.sy);
        bg.addColorStop(0, 'rgba(245, 184, 46, 0.28)');
        bg.addColorStop(0.5, 'rgba(34, 211, 238, 0.12)');
        bg.addColorStop(1, 'rgba(245, 184, 46, 0)');
        ctx.strokeStyle = bg;
        ctx.lineWidth = Math.max(2, center.scale * 0.22);
        ctx.beginPath();
        ctx.moveTo(center.sx, center.sy - 6); ctx.lineTo(top.sx, top.sy);
        ctx.stroke();
      }

      // Rising campfire sparks
      for (const sp of this.sparks) {
        const p = this._proj(sp.x, sp.y, sp.z, b);
        if (!p) continue;
        const sz = Math.max(1.2, Math.min(3.5, p.scale * 0.08));
        ctx.fillStyle = sp.col;
        ctx.globalAlpha = Math.max(0.1, 1 - sp.y / 5.4);
        ctx.fillRect(p.sx, p.sy, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    _drawGpuForgeMonolith(ctx, b) {
      // 1. Colossal 3D Holographic GPU Art Monolith Screen
      const tl = this._proj(10.0, 7.6, -15.2, b);
      const tr = this._proj(19.0, 7.6, -13.6, b);
      const br = this._proj(19.0, 2.2, -13.6, b);
      const bl = this._proj(10.0, 2.2, -15.2, b);
      if (tl && tr && br && bl) {
        const minX = Math.min(tl.sx, bl.sx);
        const maxX = Math.max(tr.sx, br.sx);
        const minY = Math.min(tl.sy, tr.sy);
        const maxY = Math.max(bl.sy, br.sy);
        const bw = maxX - minX, bh = maxY - minY;
        if (bw > 24 && bh > 16) {
          this.hitTargets.push({ kind: 'district', id: 'art', sx: (minX + maxX) / 2, sy: (minY + maxY) / 2, r: Math.max(44, bw * 0.42), label: `${this.activeArtGpu} ART MONOLITH`, sub: this.activeArtTitle || 'Click for Colab T4 Forge Drop' });
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tl.sx, tl.sy); ctx.lineTo(tr.sx, tr.sy); ctx.lineTo(br.sx, br.sy); ctx.lineTo(bl.sx, bl.sy);
          ctx.closePath();
          ctx.fillStyle = 'rgba(5, 10, 10, 0.90)';
          ctx.fill();
          ctx.clip();
          if (this.activeArtImg && this.activeArtImg.complete && this.activeArtImg.naturalWidth > 0) {
            ctx.globalAlpha = 0.90;
            ctx.drawImage(this.activeArtImg, minX, minY, bw, bh);
            ctx.globalAlpha = 1;
          } else {
            const mg = ctx.createRadialGradient((minX + maxX) / 2, (minY + maxY) / 2, 4, (minX + maxX) / 2, (minY + maxY) / 2, bw * 0.55);
            mg.addColorStop(0, 'rgba(245, 184, 46, 0.7)');
            mg.addColorStop(0.5, 'rgba(34, 211, 238, 0.4)');
            mg.addColorStop(1, 'rgba(6, 12, 12, 0.9)');
            ctx.fillStyle = mg;
            ctx.fillRect(minX, minY, bw, bh);
          }
          ctx.restore();
          const dropActive = this.activeEvent && this.activeEvent.type === 'colab_forge_drop';
          ctx.strokeStyle = dropActive ? '#22D3EE' : 'rgba(245, 184, 46, 0.85)';
          ctx.lineWidth = dropActive ? 2.8 : 2;
          ctx.beginPath();
          ctx.moveTo(tl.sx, tl.sy); ctx.lineTo(tr.sx, tr.sy); ctx.lineTo(br.sx, br.sy); ctx.lineTo(bl.sx, bl.sy);
          ctx.closePath();
          ctx.stroke();

          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = dropActive ? '#22D3EE' : '#FCD34D';
          ctx.fillText(`${this.activeArtGpu} · GPU ART MONOLITH`, (tl.sx + tr.sx) / 2, Math.min(tl.sy, tr.sy) - 7);
        }
      }

      // 2. Floating Rotating Quest 3S PBR Orb above Forge Dais
      const orbY = 2.6 + Math.sin(this.t * 2.1) * 0.25;
      const orbP = this._proj(12.6, orbY, -11.0, b);
      const daisP = this._proj(12.6, 0.1, -11.0, b);
      if (daisP) {
        const dr = Math.max(10, daisP.scale * 1.9);
        ctx.fillStyle = 'rgba(10, 16, 15, 0.90)';
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(daisP.sx, daisP.sy, dr, dr * 0.34, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      if (orbP) {
        const r = Math.max(10, Math.min(54, orbP.scale * 1.05));
        this.hitTargets.push({ kind: 'district', id: 'forge', sx: orbP.sx, sy: orbP.sy, r: Math.max(26, r + 10), label: 'COLAB T4 · QUEST 3S PBR ORB', sub: 'Click for Colab CUDA Forge Drop' });
        ctx.save();
        ctx.beginPath();
        ctx.arc(orbP.sx, orbP.sy, r, 0, Math.PI * 2);
        ctx.clip();
        if (this.activePbrImg && this.activePbrImg.complete && this.activePbrImg.naturalWidth > 0) {
          const sx = ((this.t * 24) % this.activePbrImg.naturalWidth);
          ctx.drawImage(this.activePbrImg, orbP.sx - r - (sx / this.activePbrImg.naturalWidth) * r, orbP.sy - r, r * 3, r * 2);
        } else {
          ctx.fillStyle = '#162422';
          ctx.fillRect(orbP.sx - r, orbP.sy - r, r * 2, r * 2);
        }
        const sg = ctx.createRadialGradient(orbP.sx - r * 0.32, orbP.sy - r * 0.32, r * 0.08, orbP.sx, orbP.sy, r);
        sg.addColorStop(0, 'rgba(255, 248, 214, 0.55)');
        sg.addColorStop(0.55, 'rgba(245, 184, 46, 0.08)');
        sg.addColorStop(1, 'rgba(2, 6, 6, 0.78)');
        ctx.fillStyle = sg;
        ctx.fillRect(orbP.sx - r, orbP.sy - r, r * 2, r * 2);
        ctx.restore();
        ctx.strokeStyle = 'rgba(245, 184, 46, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(orbP.sx, orbP.sy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Colab Tesla T4 Orbital Forge Drop Beam when event active!
        if (this.activeEvent && this.activeEvent.type === 'colab_forge_drop') {
          const skyTop = this._proj(12.6, 22.0, -11.0, b);
          if (skyTop && daisP) {
            const prog = this.activeEvent.t / this.activeEvent.dur;
            const alpha = Math.sin(Math.min(1, prog) * Math.PI) * 0.85;
            const bw2 = Math.max(12, r * 1.45);
            const g = ctx.createLinearGradient(daisP.sx, daisP.sy, skyTop.sx, skyTop.sy);
            g.addColorStop(0, `rgba(34, 211, 238, ${alpha.toFixed(2)})`);
            g.addColorStop(0.45, `rgba(252, 211, 77, ${(alpha * 0.65).toFixed(2)})`);
            g.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(daisP.sx - bw2 / 2, Math.max(0, skyTop.sy), bw2, Math.max(40, daisP.sy - Math.max(0, skyTop.sy)));
          }
        }
      }
    }

    _drawSponsorObelisk(ctx, b) {
      const ads = this.telemetry?.ads;
      const hl = this.audio?.cue?.highlight;
      const ad = (hl && ads?.ads && ads.ads.find((x) => x.id === hl))
        || ads?.activeBreak?.ad
        || ads?.activeBanner?.ad
        || (ads?.cornerAds && ads.cornerAds[0]);
      const tl = this._proj(12.8, 5.8, 1.8, b);
      const tr = this._proj(16.8, 5.8, 6.0, b);
      const br = this._proj(16.8, 1.5, 6.0, b);
      const bl = this._proj(12.8, 1.5, 1.8, b);
      const baseL = this._proj(13.2, 0.0, 2.2, b);
      const baseR = this._proj(16.4, 0.0, 5.6, b);
      if (!tl || !tr || !br || !bl) return;
      ctx.strokeStyle = 'rgba(245, 184, 46, 0.55)';
      ctx.lineWidth = 2.4;
      if (baseL) { ctx.beginPath(); ctx.moveTo(bl.sx, bl.sy); ctx.lineTo(baseL.sx, baseL.sy); ctx.stroke(); }
      if (baseR) { ctx.beginPath(); ctx.moveTo(br.sx, br.sy); ctx.lineTo(baseR.sx, baseR.sy); ctx.stroke(); }
      const sg = ctx.createLinearGradient(tl.sx, tl.sy, br.sx, br.sy);
      sg.addColorStop(0, 'rgba(18, 14, 34, 0.90)');
      sg.addColorStop(0.5, 'rgba(9, 15, 22, 0.88)');
      sg.addColorStop(1, 'rgba(24, 18, 12, 0.90)');
      ctx.fillStyle = sg;
      ctx.strokeStyle = 'rgba(245, 184, 46, 0.80)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(tl.sx, tl.sy); ctx.lineTo(tr.sx, tr.sy); ctx.lineTo(br.sx, br.sy); ctx.lineTo(bl.sx, bl.sy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      const cx = (tl.sx + tr.sx + bl.sx + br.sx) / 4;
      const cy = (tl.sy + tr.sy + bl.sy + br.sy) / 4;
      this.hitTargets.push({ kind: 'district', id: 'sponsor', sx: cx, sy: cy, r: 46, label: 'SPONSOR SKY-BILLBOARD', sub: String(ad?.brand || 'Zoth Studio') });
      if (tl.cz < 32) {
        ctx.textAlign = 'center';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#FCD34D';
        ctx.fillText((ad?.tag || 'AD SPACE').toUpperCase(), cx, cy - 16);
        ctx.font = '800 13px "Syne", sans-serif';
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(String(ad?.brand || 'ZOTH STUDIO').slice(0, 22), cx, cy + 2);
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#22D3EE';
        ctx.fillText(String(ad?.displayUrl || 'zoth.nullai.tech').slice(0, 30), cx, cy + 18);
      }
    }

    _drawSurveyorDrones(ctx, b) {
      for (const dr of this.drones) {
        const p = this._proj(dr.x, dr.y, dr.z, b);
        if (!p || p.sx < -40 || p.sx > W + 40) continue;
        // Glowing flight trail
        if (dr.trail.length >= 2) {
          ctx.strokeStyle = dr.col;
          ctx.lineWidth = 1.4;
          for (let i = 1; i < dr.trail.length; i++) {
            const p0 = this._proj(dr.trail[i - 1][0], dr.trail[i - 1][1], dr.trail[i - 1][2], b);
            const p1 = this._proj(dr.trail[i][0], dr.trail[i][1], dr.trail[i][2], b);
            if (!p0 || !p1) continue;
            ctx.globalAlpha = (i / dr.trail.length) * 0.45;
            ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        // Subtle downward scanner cone onto floor
        const gnd = this._proj(dr.x, 0.05, dr.z, b);
        if (gnd) {
          const coneW = Math.max(8, gnd.scale * 0.75);
          ctx.fillStyle = dr.col + '14';
          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy); ctx.lineTo(gnd.sx - coneW, gnd.sy); ctx.lineTo(gnd.sx + coneW, gnd.sy);
          ctx.closePath();
          ctx.fill();
        }
        // Faceted drone diamond chassis
        const r = Math.max(3.5, Math.min(8, p.scale * 0.22));
        ctx.fillStyle = '#091112';
        ctx.strokeStyle = dr.col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy - r * 0.7); ctx.lineTo(p.sx + r * 1.4, p.sy);
        ctx.lineTo(p.sx, p.sy + r * 0.7); ctx.lineTo(p.sx - r * 1.4, p.sy);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(p.sx - 1.5, p.sy - 1.5, 3, 3);
      }
    }

    _drawBeamsAndEffects(ctx, b) {
      // 1. Parabolic 3D Live Telemetry & Social Neural Beams
      for (const bm of this.beams) {
        const prog = bm.t / bm.dur;
        const alpha = Math.sin(Math.min(1, prog) * Math.PI);
        ctx.strokeStyle = bm.col;
        ctx.globalAlpha = alpha * 0.72;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        let started = false;
        const steps = 14;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = bm.x0 + (bm.x1 - bm.x0) * u;
          const z = bm.z0 + (bm.z1 - bm.z0) * u;
          const y = bm.y0 + (bm.y1 - bm.y0) * u + Math.sin(u * Math.PI) * bm.arcH;
          const pt = this._proj(x, y, z, b);
          if (!pt) continue;
          if (!started) { ctx.moveTo(pt.sx, pt.sy); started = true; }
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        // Moving energy pulse head along the arc
        const uHead = Math.min(1, prog * 1.35);
        const hx = bm.x0 + (bm.x1 - bm.x0) * uHead;
        const hz = bm.z0 + (bm.z1 - bm.z0) * uHead;
        const hy = bm.y0 + (bm.y1 - bm.y0) * uHead + Math.sin(uHead * Math.PI) * bm.arcH;
        const hp = this._proj(hx, hy, hz, b);
        if (hp) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(hp.sx, hp.sy, Math.max(2.5, Math.min(5.5, hp.scale * 0.12)), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // 2. Crew-to-Crew Active Social Micro-Conversation Arc & Speech Bubbles
      if (this.activeConvo) {
        const cv = this.activeConvo;
        const ca = this.chars.find((c) => c.id === cv.aId);
        const cb = this.chars.find((c) => c.id === cv.bId);
        if (ca && cb) {
          const pa = this._proj(ca.x, 2.2, ca.z, b);
          const pb = this._proj(cb.x, 2.2, cb.z, b);
          if (pa && pb) {
            ctx.save();
            ctx.strokeStyle = cv.col;
            ctx.globalAlpha = 0.55;
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy); ctx.stroke();
            ctx.restore();

            const showA = cv.t < cv.dur * 0.52;
            const speaker = showA ? ca : cb;
            const sp = showA ? pa : pb;
            const line = showA ? cv.lineA : cv.lineB;
            const hiddenByPop = this.popupOpen && sp.sx > W * 0.54;
            if (!hiddenByPop && sp.cz < 28) {
              ctx.font = '700 9.5px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              const tw = ctx.measureText(line).width + 16;
              const bx = Math.max(12, Math.min(W - tw - 12, sp.sx - tw / 2));
              const by = Math.max(58, sp.sy - 56);
              ctx.fillStyle = 'rgba(5, 10, 11, 0.92)';
              ctx.fillRect(bx, by, tw, 20);
              ctx.strokeStyle = speaker.color;
              ctx.lineWidth = 1.2;
              ctx.strokeRect(bx, by, tw, 20);
              ctx.fillStyle = '#F8FAFC';
              ctx.fillText(line, bx + tw / 2, by + 13);
            }
          }
        }
      }

      // 3. Rising 3D Holographic Event & Telemetry Floaters
      for (const fl of this.floaters) {
        const p = this._proj(fl.x, fl.y, fl.z, b);
        if (!p || p.sx < 20 || p.sx > W - 20) continue;
        const hiddenByPop = this.popupOpen && p.sx > W * 0.56;
        if (hiddenByPop) continue;
        const prog = fl.t / fl.dur;
        const alpha = prog < 0.15 ? prog / 0.15 : Math.max(0, 1 - (prog - 0.15) / 0.85);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(fl.text).width + 14;
        ctx.fillStyle = 'rgba(5, 9, 10, 0.88)';
        ctx.fillRect(p.sx - tw / 2, p.sy - 12, tw, 18);
        ctx.strokeStyle = fl.col;
        ctx.lineWidth = 1.0;
        ctx.strokeRect(p.sx - tw / 2, p.sy - 12, tw, 18);
        ctx.fillStyle = fl.col;
        ctx.fillText(fl.text, p.sx, p.sy);
        ctx.restore();
      }
    }

    // 1:1 Volumetric 3D Floating GhostByte Renderer (Dome + 6-Lobe Draped Skirt + Glowing Eyes + Dual Counter-Rotating Orbital Rings!)
    _drawVolumetricGhostByte(ctx, cx, cy, rad, speaking, level = 0, showAudioBars = true) {
      ctx.save();
      const t = this.t;
      const rot = this.gbRotY;
      const pulse = 0.85 + 0.15 * Math.sin(t * 4.2);

      // 1. Soft Ethereal Cyan -> Emerald Radial Halo Aura
      const grd = ctx.createRadialGradient(cx, cy - rad * 0.08, rad * 0.08, cx, cy, rad * 1.48);
      grd.addColorStop(0.0, speaking ? 'rgba(0, 213, 255, 0.42)' : 'rgba(0, 213, 255, 0.24)');
      grd.addColorStop(0.48, 'rgba(50, 255, 133, 0.13)');
      grd.addColorStop(0.78, 'rgba(245, 184, 46, 0.07)');
      grd.addColorStop(1.0, 'rgba(4, 7, 14, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Helper: draw half of a tilted 3D orbital ring (backHalf = true draws sin(a) < 0)
      const drawOrbitalRingHalf = (ringR, yOff, tiltX, tiltZ, spinA, col, lw, backHalf) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.globalAlpha = backHalf ? 0.36 : 0.90;
        ctx.beginPath();
        let started = false;
        const segs = 28;
        const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
        const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2 + spinA;
          const lx = Math.cos(a) * ringR;
          const lz = Math.sin(a) * ringR;
          // Apply X tilt then Z tilt
          const y1 = -lz * sinX;
          const z1 = lz * cosX;
          const x2 = lx * cosZ - y1 * sinZ;
          const y2 = lx * sinZ + y1 * cosZ;
          const isBack = z1 < 0;
          if (isBack !== backHalf) { started = false; continue; }
          const px = cx + x2 * rad;
          const py = cy + (yOff - y2) * rad;
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Orbiting glowing energy beads on the front half
        if (!backHalf) {
          ctx.globalAlpha = 0.95;
          for (let k = 0; k < 3; k++) {
            const a = spinA + (k * Math.PI * 2) / 3;
            const lx = Math.cos(a) * ringR;
            const lz = Math.sin(a) * ringR;
            const y1 = -lz * sinX;
            const z1 = lz * cosX;
            if (z1 < 0) continue;
            const x2 = lx * cosZ - y1 * sinZ;
            const y2 = lx * sinZ + y1 * cosZ;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(cx + x2 * rad, cy + (yOff - y2) * rad, Math.max(1.4, rad * 0.05), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      };

      // 2. Back halves of dual counter-rotating orbital rings (exact tilts from src/ghostbyte.js!)
      const ringScale = (this.activeEvent?.type === 'ghostbyte_aurora') ? 1.38 : 1.0;
      drawOrbitalRingHalf(0.84 * ringScale, 0.08, 0.38, 0.0, this.gbRing1A, '#00D5FF', Math.max(1.2, rad * 0.045), true);
      drawOrbitalRingHalf(1.00 * ringScale, 0.14, -0.42, 0.28, this.gbRing2A, '#F5B82E', Math.max(1.1, rad * 0.04), true);

      // 3. Translucent Obsidian-Cyan Inner Hooded Silhouette (gives unmistakable shape & readability over bright skyboxes!)
      const bodyG = ctx.createLinearGradient(cx, cy - rad * 0.72, cx, cy + rad * 0.76);
      bodyG.addColorStop(0.0, 'rgba(6, 26, 38, 0.88)');
      bodyG.addColorStop(0.58, 'rgba(8, 24, 28, 0.82)');
      bodyG.addColorStop(1.0, 'rgba(28, 22, 8, 0.42)');
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.arc(cx, cy - rad * 0.14, rad * 0.44, Math.PI, 0, false);
      // 6-lobe draped wavy skirt outline
      const skirtBot = cy + rad * 0.64;
      ctx.lineTo(cx + rad * 0.56, skirtBot);
      for (let i = 5; i >= 0; i--) {
        const frac = i / 5;
        const sx = cx - rad * 0.56 + frac * rad * 1.12;
        const lobe = Math.sin(frac * Math.PI * 6 + t * 5.2) * rad * 0.09;
        ctx.lineTo(sx, skirtBot + lobe);
      }
      ctx.closePath();
      ctx.fill();

      // 4. Volumetric 3D Projected Dome + Draped Skirt Voxels (exact 3-stop palette #00d5ff -> #32ff85 -> #f5b82e)
      const ptSz = Math.max(1.5, rad * 0.068);
      for (const vx of GHOSTBYTE_VOXELS) {
        const a = vx.a + rot;
        const x3 = Math.cos(a) * vx.r;
        const z3 = Math.sin(a) * vx.r;
        const skirtFlutter = vx.kind === 'skirt' ? Math.sin(a * 3 + t * 4.6) * 0.045 * vx.v : 0;
        const sx = cx + x3 * rad * 1.38;
        const sy = cy - (vx.y - 0.18) * rad * 1.38 + z3 * rad * 0.24 + skirtFlutter * rad;
        const front = z3 > -0.08;
        ctx.globalAlpha = front ? (0.86 * pulse) : 0.30;
        ctx.fillStyle = vx.col;
        const s = front ? ptSz : ptSz * 0.72;
        ctx.fillRect(sx - s * 0.5, sy - s * 0.5, s, s);
      }
      ctx.globalAlpha = 1;

      // 5. Luminous Hood Visor & Blinking Glowing Eyes + Core Jewel
      const eyeY = cy - rad * 0.22;
      const eyeSep = rad * 0.16;
      const blink = Math.sin(t * 1.9) > 0.965 ? 0.25 : 1.0;
      const eyeW = Math.max(2.5, rad * 0.115);
      const eyeH = Math.max(1.4, rad * 0.095 * blink);

      // Soft cyan eye glow
      ctx.fillStyle = 'rgba(0, 213, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(cx - eyeSep, eyeY, eyeW * 1.15, 0, Math.PI * 2);
      ctx.arc(cx + eyeSep, eyeY, eyeW * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white-cyan cores
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - eyeSep - eyeW * 0.5, eyeY - eyeH * 0.5, eyeW, eyeH);
      ctx.fillRect(cx + eyeSep - eyeW * 0.5, eyeY - eyeH * 0.5, eyeW, eyeH);

      // Sanctioned bright core diamond on chest
      ctx.fillStyle = speaking ? '#32FF85' : '#00D5FF';
      ctx.beginPath();
      const cr = Math.max(2, rad * 0.075);
      ctx.moveTo(cx, cy + rad * 0.04 - cr);
      ctx.lineTo(cx + cr, cy + rad * 0.04);
      ctx.lineTo(cx, cy + rad * 0.04 + cr);
      ctx.lineTo(cx - cr, cy + rad * 0.04);
      ctx.closePath();
      ctx.fill();

      // 6. Front halves of dual counter-rotating orbital rings (passes cleanly IN FRONT of GhostByte!)
      drawOrbitalRingHalf(0.84 * ringScale, 0.08, 0.38, 0.0, this.gbRing1A, '#00D5FF', Math.max(1.3, rad * 0.05), false);
      drawOrbitalRingHalf(1.00 * ringScale, 0.14, -0.42, 0.28, this.gbRing2A, '#F5B82E', Math.max(1.2, rad * 0.045), false);

      // 7. Reactive live voice waveform arc below skirt when GhostByte is speaking on mic!
      if (speaking && showAudioBars) {
        const bars = 9;
        const bw = Math.max(2, rad * 0.06);
        const gap = bw * 1.85;
        const startX = cx - ((bars - 1) * gap) * 0.5;
        for (let i = 0; i < bars; i++) {
          const bh = Math.max(3, rad * (0.08 + Math.abs(Math.sin(t * 12 + i * 0.7)) * (0.20 + level * 0.28)));
          ctx.fillStyle = i % 2 === 0 ? '#00D5FF' : '#32FF85';
          ctx.fillRect(startX + i * gap - bw * 0.5, cy + rad * 0.82 - bh * 0.5, bw, bh);
        }
      }
      ctx.restore();
    }

    _drawGhostByteWake(ctx, b) {
      if (!this.gbTrail.length) return;
      ctx.save();
      for (const pt of this.gbTrail) {
        const p = this._proj(pt.x, pt.y, pt.z, b);
        if (!p || p.sx < 0 || p.sx > W) continue;
        const prog = pt.life / pt.dur;
        const alpha = Math.max(0, 1 - prog) * 0.82;
        const sz = Math.max(1.6, Math.min(4.2, p.scale * 0.095 * (1 - prog * 0.4)));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.col;
        ctx.fillRect(p.sx - sz * 0.5, p.sy - sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    _drawSponsorSkyBlimp(ctx, b) {
      if (!this.blimp.active) return;
      const p = this._proj(this.blimp.x, this.blimp.y, this.blimp.z, b);
      if (!p || p.sx < -220 || p.sx > W + 220) return;
      const bw = Math.max(118, Math.min(240, p.scale * 4.8));
      const bh = bw * 0.34;
      const ad = this.blimp.ad || (this.telemetry?.ads?.ads && this.telemetry.ads.ads[0]) || { brand: 'ZOTH STUDIO', tag: 'OPEN ACCESS', displayUrl: 'zoth.nullai.tech' };

      ctx.save();
      // Subtle downward holographic searchlight beam
      const gnd = this._proj(this.blimp.x, 0.1, this.blimp.z, b);
      if (gnd) {
        const beamG = ctx.createLinearGradient(p.sx, p.sy + bh * 0.4, gnd.sx, gnd.sy);
        beamG.addColorStop(0, 'rgba(245, 184, 46, 0.24)');
        beamG.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(p.sx - bw * 0.18, p.sy + bh * 0.4);
        ctx.lineTo(p.sx + bw * 0.18, p.sy + bh * 0.4);
        ctx.lineTo(gnd.sx + 48, gnd.sy);
        ctx.lineTo(gnd.sx - 48, gnd.sy);
        ctx.closePath();
        ctx.fill();
      }

      // Sleek cyber-dirigible hull
      const hullG = ctx.createLinearGradient(p.sx - bw * 0.5, p.sy - bh * 0.5, p.sx + bw * 0.5, p.sy + bh * 0.5);
      hullG.addColorStop(0, 'rgba(8, 15, 18, 0.94)');
      hullG.addColorStop(0.5, 'rgba(18, 22, 34, 0.96)');
      hullG.addColorStop(1, 'rgba(26, 20, 10, 0.94)');
      ctx.fillStyle = hullG;
      ctx.strokeStyle = '#F5B82E';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, bw * 0.5, bh * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail stabilizer fins & glowing thruster
      ctx.fillStyle = '#00D5FF';
      ctx.beginPath();
      ctx.arc(p.sx - bw * 0.52, p.sy, Math.max(3, bh * 0.11), 0, Math.PI * 2);
      ctx.fill();

      // Illuminated side LED billboard strip
      ctx.textAlign = 'center';
      ctx.font = '700 8px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FCD34D';
      ctx.fillText(`✦ ${(ad.tag || 'SPONSOR').toUpperCase()}`, p.sx, p.sy - bh * 0.14);
      ctx.font = '800 12px "Syne", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(ad.brand || 'ZOTH STUDIO').slice(0, 20).toUpperCase(), p.sx, p.sy + 3);
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#22D3EE';
      ctx.fillText(String(ad.displayUrl || 'zoth.nullai.tech').slice(0, 24), p.sx, p.sy + bh * 0.28);
      ctx.restore();
    }

    _fitCanvasText(ctx, text, maxW) {
      let s = String(text || '').trim();
      if (!s || maxW <= 8) return '';
      if (ctx.measureText(s).width <= maxW) return s;
      while (s.length > 2 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
      return s + '…';
    }

    _wrapCanvasText(ctx, text, maxW, maxLines = 2) {
      const words = String(text || '').trim().split(/\s+/).filter(Boolean);
      const lines = [];
      let cur = '';
      for (const w of words) {
        const cand = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(cand).width <= maxW) {
          cur = cand;
        } else {
          if (cur) lines.push(cur);
          cur = w;
          if (lines.length >= maxLines) break;
        }
      }
      if (cur && lines.length < maxLines) lines.push(cur);
      if (lines.length === maxLines && words.length) {
        let last = lines[maxLines - 1];
        while (last.length > 4 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
        if (last.length < cur.length) lines[maxLines - 1] = last + '…';
      }
      return lines;
    }

    _roundRectPath(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }

    // SHOWSTOPPER: Zoomed-In Agent Holding Live Zoth Cursorz x Muse Phone Showcase!
    _drawPhoneShowcaseStage(ctx) {
      if (this.phoneZoom <= 0.01) return;
      const ease = 1 - Math.pow(1 - Math.min(1, this.phoneZoom), 3);
      const holder = this.chars.find((c) => c.id === this.phoneHolderId) || this.chars[0];
      const pf = this.phoneFeed || {};
      const ap = pf.activePhone || {};

      // Dynamically respect Top Bar (0..44), Corner Ad Dock (x:0..290, y:44..142), Right Spatial Dock (x:742..1280 if open), Bottom Voice Bar (624..720)
      const compactMode = this.popupOpen;
      const stageX = compactMode ? 18 : 112;
      const stageW = compactMode ? 714 : 1056;
      const stageY = 140;
      const stageH = 472;
      const cx = stageX + stageW * 0.5;
      const cy = stageY + stageH * 0.5;

      ctx.save();
      // Subtle depth-of-field cinematic dim behind the zoomed-in close-up so 3D world still glows through
      ctx.fillStyle = `rgba(3, 6, 9, ${(0.56 * ease).toFixed(2)})`;
      ctx.fillRect(0, 44, W, H - 134);

      ctx.globalAlpha = ease;
      const slideY = (1 - ease) * 34;
      ctx.translate(0, slideY);

      // Sleek glass spotlight stage frame
      const cardX = stageX;
      const cardY = stageY;
      const cardW = stageW;
      const cardH = stageH;
      this._roundRectPath(ctx, cardX, cardY, cardW, cardH, 16);
      const bgG = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      bgG.addColorStop(0, 'rgba(6, 11, 15, 0.90)');
      bgG.addColorStop(0.55, 'rgba(8, 12, 20, 0.88)');
      bgG.addColorStop(1, 'rgba(11, 10, 18, 0.92)');
      ctx.fillStyle = bgG;
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Subtle animated accent top highlight beam
      const beamX = cardX + 24 + ((this.t * 140) % Math.max(60, cardW - 140));
      const topBeam = ctx.createLinearGradient(beamX, cardY, beamX + 110, cardY);
      topBeam.addColorStop(0, 'rgba(0, 213, 255, 0)');
      topBeam.addColorStop(0.5, 'rgba(0, 213, 255, 0.95)');
      topBeam.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.strokeStyle = topBeam;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(beamX, cardY + 1); ctx.lineTo(beamX + 110, cardY + 1); ctx.stroke();

      // Top Header Strip inside stage
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#A78BFA';
      ctx.fillText(
        (this.phoneFeed && this.phoneFeed.phoneLive)
          ? '● LIVE PHONE CAM · ZOTH CURSORZ × MUSE ORCHESTRATION'
          : '● PRODUCT SPOTLIGHT · UNIFIED ZOTH · NULLAI · RAWR · 100 SITES',
        cardX + 18,
        cardY + 22
      );
      ctx.textAlign = 'right';
      ctx.fillStyle = (pf.phoneLive) ? '#34D399' : '#22D3EE';
      const statusTxt = pf.phoneLive
        ? `SYNCED ${pf.staleSec || 0}S AGO · ${pf.activePhonesCount || 1} ACTIVE / ${pf.phonesCount || 4} FLEET`
        : `PROMO ${this.phonePromoIdx + 1}/${PHONE_PRODUCT_PROMOS.length} · ROTATES EACH APPEARANCE`;
      ctx.fillText(statusTxt, cardX + cardW - 18, cardY + 22);

      // Layout columns: [Left: Zoomed-In Agent + Floating GhostByte] [Center: Handheld Live Smartphone] [Right: Live Muse + Driver Telemetry]
      const isHeroHolder = holder.kind === 'hero';
      const agentX = compactMode ? (isHeroHolder ? cardX + 148 : cardX + 126) : (isHeroHolder ? cardX + 218 : cardX + 174);
      const agentBaseY = cardY + cardH - 22;
      const phoneW = compactMode ? 196 : 212;
      const phoneH = compactMode ? 408 : 422;
      const phoneX = compactMode ? (cardX + 266) : (cardX + 350);
      const phoneY = cardY + 38;

      // 1. Radiant Faction Spotlight Behind Zoomed-In Agent
      const auraG = ctx.createRadialGradient(agentX, agentBaseY - 175, 16, agentX, agentBaseY - 175, 195);
      auraG.addColorStop(0, holder.color + '44');
      auraG.addColorStop(0.55, 'rgba(0, 213, 255, 0.14)');
      auraG.addColorStop(1, 'rgba(6, 11, 15, 0)');
      ctx.fillStyle = auraG;
      ctx.beginPath(); ctx.arc(agentX, agentBaseY - 175, 195, 0, Math.PI * 2); ctx.fill();

      // Glowing pedestal ring under pixel agents (hero waist-up portrait rises cleanly from bottom border)
      if (!isHeroHolder) {
        ctx.strokeStyle = holder.color + '88';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(agentX, agentBaseY - 8, 92, 20, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // 2. Draw Zoomed-In Agent (Ultra-HD Character-Sheet Portrait for 1nc0gn30!)
      const bob = Math.sin(this.t * 2.6) * (isHeroHolder ? 3.5 : 5);
      ctx.save();
      if (isHeroHolder) {
        // Clip cleanly to rounded spotlight stage so waist-up portrait meets card bottom seamlessly
        this._roundRectPath(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, 15);
        ctx.clip();
        const im = IMG_CACHE['1nc0gn30-phone-hold'] || IMG_CACHE['1nc0gn30-three-quarter'] || IMG_CACHE['1nc0gn30-front'];
        if (im && im.complete && im.naturalWidth > 0) {
          const dh = compactMode ? 392 : 418;
          const dw = dh * (im.naturalWidth / im.naturalHeight);
          ctx.translate(agentX, cardY + cardH + 6 + bob);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(im, -dw * 0.5, -dh, dw, dh);
        }
      } else {
        ctx.translate(agentX, agentBaseY + bob);
        if (holder.kind === 'sheet') {
          const im = IMG_CACHE[holder.sheet];
          if (im && im.complete && im.naturalWidth > 0) {
            const col = Math.floor(this.t * 4.5) % 8;
            const cw = im.naturalWidth / 8;
            const ch = im.naturalHeight / 6;
            const s = 344;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(im, col * cw, 0, cw, ch, -s * 0.5, -s * 0.94, s, s);
            ctx.imageSmoothingEnabled = true;
          }
        }
      }
      ctx.restore();

      // 3. Draw Floating Volumetric GhostByte Peeking Right Over the Agent's Shoulder!
      const gbX = agentX - (isHeroHolder ? (compactMode ? 94 : 118) : 78) + Math.sin(this.t * 1.4) * 6;
      const gbY = cardY + 118 + Math.sin(this.t * 2.8) * 9;
      // Holographic cyan scan cone from GhostByte onto the live smartphone screen
      const coneG = ctx.createLinearGradient(gbX + 20, gbY, phoneX + phoneW * 0.5, phoneY + phoneH * 0.45);
      coneG.addColorStop(0, 'rgba(0, 213, 255, 0.24)');
      coneG.addColorStop(1, 'rgba(167, 139, 250, 0.03)');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(gbX + 18, gbY - 10);
      ctx.lineTo(phoneX + 12, phoneY + 38);
      ctx.lineTo(phoneX + 12, phoneY + phoneH - 42);
      ctx.lineTo(gbX + 18, gbY + 14);
      ctx.closePath();
      ctx.fill();
      this._drawVolumetricGhostByte(ctx, gbX, gbY, 36, Boolean(this.audio?.host?.speaking && this.audio?.host?.speaker === 'ghostbyte'), Number(this.audio?.host?.level || 0), false);

      // Agent name plaque at bottom-left
      const badgeTxt = `${holder.name} · ${holder.role} · ${(this.phoneFeed && this.phoneFeed.phoneLive) ? 'LIVE PHONE' : 'PROMO SPOTLIGHT'}`;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      const btw = Math.min(264, ctx.measureText(badgeTxt).width + 18);
      const badgeX = isHeroHolder ? Math.max(cardX + 16, agentX - btw * 0.54) : (agentX - btw * 0.5);
      ctx.fillStyle = 'rgba(5, 9, 12, 0.94)';
      ctx.fillRect(badgeX, agentBaseY - 26, btw, 20);
      ctx.strokeStyle = holder.color;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(badgeX, agentBaseY - 26, btw, 20);
      ctx.fillStyle = '#FEF9C3';
      ctx.textAlign = 'center';
      ctx.fillText(badgeTxt, badgeX + btw * 0.5, agentBaseY - 12);

      // 4. For pixel agents, draw cybernetic forearm toward phone; for 1nc0gn30, his real fingerless-gloved hand projects a subtle gold-cyan tether glow to the live phone!
      if (isHeroHolder) {
        const handX = agentX + (compactMode ? 96 : 108);
        const handY = cardY + cardH - (compactMode ? 162 : 172) + bob;
        const tetherG = ctx.createRadialGradient(handX, handY, 2, phoneX + 20, phoneY + phoneH * 0.58, 72);
        tetherG.addColorStop(0, 'rgba(245, 184, 46, 0.34)');
        tetherG.addColorStop(0.5, 'rgba(0, 213, 255, 0.16)');
        tetherG.addColorStop(1, 'rgba(0, 213, 255, 0)');
        ctx.fillStyle = tetherG;
        ctx.beginPath();
        ctx.arc(handX + 22, handY, 64, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.strokeStyle = holder.color;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(agentX + 54, agentBaseY - 132 + bob * 0.5);
        ctx.quadraticCurveTo(agentX + 108, agentBaseY - 118, phoneX + 6, phoneY + phoneH * 0.62);
        ctx.stroke();
        ctx.strokeStyle = '#091014';
        ctx.lineWidth = 9;
        ctx.stroke();
        ctx.restore();
      }

      // 5. Gleaming Obsidian-Gold Titanium Smartphone Held Up to Camera!
      ctx.save();
      // Drop shadow behind phone
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      this._roundRectPath(ctx, phoneX + 8, phoneY + 12, phoneW, phoneH, 26);
      ctx.fill();

      // Metallic titanium outer bezel
      const bezG = ctx.createLinearGradient(phoneX, phoneY, phoneX + phoneW, phoneY + phoneH);
      bezG.addColorStop(0, '#2A3441');
      bezG.addColorStop(0.5, '#0F151D');
      bezG.addColorStop(1, '#3B2F18');
      this._roundRectPath(ctx, phoneX, phoneY, phoneW, phoneH, 24);
      ctx.fillStyle = bezG;
      ctx.fill();
      ctx.strokeStyle = '#A78BFA';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner phone display clip
      const scrX = phoneX + 8;
      const scrY = phoneY + 10;
      const scrW = phoneW - 16;
      const scrH = phoneH - 20;
      ctx.save();
      this._roundRectPath(ctx, scrX, scrY, scrW, scrH, 17);
      ctx.fillStyle = '#060A0E';
      ctx.fill();
      ctx.clip();

      const phoneActiveNow = (this.phoneZoom > 0.08);
      if (phoneActiveNow && !this.phonePromoWasActive) {
        this.phonePromoIdx = (this.phonePromoIdx + 1) % PHONE_PRODUCT_PROMOS.length;
      }
      this.phonePromoWasActive = phoneActiveNow;
      const promo = PHONE_PRODUCT_PROMOS[this.phonePromoIdx % PHONE_PRODUCT_PROMOS.length];
      const usePromoMode = !pf.phoneLive;

      if (usePromoMode) {
        const bgG = ctx.createLinearGradient(scrX, scrY, scrX + scrW, scrY + scrH);
        bgG.addColorStop(0, '#050810');
        bgG.addColorStop(0.5, '#0B1320');
        bgG.addColorStop(1, '#04060A');
        ctx.fillStyle = bgG;
        ctx.fillRect(scrX, scrY, scrW, scrH);

        const ax = scrX + scrW * (0.5 + Math.sin(this.t * 1.1) * 0.22);
        const ay = scrY + scrH * 0.28;
        const radG = ctx.createRadialGradient(ax, ay, 8, ax, ay, scrW * 0.85);
        radG.addColorStop(0, promo.c1 + '55');
        radG.addColorStop(0.55, promo.c2 + '22');
        radG.addColorStop(1, 'rgba(5,8,14,0)');
        ctx.fillStyle = radG;
        ctx.fillRect(scrX, scrY, scrW, scrH);

        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 0.7;
        for (let gy = scrY + 34; gy < scrY + scrH; gy += 28) {
          ctx.beginPath(); ctx.moveTo(scrX, gy); ctx.lineTo(scrX + scrW, gy); ctx.stroke();
        }

        ctx.fillStyle = promo.c1 + '28';
        ctx.strokeStyle = promo.c1;
        ctx.lineWidth = 1;
        this._roundRectPath(ctx, scrX + 16, scrY + 36, scrW - 32, 22, 11);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = promo.c1;
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(promo.tag, scrX + scrW * 0.5, scrY + 50);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '800 19px "Syne", sans-serif';
        ctx.fillText(promo.name, scrX + scrW * 0.5, scrY + 114);
        ctx.fillStyle = promo.c2;
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText(promo.sub, scrX + scrW * 0.5, scrY + 136);

        const barW = (scrW - 44) * (0.65 + 0.35 * Math.sin(this.t * 2.2));
        const barG = ctx.createLinearGradient(scrX + 22, 0, scrX + scrW - 22, 0);
        barG.addColorStop(0, promo.c1);
        barG.addColorStop(1, promo.c2);
        ctx.fillStyle = barG;
        ctx.fillRect(scrX + (scrW - barW) * 0.5, scrY + 152, barW, 3);

        ctx.textAlign = 'left';
        promo.bullets.forEach((line, idx) => {
          const ry = scrY + 188 + idx * 44;
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.strokeStyle = promo.c1 + '55';
          ctx.lineWidth = 0.8;
          this._roundRectPath(ctx, scrX + 12, ry - 16, scrW - 24, 34, 8);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = promo.c1;
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText('▸', scrX + 20, ry + 5);
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '600 9.5px "Space Grotesk", sans-serif';
          ctx.fillText(line, scrX + 32, ry + 5);
        });

        const sweepX = scrX - 80 + ((this.t * 68) % (scrW + 180));
        const swG = ctx.createLinearGradient(sweepX, scrY, sweepX + 44, scrY + 90);
        swG.addColorStop(0, 'rgba(255,255,255,0)');
        swG.addColorStop(0.5, 'rgba(255,255,255,0.14)');
        swG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = swG;
        ctx.fillRect(scrX, scrY, scrW, scrH);

        ctx.fillStyle = promo.c1;
        this._roundRectPath(ctx, scrX + 14, scrY + scrH - 64, scrW - 28, 30, 8);
        ctx.fill();
        ctx.fillStyle = '#04070B';
        ctx.font = '800 7.6px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(promo.url).slice(0, 30), scrX + scrW * 0.5, scrY + scrH - 45);
      } else if (this.phoneFrameImg && this.phoneFrameImg.complete && this.phoneFrameImg.naturalWidth > 0) {
        // Aspect-cover live real Android phone screenshot (already includes Zoth Cursorz + Muse cursors!)
        const iw = this.phoneFrameImg.naturalWidth;
        const ih = this.phoneFrameImg.naturalHeight;
        const scale = Math.max(scrW / iw, scrH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = scrX + (scrW - dw) * 0.5;
        const dy = scrY + (scrH - dh) * 0.5;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(this.phoneFrameImg, dx, dy, dw, dh);

        // Live Muse Vision Scout animated focus reticle pulse overlaid at normalized (museFocusX, museFocusY)
        if (Number.isFinite(ap.museFocusX) && Number.isFinite(ap.museFocusY)) {
          const fx = scrX + (ap.museFocusX / 1000) * scrW;
          const fy = scrY + (ap.museFocusY / 1000) * scrH;
          const pr = 11 + Math.sin(this.t * 6.5) * 4;
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(fx, fy, pr, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#00D5FF';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(fx, fy, pr * 0.45, 0, Math.PI * 2); ctx.stroke();
        }
      } else {
        // Graceful fallback telemetry card when workstation relay is starting up
        ctx.fillStyle = '#070E14';
        ctx.fillRect(scrX, scrY, scrW, scrH);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00D5FF';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText('ZOTH CURSORZ × MUSE', scrX + scrW * 0.5, scrY + 76);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '800 13px "Syne", sans-serif';
        ctx.fillText(String(ap.label || 'ANDROID SWARM').slice(0, 18), scrX + scrW * 0.5, scrY + 106);
        ctx.fillStyle = '#A78BFA';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText('SYNCING LIVE SCREEN...', scrX + scrW * 0.5, scrY + 136);
      }

      // Subtle top screen pill & glossy glass specular sheen
      const sheen = ctx.createLinearGradient(scrX, scrY, scrX + scrW * 0.65, scrY + scrH * 0.45);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
      sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(scrX, scrY, scrW, scrH);

      // Camera punch-hole + live badge inside bottom of phone screen
      ctx.fillStyle = '#050709';
      ctx.beginPath(); ctx.arc(scrX + scrW * 0.5, scrY + 9, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(5, 9, 13, 0.86)';
      ctx.fillRect(scrX + 6, scrY + scrH - 22, scrW - 12, 16);
      ctx.font = '700 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34D399';
      ctx.fillText(
        usePromoMode ? `● PROMO ${this.phonePromoIdx + 1}/${PHONE_PRODUCT_PROMOS.length} · ${promo.name}` : `● LIVE · ${String(ap.label || ap.device_id || 'PIXEL 10').toUpperCase().slice(0, 22)}`,
        scrX + scrW * 0.5,
        scrY + scrH - 11
      );
      ctx.restore();

      // Tactile Cyber-Gauntlet Thumb & Fingers for pixel agents (1nc0gn30 already uses his real gloved hand!)
      if (!isHeroHolder) {
        ctx.fillStyle = '#131C24';
        ctx.strokeStyle = holder.color;
        ctx.lineWidth = 1.6;
        // Thumb gripping left edge
        this._roundRectPath(ctx, phoneX - 10, phoneY + phoneH * 0.54, 24, 32, 9);
        ctx.fill(); ctx.stroke();
        // Right-edge fingertips wrapping behind phone
        for (let f = 0; f < 3; f++) {
          this._roundRectPath(ctx, phoneX + phoneW - 8, phoneY + phoneH * 0.44 + f * 30, 16, 20, 7);
          ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();

      // 6. Live Zoth Cursorz x Muse Telemetry Dossier Card (pixel-measured fitting -> zero border overflow!)
      const infoX = phoneX + phoneW + 18;
      const infoW = cardX + cardW - infoX - 16;
      if (infoW >= 160) {
        const iy = phoneY + 4;
        const innerW = infoW - 20;
        ctx.textAlign = 'left';

        // Device + Lane Title
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00D5FF';
        ctx.fillText(this._fitCanvasText(ctx, `DEVICE · ${String(ap.lane || 'SWARM').toUpperCase()} LANE`, infoW), infoX, iy + 13);
        ctx.font = compactMode ? '800 15px "Syne", sans-serif' : '800 18px "Syne", sans-serif';
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(this._fitCanvasText(ctx, ap.label || ap.device_id || 'Pixel 10', infoW), infoX, iy + 35);
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#FCD34D';
        const pairTxt = ap.pair ? `TARGET: ${ap.pair} · ${ap.app || 'Chrome'}` : `${ap.app || 'Chrome'} · Tri-Cursor Swarm`;
        ctx.fillText(this._fitCanvasText(ctx, pairTxt, infoW), infoX, iy + 52);

        // Muse Vision Scout Box
        const box1Y = iy + 66;
        const box1H = 104;
        this._roundRectPath(ctx, infoX, box1Y, infoW, box1H, 10);
        ctx.fillStyle = 'rgba(167, 139, 250, 0.11)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.52)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#C084FC';
        ctx.fillText(this._fitCanvasText(ctx, `◉ MUSE SCOUT · ${(ap.museStatus || 'VISUAL SCAN').toUpperCase()}`, innerW), infoX + 10, box1Y + 17);
        ctx.font = compactMode ? '500 10.5px "Space Grotesk", sans-serif' : '500 11.5px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#E2E8F0';
        const museLines = this._wrapCanvasText(ctx, ap.museHint || 'Inspecting live phone UI layout, hidden controls, and smartest tap coordinates.', innerW, 3);
        museLines.forEach((ln, idx) => ctx.fillText(this._fitCanvasText(ctx, ln, innerW), infoX + 10, box1Y + 36 + idx * 16));
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00D5FF';
        ctx.fillText(this._fitCanvasText(ctx, `FOCUS COORDS: [${ap.museFocusX ?? 500}, ${ap.museFocusY ?? 500}]`, innerW), infoX + 10, box1Y + box1H - 10);

        // Cursorz Driver Thought Box
        const box2Y = box1Y + box1H + 10;
        const box2H = 106;
        this._roundRectPath(ctx, infoX, box2Y, infoW, box2H, 10);
        ctx.fillStyle = 'rgba(0, 213, 255, 0.09)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 213, 255, 0.45)';
        ctx.stroke();
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00D5FF';
        ctx.fillText(this._fitCanvasText(ctx, `⚡ CURSORZ DRIVER · ${(ap.driverAction || 'AUTONOMOUS').toUpperCase()}`, innerW), infoX + 10, box2Y + 17);
        ctx.font = compactMode ? '500 10.5px "Space Grotesk", sans-serif' : '500 11.5px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#E2E8F0';
        const drvLines = this._wrapCanvasText(ctx, ap.driverThought || 'Executing live Android accessibility + vision touch sequence via Muse orchestration.', innerW, 3);
        drvLines.forEach((ln, idx) => ctx.fillText(this._fitCanvasText(ctx, ln, innerW), infoX + 10, box2Y + 36 + idx * 16));
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#34D399';
        ctx.fillText(this._fitCanvasText(ctx, `RUNS: ${ap.chatRuns || 0} · COMPLETED: ${ap.completions || 0}`, innerW), infoX + 10, box2Y + box2H - 10);

        // Fleet Phones Roster Strip (bottom right)
        const box3Y = box2Y + box2H + 10;
        const box3H = Math.max(82, phoneY + phoneH - box3Y);
        this._roundRectPath(ctx, infoX, box3Y, infoW, box3H, 10);
        ctx.fillStyle = 'rgba(8, 15, 16, 0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 184, 46, 0.36)';
        ctx.stroke();
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#FCD34D';
        ctx.fillText(this._fitCanvasText(ctx, `SWARM FLEET · ${pf.totalCompleted || 0} DONE · ${pf.totalPending || 0} QUEUED`, innerW), infoX + 10, box3Y + 17);
        const roster = (pf.phones || []).slice(0, 3);
        roster.forEach((ph, idx) => {
          const ry = box3Y + 36 + idx * 18;
          if (ry > box3Y + box3H - 6) return;
          const isAct = ph.state === 'active' || ph.device_id === ap.device_id;
          ctx.fillStyle = isAct ? '#34D399' : '#94A3B8';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          const shortLbl = `${isAct ? '●' : '○'} ${String(ph.label || ph.device_id)} · ${String(ph.active_lane || '')}`;
          ctx.fillText(this._fitCanvasText(ctx, shortLbl, innerW), infoX + 10, ry);
        });
      }

      ctx.restore();
    }

    _drawCharacter(ctx, b, c) {
      const p = this._proj(c.x, c.yOff, c.z, b);
      if (!p || p.sx < -120 || p.sx > W + 120) return;

      const worldH = c.kind === 'hero' ? 3.45 : (c.kind === 'ghostbyte_3d' ? 2.45 : (c.kind === 'mascot' ? 1.55 : 2.55));
      const drawH = Math.max(24, Math.min(256, p.scale * worldH * c.scale));
      const baseP = this._proj(c.x, 0.02, c.z, b) || p;

      this.hitTargets.push({
        kind: 'char',
        id: c.id,
        sx: p.sx,
        sy: p.sy - drawH * 0.52,
        r: Math.max(22, drawH * 0.48),
        label: `${c.name} · ${c.role}`,
        sub: c.chips[0],
        color: c.color,
      });

      // 1. Grounded contact shadow + glowing faction aura ring (floating GhostByte casts a softer wider cyan hover ring below!)
      const isGhost = c.kind === 'ghostbyte_3d';
      const rx = Math.max(10, drawH * (isGhost ? 0.30 : 0.34));
      const ry = Math.max(4, rx * 0.32);
      ctx.fillStyle = isGhost ? 'rgba(0, 213, 255, 0.14)' : 'rgba(0, 0, 0, 0.56)';
      ctx.beginPath();
      ctx.ellipse(baseP.sx, baseP.sy, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      const isSelected = (this.userFocusChar || this.worldCfg.focusChar) === c.id;
      ctx.strokeStyle = c.color + (c.speaking || isSelected ? 'ee' : '66');
      ctx.lineWidth = c.speaking || isSelected ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.ellipse(baseP.sx, baseP.sy, rx * 1.12, ry * 1.12, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle translucent cyan hover tether column beneath floating GhostByte
      if (isGhost && baseP.sy > p.sy + 14) {
        const tg = ctx.createLinearGradient(p.sx, p.sy, baseP.sx, baseP.sy);
        tg.addColorStop(0, 'rgba(0, 213, 255, 0.24)');
        tg.addColorStop(1, 'rgba(245, 184, 46, 0.02)');
        ctx.strokeStyle = tg;
        ctx.lineWidth = Math.max(1.5, rx * 0.14);
        ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(baseP.sx, baseP.sy); ctx.stroke();
      }

      // 2. Reactive Voice-Wave Ground Rings when Speaking On-Air!
      if (c.speaking) {
        const lvl = Math.max(0.18, Number(this.audio?.host?.level || 0.35));
        for (let k = 0; k < 2; k++) {
          const ph = ((this.t * 1.9 + k * 0.5) % 1);
          const rr = rx * (1.2 + ph * (1.4 + lvl * 1.6));
          ctx.strokeStyle = c.color;
          ctx.globalAlpha = (1 - ph) * 0.85;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(baseP.sx, baseP.sy, rr, rr * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 3. Draw Character Sprite or Volumetric 3D GhostByte!
      if (isGhost) {
        const rad = Math.max(18, Math.min(82, drawH * 0.42));
        this._drawVolumetricGhostByte(ctx, p.sx, p.sy - rad * 0.58, rad, c.speaking, Number(this.audio?.host?.level || 0), true);
      } else {
        ctx.save();
        ctx.translate(p.sx, p.sy);
        if (c.facing < 0 && c.state !== 'speak') ctx.scale(-1, 1);

        if (c.kind === 'hero') {
          let pose = 'front';
          if (c.speaking) pose = 'front';
          else if (c.state === 'walk') pose = 'walk';
          else if (c.state === 'work') pose = 'type';
          else if (c.state === 'idle') pose = 'three-quarter';
          const im = IMG_CACHE[`1nc0gn30-${pose}`] || IMG_CACHE['1nc0gn30-front'];
          if (im && im.complete && im.naturalWidth > 0) {
            // Subtle warm golden hero rim halo behind 1nc0gn30 so dark charcoal trenchcoat pops cleanly over obsidian terrain
            const hg = ctx.createRadialGradient(0, -drawH * 0.56, drawH * 0.06, 0, -drawH * 0.56, drawH * 0.54);
            hg.addColorStop(0, c.speaking ? 'rgba(245, 184, 46, 0.28)' : 'rgba(245, 184, 46, 0.16)');
            hg.addColorStop(0.65, 'rgba(0, 213, 255, 0.06)');
            hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(0, -drawH * 0.56, drawH * 0.54, 0, Math.PI * 2);
            ctx.fill();

            const drawW = drawH * (im.naturalWidth / im.naturalHeight);
            const breathY = (c.state === 'idle' || c.speaking) ? (1 + Math.sin(this.t * 2.8) * 0.012) : 1;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(im, -drawW / 2, -drawH * breathY, drawW, drawH * breathY);
          }
        } else if (c.kind === 'sheet') {
          const im = IMG_CACHE[c.sheet];
          if (im && im.complete && im.naturalWidth > 0) {
            let row = 0;
            if (c.speaking) row = 4;
            else if (c.state === 'celebrate' || c.saluteTimer > 0) row = 5;
            else if (c.state === 'work') row = 2;
            else if (c.state === 'walk') row = 1;
            const col = Math.floor(c.animPhase) % 8;
            const cw = im.naturalWidth / 8;
            const ch = im.naturalHeight / 6;
            ctx.imageSmoothingEnabled = false;
            const s = drawH * 1.18;
            ctx.drawImage(im, col * cw, row * ch, cw, ch, -s / 2, -s * 0.94, s, s);
            ctx.imageSmoothingEnabled = true;
          }
        } else if (c.kind === 'mascot') {
          const spr = this.mascots[c.id] || this.mascots.shiba;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(spr, -drawH / 2, -drawH, drawH, drawH);
          ctx.imageSmoothingEnabled = true;
        }
        ctx.restore();
      }

      // Working holographic keystroke sparks
      if (c.state === 'work') {
        for (let i = 0; i < 3; i++) {
          const ang = this.t * 4.5 + i * 2.1;
          const sx = p.sx + Math.cos(ang) * (drawH * 0.28);
          const sy = p.sy - drawH * 0.45 + Math.sin(ang * 1.4) * 8;
          ctx.fillStyle = c.color;
          ctx.fillRect(sx, sy, 2.5, 2.5);
        }
      }

      // 4. Crisp Floating Name Badge (clamped inside safe broadcast frame so edge/lower-third never clips)
      const hiddenByPopup = this.popupOpen && p.sx > W * 0.56;
      if (this.worldCfg.showBadges !== false && !hiddenByPopup && p.cz < 31) {
        const label = c.speaking ? `● ${c.name} · ON MIC` : c.name;
        const fs = c.speaking ? 10 : Math.max(8, Math.min(10, Math.round(drawH * 0.11)));
        ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width + 10;
        const rawBx = p.sx - tw / 2;
        const rawBy = p.sy - (isGhost ? drawH * 0.88 : drawH) - fs - 10;
        const bx = Math.max(12, Math.min(W - tw - 12, rawBx));
        const by = Math.max(66, Math.min(H - 122 - fs, rawBy));
        const tx = bx + tw / 2;
        ctx.fillStyle = c.speaking ? 'rgba(12, 16, 15, 0.92)' : 'rgba(6, 10, 10, 0.80)';
        ctx.fillRect(bx, by, tw, fs + 6);
        ctx.strokeStyle = c.color + (c.speaking || isSelected ? 'ee' : '88');
        ctx.lineWidth = c.speaking || isSelected ? 1.4 : 0.9;
        ctx.strokeRect(bx, by, tw, fs + 6);
        ctx.fillStyle = c.speaking ? '#FEF9C3' : '#E2E8F0';
        ctx.fillText(label, tx, by + fs + 2);

        if (!c.speaking && c.chipAlpha > 0.08 && p.cz < 24) {
          ctx.globalAlpha = Math.min(0.92, c.chipAlpha);
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          const cw2 = ctx.measureText(c.chipText).width + 8;
          const cx2 = Math.max(12, Math.min(W - cw2 - 12, tx - cw2 / 2));
          ctx.fillStyle = 'rgba(7, 13, 13, 0.88)';
          ctx.fillRect(cx2, by - 16, cw2, 13);
          ctx.fillStyle = c.color;
          ctx.fillText(c.chipText, cx2 + cw2 / 2, by - 6);
          ctx.globalAlpha = 1;
        }
      }
    }

    _drawHoverReticle(ctx) {
      const h = this.hoveredTarget;
      if (!h) return;
      const r = Math.min(46, Math.max(22, h.r * 0.82));
      const c = h.color || '#F5B82E';
      const arm = 8;
      ctx.save();
      ctx.strokeStyle = c;
      ctx.lineWidth = 1.8;
      // 4 sleek targeting corner brackets
      ctx.beginPath();
      ctx.moveTo(h.sx - r, h.sy - r + arm); ctx.lineTo(h.sx - r, h.sy - r); ctx.lineTo(h.sx - r + arm, h.sy - r);
      ctx.moveTo(h.sx + r - arm, h.sy - r); ctx.lineTo(h.sx + r, h.sy - r); ctx.lineTo(h.sx + r, h.sy - r + arm);
      ctx.moveTo(h.sx - r, h.sy + r - arm); ctx.lineTo(h.sx - r, h.sy + r); ctx.lineTo(h.sx - r + arm, h.sy + r);
      ctx.moveTo(h.sx + r - arm, h.sy + r); ctx.lineTo(h.sx + r, h.sy + r); ctx.lineTo(h.sx + r, h.sy + r - arm);
      ctx.stroke();

      // Hover dossier callout pill
      const txt = `${h.label}  ·  ${h.sub || 'CLICK TO INSPECT'}`;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(txt).width + 16;
      const bx = Math.max(14, Math.min(W - tw - 14, h.sx - tw / 2));
      const by = Math.max(56, h.sy - r - 28);
      ctx.fillStyle = 'rgba(4, 8, 9, 0.94)';
      ctx.fillRect(bx, by, tw, 20);
      ctx.strokeStyle = c;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, tw, 20);
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.fillText(txt, bx + tw / 2, by + 13);
      ctx.restore();
    }

    _drawZothPortalGate(ctx, b) {
      // Monumental Zoth Obsidian Stargate Portal Archway at (0, 0, -19.5)
      const gz = -19.5;
      const surge = Boolean(this.activeEvent);
      this._drawPrismTower(ctx, b, -4.6, gz, 0.95, 8.8, surge ? '#22D3EE' : '#F5B82E', '', '', true);
      this._drawPrismTower(ctx, b,  4.6, gz, 0.95, 8.8, surge ? '#22D3EE' : '#F5B82E', '', '', true);

      const center = this._proj(0, 5.2, gz, b);
      if (!center || center.cz > 55) return;
      const radPx = Math.max(18, Math.min(130, center.scale * 3.65));
      this.hitTargets.push({ kind: 'district', id: 'gate', sx: center.sx, sy: center.sy, r: Math.max(36, radPx * 0.92), label: 'ZOTH STARGATE PORTAL', sub: 'Click to shift Colab CUDA Skybox' });

      // Inner swirling plasma portal glow
      const pg = ctx.createRadialGradient(center.sx, center.sy, radPx * 0.08, center.sx, center.sy, radPx);
      pg.addColorStop(0.0, surge ? 'rgba(34, 211, 238, 0.42)' : 'rgba(245, 184, 46, 0.24)');
      pg.addColorStop(0.55, surge ? 'rgba(245, 184, 46, 0.24)' : 'rgba(34, 211, 238, 0.14)');
      pg.addColorStop(1.0, 'rgba(4, 7, 7, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(center.sx, center.sy, radPx, 0, Math.PI * 2); ctx.fill();

      // Concentric 3D projected golden-cyan portal rings
      for (const [rWorld, col, lw, segs] of [[3.75, '#F5B82E', 2.2, 28], [3.05, '#22D3EE', 1.4, 24]]) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = surge ? 0.92 : 0.68;
        ctx.lineWidth = lw;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = this._proj(Math.cos(a) * rWorld, 5.2 + Math.sin(a) * rWorld, gz, b);
          if (!pt) continue;
          if (!started) { ctx.moveTo(pt.sx, pt.sy); started = true; }
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      }

      // 8 Orbiting Energy Nodes along Portal Rim
      const spin = this.t * (surge ? 1.8 : 0.55);
      for (let i = 0; i < 8; i++) {
        const a = spin + (i / 8) * Math.PI * 2;
        const np = this._proj(Math.cos(a) * 3.4, 5.2 + Math.sin(a) * 3.4, gz, b);
        if (!np) continue;
        ctx.fillStyle = i % 2 === 0 ? '#FEF9C3' : '#22D3EE';
        ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(np.sx, np.sy, Math.max(1.8, Math.min(4.2, np.scale * 0.10)), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle Portal Crest Title
      if (center.cz < 40) {
        const crest = this._proj(0, 9.5, gz, b);
        if (crest) {
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = surge ? '#22D3EE' : '#FCD34D';
          const crestX = Math.max(132, Math.min(W - 132, crest.sx));
          const crestY = Math.max(70, crest.sy);
          ctx.fillText('ZOTH SOVEREIGN GATE · COLAB T4 CUDA', crestX, crestY);
        }
      }
    }

    _drawAtmosphericMotes(ctx, b) {
      for (const m of this.motes) {
        const p = this._proj(m.x, m.y, m.z, b);
        if (!p || p.sx < 0 || p.sx > W || p.sy < 45 || p.sy > H - 90) continue;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.t * 2.1 + m.ph));
        const sz = Math.max(1.2, Math.min(3.2, p.scale * 0.065));
        ctx.fillStyle = m.col;
        ctx.globalAlpha = tw * Math.min(1, 20 / p.cz);
        ctx.fillRect(p.sx, p.sy, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    _drawTacticalRadar(ctx, b) {
      if (!this.showRadar || this.bottomOverlayOpen) return;
      const rx = 14, ry = 500, sz = 114;
      const cx = rx + sz / 2, cy = ry + sz / 2, rad = sz * 0.44;
      const toMap = (wx, wz) => [cx + (wx / 24) * rad, cy + ((wz + 3) / 24) * rad];

      ctx.save();
      // Sleek obsidian radar panel
      ctx.fillStyle = 'rgba(5, 9, 10, 0.84)';
      ctx.strokeStyle = 'rgba(245, 184, 46, 0.34)';
      ctx.lineWidth = 1;
      ctx.fillRect(rx, ry, sz, sz);
      ctx.strokeRect(rx, ry, sz, sz);

      // Concentric range rings & crosshairs
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.18)';
      for (const frac of [0.38, 0.72, 1.0]) {
        ctx.beginPath(); ctx.arc(cx, cy, rad * frac, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
      ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
      ctx.stroke();

      // Sweeping radar beam line
      const swA = (this.t * 1.15) % (Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(swA) * rad, cy + Math.sin(swA) * rad); ctx.stroke();

      // Live Camera Frustum Sightline Wedge
      const [camMx, camMy] = toMap(Math.max(-22, Math.min(22, this.cam.x)), Math.max(-22, Math.min(20, this.cam.z)));
      const fwdA = Math.atan2(b.fwd[2], b.fwd[0]);
      ctx.fillStyle = 'rgba(245, 184, 46, 0.16)';
      ctx.beginPath();
      ctx.moveTo(camMx, camMy);
      ctx.arc(camMx, camMy, 24, fwdA - 0.42, fwdA + 0.42);
      ctx.closePath();
      ctx.fill();

      // District diamond markers
      for (const d of Object.values(DISTRICTS)) {
        const [mx, my] = toMap(d.x, d.z);
        ctx.fillStyle = d.col + 'aa';
        ctx.fillRect(mx - 2, my - 2, 4, 4);
      }

      // Live 12 Pantheon Crew Dots (with pulsing active speaker halo)
      for (const c of this.chars) {
        const [mx, my] = toMap(c.x, c.z);
        if (c.speaking) {
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(mx, my, 4.5 + Math.sin(this.t * 8) * 1.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = c.color;
        ctx.beginPath(); ctx.arc(mx, my, c.kind === 'hero' ? 2.8 : (c.kind === 'mascot' ? 1.8 : 2.2), 0, Math.PI * 2); ctx.fill();
      }

      // Surveyor Drone Blips
      for (const dr of this.drones) {
        const [mx, my] = toMap(dr.x, dr.z);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(mx - 1, my - 1, 2.5, 2.5);
      }

      // Tiny crisp header & footer micro-labels
      ctx.font = '700 7.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FCD34D';
      ctx.fillText('WORLD RADAR', rx + 5, ry + 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#22D3EE';
      ctx.fillText(this.stats.camera === 'drone_cam' ? 'DRONE FPV' : (this.stats.camera === 'phone_cam' ? 'PHONE CAM' : '12 LIVE'), rx + sz - 5, ry + sz - 4);
      ctx.restore();
    }

    _drawDroneFpvHud(ctx) {
      if (this.stats.camera !== 'drone_cam') return;
      ctx.save();
      const leftX = 296;
      const rightX = this.popupOpen ? (W - 552) : (W - 296);
      const topY = this.activeEvent ? 86 : 62;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.58)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(leftX, topY + 22); ctx.lineTo(leftX, topY); ctx.lineTo(leftX + 22, topY);
      if (rightX - leftX > 180) {
        ctx.moveTo(rightX - 22, topY); ctx.lineTo(rightX, topY); ctx.lineTo(rightX, topY + 22);
      }
      ctx.stroke();
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#34D399';
      ctx.fillText('◉ DRONE-01 AERIAL CAM · ALT 8.2M · AUTOPILOT', leftX + 10, topY + 14);
      ctx.restore();
    }

    _drawEventBanner(ctx) {
      if (!this.activeEvent) return;
      const ev = this.activeEvent;
      const prog = ev.t / ev.dur;
      const alpha = prog < 0.12 ? prog / 0.12 : (prog > 0.85 ? (1 - prog) / 0.15 : 1);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const txt = `◈ LIVE EVENT · ${ev.label}`;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(txt).width + 22;
      const minX = 292; // stay cleanly clear of top-left Corner Sponsor QR dock (ends at x=280)
      const maxX = this.popupOpen ? (W - 544) : (W - 24); // stay cleanly clear of right spatialDock (starts at x=748)
      const centerX = (minX + maxX) / 2;
      const bx = Math.max(minX, Math.min(maxX - tw, centerX - tw / 2));
      const by = 56;
      ctx.fillStyle = 'rgba(5, 9, 10, 0.92)';
      ctx.fillRect(bx, by, tw, 22);
      ctx.strokeStyle = ev.accent;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(bx, by, tw, 22);
      ctx.fillStyle = ev.accent;
      ctx.textAlign = 'center';
      ctx.fillText(txt, bx + tw / 2, by + 14);
      ctx.restore();
    }

    _drawFrame() {
      const t0 = performance.now();
      const ctx = this.ctx;
      const b = this._buildCamBasis();
      this.lastCamBasis = b;
      this.hitTargets = [];

      // 1. Colab CUDA 360-deg horizon skybox, atmosphere glow, starfield
      this._drawSkyAndAtmosphere(ctx, b);

      // 2. Colab PyTorch CUDA 3D Obsidian Canyon Perimeter Ridges
      this._drawCudaTerrainRidges(ctx, b);

      // 3. Perspective circuit floor, CUDA Sanctuary Seal, BPM pulse, interactive ripples, data bridges
      this._drawLatticeFloor(ctx, b);

      // 4. Overhead 3D Braille Astrolabe Sky-Ring
      this._drawBrailleSkyRing(ctx, b);

      // 5. Build depth-sorted draw list
      const drawables = [];
      const pushObj = (wx, wy, wz, fn) => {
        const dx = wx - this.cam.x, dy = wy - this.cam.y, dz = wz - this.cam.z;
        const cz = dx * b.fwd[0] + dy * b.fwd[1] + dz * b.fwd[2];
        if (cz > 1.2) drawables.push({ cz, fn });
      };

      pushObj(0, 0.5, 0, () => this._drawCentralHearth(ctx, b));
      pushObj(0, 4.5, -19.5, () => this._drawZothPortalGate(ctx, b));

      // Citadel Sentinel Towers
      const sites = (this.telemetry?.sites && this.telemetry.sites.length)
        ? this.telemetry.sites.slice(0, 8)
        : [
            { domain: 'nullai.tech', ok: 1, latency_ms: 195 },
            { domain: 'zoth.nullai.tech', ok: 1, latency_ms: 184 },
            { domain: 'nealfrazier.tech', ok: 1, latency_ms: 210 },
            { domain: '1nc0gn30.si', ok: 1, latency_ms: 190 },
            { domain: '757tech.pro', ok: 1, latency_ms: 176 },
            { domain: 'coastalcurb.com', ok: 1, latency_ms: 205 },
          ];
      const citCenter = this._proj(-12.5, 4.0, -13.2, b);
      if (citCenter) {
        this.hitTargets.push({ kind: 'district', id: 'citadel', sx: citCenter.sx, sy: citCenter.sy, r: 58, label: 'CITADEL SENTINEL TOWERS', sub: 'Click for Emerald Radar Sweep' });
      }
      for (let i = 0; i < sites.length; i++) {
        const s = sites[i];
        const ang = (i / sites.length) * Math.PI * 1.35 + 2.35;
        const wx = -12.5 + Math.cos(ang) * 5.2;
        const wz = -13.2 + Math.sin(ang) * 4.6;
        const h = 4.6 + (i % 3) * 1.8;
        const col = s.ok ? '#34D399' : '#F87171';
        pushObj(wx, h * 0.5, wz, () => this._drawPrismTower(ctx, b, wx, wz, 0.95, h, col, s.domain.replace(/\.netlify\.app$/, ''), s.ok ? `${s.latency_ms || 180}ms` : 'ERR', Boolean(s.ok)));
      }

      // Release Hangar Spires
      const velCenter = this._proj(-15.0, 3.5, 4.2, b);
      if (velCenter) {
        this.hitTargets.push({ kind: 'district', id: 'velocity', sx: velCenter.sx, sy: velCenter.sy, r: 54, label: 'RELEASE HANGAR & SPIRES', sub: 'Click for PR Rocket Launch' });
      }
      const hangarApps = [
        { name: 'HELD v4.1', col: '#F5B82E', wx: -16.2, wz: 1.0, h: 6.2 },
        { name: 'WOZ VR',    col: '#38BDF8', wx: -14.2, wz: 5.5, h: 5.4 },
        { name: 'ZOTHNET',   col: '#34D399', wx: -18.0, wz: 4.5, h: 4.9 },
        { name: 'ZOTHOS',    col: '#FCD34D', wx: -12.5, wz: 8.2, h: 5.8 },
      ];
      for (const ha of hangarApps) {
        pushObj(ha.wx, ha.h * 0.5, ha.wz, () => this._drawPrismTower(ctx, b, ha.wx, ha.wz, 0.85, ha.h, ha.col, ha.name, this.celebrateTimer > 0 ? '★ SHIPPED!' : 'LIVE', true));
      }

      pushObj(13.5, 3.0, -13.0, () => this._drawGpuForgeMonolith(ctx, b));
      pushObj(15.0, 3.2, 4.2, () => this._drawSponsorObelisk(ctx, b));

      for (const c of this.chars) {
        pushObj(c.x, c.yOff + 1.2, c.z, () => this._drawCharacter(ctx, b, c));
      }

      drawables.sort((a, d) => d.cz - a.cz);
      for (const item of drawables) item.fn();

      // 6. Autonomous 3D Surveyor Drones + Floating GhostByte Particle Wake + Sponsor Sky-Blimp + Motes
      this._drawGhostByteWake(ctx, b);
      this._drawSponsorSkyBlimp(ctx, b);
      this._drawSurveyorDrones(ctx, b);
      this._drawAtmosphericMotes(ctx, b);

      // 7. Live Telemetry Energy Beams, Social Micro-Conversations & Floating Holograms
      this._drawBeamsAndEffects(ctx, b);

      // 8. Celebratory PR Rocket Skybeam Burst over Release Hangar
      if (this.celebrateTimer > 0) {
        const bp = this._proj(-15.0, 0, 4.0, b);
        if (bp) {
          const alpha = Math.min(0.70, this.celebrateTimer * 0.14);
          const g = ctx.createLinearGradient(bp.sx, bp.sy, bp.sx, 0);
          g.addColorStop(0, `rgba(252, 211, 77, ${alpha.toFixed(2)})`);
          g.addColorStop(0.5, `rgba(245, 184, 46, ${(alpha * 0.42).toFixed(2)})`);
          g.addColorStop(1, 'rgba(245, 184, 46, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(bp.sx - 28, 0, 56, bp.sy);
          // Rising rocket projectile tip
          const rProg = Math.min(1, (8.0 - this.celebrateTimer) / 3.2);
          const rocketP = this._proj(-15.0, rProg * 22.0, 4.0, b);
          if (rocketP && rProg < 1) {
            ctx.fillStyle = '#FEF9C3';
            ctx.beginPath(); ctx.arc(rocketP.sx, rocketP.sy, 5.5, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // 8.5 Zoomed-In Agent Holding Live Zoth Cursorz x Muse Phone Stage!
      this._drawPhoneShowcaseStage(ctx);

      // 9. Atmospheric bottom vignette + Live World Event badge + Interactive Hover Reticle
      const vig = ctx.createLinearGradient(0, H - 140, 0, H);
      vig.addColorStop(0, 'rgba(4, 7, 7, 0)');
      vig.addColorStop(1, 'rgba(4, 7, 7, 0.82)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, H - 140, W, 140);

      this._drawEventBanner(ctx);
      this._drawDroneFpvHud(ctx);
      if (this.phoneZoom < 0.25) this._drawTacticalRadar(ctx, b);
      this._drawHoverReticle(ctx);

      // Update FPS telemetry
      const frameMs = performance.now() - t0;
      this.stats.frameMs = Math.round(frameMs * 10) / 10;
      this.fpsFrames++;
      const now = performance.now();
      if (now - this.fpsStamp >= 1000) {
        this.stats.fps = Math.round((this.fpsFrames * 1000) / (now - this.fpsStamp));
        this.fpsFrames = 0;
        this.fpsStamp = now;
      }
    }

    setPaused(flag) {
      this.paused = Boolean(flag);
      if (!this.paused) {
        this.lastTs = performance.now();
        this.lastDrawTs = this.lastTs;
      }
    }

    _loop(now) {
      if (this.paused) {
        requestAnimationFrame(this._loop);
        return;
      }
      if (!this.lastTs) {
        this.lastTs = now;
        this.lastDrawTs = now;
      }
      const rawDt = (now - this.lastTs) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.lastTs = now;
      this._updateSim(dt);

      const elapsed = now - this.lastDrawTs;
      if (elapsed >= TARGET_FRAME_MS - 1.5) {
        // Drift-corrected pacing prevents 16ms/33ms/50ms uneven micro-stutter on 60Hz RAF
        this.lastDrawTs = elapsed > TARGET_FRAME_MS * 2.5
          ? now
          : this.lastDrawTs + TARGET_FRAME_MS;
        this._drawFrame();
      }
      requestAnimationFrame(this._loop);
    }
  }

  window.WorldOfZothEngine = WorldOfZothEngine;
})();
