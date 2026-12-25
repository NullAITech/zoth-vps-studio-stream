import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zoth-stream-v10-test-'));
const dbPath = path.join(tmpDir, 'state.db');
const gpuDir = path.join(tmpDir, 'gpu-assets');
const manifestPath = path.join(tmpDir, 'manifest.json');
const audioLogPath = path.join(tmpDir, 'audio-engine.log');
fs.mkdirSync(gpuDir, { recursive: true });
fs.writeFileSync(audioLogPath, 'started ok\npushing rtmp://va.pscp.tv:1935/x/SECRETKEY123 live\nBearer supersecrettoken999\n');

// Seed realistic synthetic SQLite database (including duplicate tracks, x.com pr_url, ISO + epoch timestamps, hold_* verdicts)
const db = new DatabaseSync(dbPath);
db.exec(`
  CREATE TABLE runs (id INTEGER PRIMARY KEY AUTOINCREMENT, track TEXT, target TEXT, status TEXT, branch TEXT, pr_url TEXT, summary TEXT, started_at INTEGER, finished_at INTEGER, engine TEXT);
  CREATE TABLE readme_queue (id INTEGER PRIMARY KEY, status TEXT);
  CREATE TABLE qa_queue (id INTEGER PRIMARY KEY, status TEXT);
  CREATE TABLE gpu_jobs (id INTEGER PRIMARY KEY, name TEXT, gpu_detected TEXT, status TEXT, finished_at INTEGER);
  CREATE TABLE x_posts (id INTEGER PRIMARY KEY, account TEXT, text TEXT, status TEXT, tweet_url TEXT, cost_usd REAL, created_at INTEGER);
  CREATE TABLE site_health (domain TEXT, url TEXT, kind TEXT, status INTEGER, latency_ms INTEGER, ssl_days INTEGER, json_ld INTEGER, robots INTEGER, sitemap INTEGER, ok INTEGER, checked_at TEXT);
  CREATE TABLE pr_audits (pr_url TEXT, repo TEXT, pr_number INTEGER, title TEXT, verdict TEXT, reason TEXT, merged_at INTEGER, checked_at INTEGER);
  CREATE TABLE ci_heals (id INTEGER PRIMARY KEY, status TEXT);
`);
const now = Date.now();
db.prepare("INSERT INTO runs (track, target, status, pr_url, summary, started_at, finished_at, engine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
  .run('ci-healer', '1nc0gn30 + NullAITech CI', 'ok', '', 'repos=371 ci=66 failing=0 healedPrs=0 skipped=0 unresolved=0', now - 120000, now - 100000, 'auto-heal-v2.0.0');
db.prepare("INSERT INTO runs (track, target, status, pr_url, summary, started_at, finished_at, engine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
  .run('ci-healer', '1nc0gn30 + NullAITech CI', 'ok', '', 'repos=371 ci=66 failing=0 healedPrs=0 skipped=0 unresolved=0', now - 240000, now - 220000, 'auto-heal-v2.0.0');
db.prepare("INSERT INTO runs (track, target, status, pr_url, summary, started_at, finished_at, engine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
  .run('x-poster', 'X Multi-Account', 'ok', 'https://x.com/nealfraziertech/status/123', 'Posted', now - 300000, now - 290000, 'x-oauth1');
db.prepare("INSERT INTO runs (track, target, status, pr_url, summary, started_at, finished_at, engine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
  .run('readme', '1nc0gn30/zoth-bot', 'pr_opened', 'https://github.com/1nc0gn30/zoth-bot/pull/1', 'PR opened', now - 400000, now - 390000, 'muse');
db.prepare("INSERT INTO runs (track, target, status, pr_url, summary, started_at, finished_at, engine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
  .run('site-sentinel', '8 production endpoints', 'ok', '', '8/8 sites HTTP 200 · avg 210ms · min SSL 34d', '2026-12-08T13:17:26.663Z', '2026-12-08T13:17:27.663Z', 'sentinel');
db.prepare("INSERT INTO pr_audits (pr_url, repo, pr_number, title, verdict, reason, checked_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
  .run('https://github.com/NullAITech/zoth-studio-v2/pull/61', 'NullAITech/zoth-studio-v2', 61, 'test', 'merged', 'green', now);
db.prepare("INSERT INTO pr_audits (pr_url, repo, pr_number, title, verdict, reason, checked_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
  .run('https://github.com/NullAITech/zoth-studio-v2/pull/62', 'NullAITech/zoth-studio-v2', 62, 'test2', 'hold_failed_ci', 'ci red', now);
db.prepare("INSERT INTO site_health VALUES ('nullai.tech','https://nullai.tech','web',200,195,74,1,200,200,1,'2026-12-12T03:00:00Z')").run();
db.close();

// Seed GPU assets with duplicate slugs & lexicographic vs numeric order trap (9 vs 39 vs 38)
for (const folder of ['9-quest3s-pbr-aurora_plasma_tile', '38-quest3s-pbr-obsidian_gold_circuit', '39-quest3s-pbr-obsidian_gold_circuit', '27-quest3s-pbr-stealth_anodized_hex']) {
  const f = path.join(gpuDir, folder);
  fs.mkdirSync(f, { recursive: true });
  fs.writeFileSync(path.join(f, 'albedo.png'), Buffer.from('89504e470d0a1a0a', 'hex'));
  fs.writeFileSync(path.join(f, 'manifest.json'), JSON.stringify({ material: folder.replace(/^\d+-quest3s-pbr-/, ''), gpu: 'Tesla T4', vram_mb: 15360 }));
}
fs.writeFileSync(manifestPath, JSON.stringify([
  { slug: '01-midnight-sovereign', title: 'Midnight Sovereign', genre: 'Lo-Fi', bpm: 84, durationSec: 80 },
  { slug: '02-neon-horizon', title: 'Neon Horizon', genre: 'Synthwave', bpm: 108, durationSec: 92 },
]));

const statePrefix = path.join(tmpDir, 'state');

// Set isolated env BEFORE dynamically importing server modules
process.env.STREAM_DB_PATH = dbPath;
process.env.STREAM_GPU_DIR = gpuDir;
process.env.STREAM_ART_DIR = path.resolve('./art-gallery');
process.env.STREAM_WORLD_ASSETS_DIR = path.resolve('./world-assets');
process.env.STREAM_MUSIC_MANIFEST = manifestPath;
process.env.STREAM_STATE_PREFIX = statePrefix;
process.env.STREAM_LAT_HIST_FILE = path.join(tmpDir, 'lat.json');
process.env.STREAM_AUDIO_STATE_FILE = path.join(tmpDir, 'audio.json');
process.env.STREAM_AUDIO_LOG = audioLogPath;
process.env.STREAM_SKIP_PROBES = '1';
process.env.STREAM_HUD_PORT = '0';

const { createStudioServer } = await import('./hud-server.mjs');
const { HUD_HTML } = await import('./lib/hud-html.mjs');
const { STUDIO_HTML } = await import('./lib/studio-html.mjs');

let checks = 0;
function check(fn) {
  fn();
  checks++;
}

// 1. Validate inline JS syntax in HUD_HTML, STUDIO_HTML, and world-engine.js
const hudScript = HUD_HTML.match(/<script>([\s\S]*?)<\/script>/)?.[1];
const studioScript = STUDIO_HTML.match(/<script>([\s\S]*?)<\/script>/)?.[1];
const worldScript = fs.readFileSync(path.resolve('./lib/world-engine.js'), 'utf8');
check(() => assert.ok(hudScript && hudScript.length > 5000, 'HUD inline script extracted'));
check(() => assert.ok(studioScript && studioScript.length > 3000, 'Studio inline script extracted'));
check(() => new vm.Script(hudScript, { filename: 'hud-inline.js' }));
check(() => new vm.Script(studioScript, { filename: 'studio-inline.js' }));
check(() => new vm.Script(worldScript, { filename: 'world-engine.js' }));

// 2. Start isolated server and run live HTTP/SSE contract tests
const server = createStudioServer();
await new Promise((res) => server.listen(0, '127.0.0.1', res));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  // Health check
  const h = await fetch(`${base}/health`).then((r) => r.json());
  check(() => assert.equal(h.ok, true));
  check(() => assert.equal(h.version, '12.5.0'));

  // PWA Manifest & Icon SVG
  const rMan = await fetch(`${base}/manifest.json`);
  check(() => assert.equal(rMan.status, 200));
  const man = await rMan.json();
  check(() => assert.equal(man.start_url, '/studio'));
  check(() => assert.equal(man.display, 'standalone'));
  const rIcon = await fetch(`${base}/icon.svg`);
  check(() => assert.equal(rIcon.status, 200));
  check(() => assert.ok(rIcon.headers.get('content-type').includes('image/svg+xml')));
  const iconTxt = await rIcon.text();
  check(() => assert.ok(iconTxt.includes('<svg')));

  // HTML routes & font serving
  const rHud = await fetch(`${base}/`);
  check(() => assert.equal(rHud.status, 200));
  const hudBody = await rHud.text();
  check(() => assert.ok(hudBody.includes('@font-face') && hudBody.includes('worldCanvas') && hudBody.includes('spatialDock') && hudBody.includes('/world-engine.js')));

  const rStudio = await fetch(`${base}/studio`);
  check(() => assert.equal(rStudio.status, 200));
  const studioBody = await rStudio.text();
  check(() => assert.ok(studioBody.includes('VPS STUDIO') && studioBody.includes('8-Scene Director') && studioBody.includes('3D World of Zoth') && studioBody.includes('velvet_cohost')));

  // 3D World Engine & Self-Hosted Pantheon Character Sprites
  const rWjs = await fetch(`${base}/world-engine.js`);
  check(() => assert.equal(rWjs.status, 200));
  check(() => assert.ok((rWjs.headers.get('content-type') || '').includes('javascript')));
  const rSp1 = await fetch(`${base}/world-asset/sprites/1nc0gn30-front.png`);
  check(() => assert.equal(rSp1.status, 200));
  check(() => assert.equal(rSp1.headers.get('content-type'), 'image/png'));
  const sp1Bytes = Buffer.from(await rSp1.arrayBuffer());
  check(() => assert.ok(sp1Bytes.length > 100000, `High-res 1nc0gn30-front.png served (${sp1Bytes.length} bytes)`));
  const rSpPhone = await fetch(`${base}/world-asset/sprites/1nc0gn30-phone-hold.png`);
  check(() => assert.equal(rSpPhone.status, 200));
  check(() => assert.equal(rSpPhone.headers.get('content-type'), 'image/png'));
  const rSp2 = await fetch(`${base}/world-asset/sprites/ag_ghostbyte.png`);
  check(() => assert.equal(rSp2.status, 200));
  const rSp404 = await fetch(`${base}/world-asset/../hud-server.mjs`);
  check(() => assert.equal(rSp404.status, 404));

  // 3D World Director API
  const wGet = await fetch(`${base}/api/world`).then((r) => r.json());
  check(() => assert.equal(wGet.ok, true));
  check(() => assert.equal(wGet.state.popupMode, 'auto_narration'));
  const badCam = await fetch(`${base}/api/control/world`, { method: 'POST', body: JSON.stringify({ camera: 'bogus' }) });
  check(() => assert.equal(badCam.status, 400));
  const okW = await fetch(`${base}/api/control/world`, { method: 'POST', body: JSON.stringify({ camera: 'citadel', focusChar: 'athena', popupMode: 'ambient_clean', atmosphere: 'solar_forge', celebrate: true }) }).then((r) => r.json());
  check(() => assert.equal(okW.ok, true));
  check(() => assert.equal(okW.state.camera, 'citadel'));
  check(() => assert.equal(okW.state.focusChar, 'athena'));
  check(() => assert.equal(okW.state.popupMode, 'ambient_clean'));
  check(() => assert.equal(okW.state.atmosphere, 'solar_forge'));
  const badAtm = await fetch(`${base}/api/control/world`, { method: 'POST', body: JSON.stringify({ atmosphere: 'invalid_sky' }) });
  check(() => assert.equal(badAtm.status, 400));
  const okEv = await fetch(`${base}/api/control/world/event`, { method: 'POST', body: JSON.stringify({ event: 'colab_forge_drop' }) }).then((r) => r.json());
  check(() => assert.equal(okEv.ok, true));
  check(() => assert.equal(okEv.event, 'colab_forge_drop'));
  for (const extraEv of ['ghostbyte_aurora', 'cursorz_phone_cam', 'stargate_warp', 'meteor_shower', 'sponsor_blimp']) {
    const rEx = await fetch(`${base}/api/control/world/event`, { method: 'POST', body: JSON.stringify({ event: extraEv }) }).then((r) => r.json());
    check(() => assert.equal(rEx.ok, true));
    check(() => assert.equal(rEx.event, extraEv));
  }
  const okPhoneCam = await fetch(`${base}/api/control/world`, { method: 'POST', body: JSON.stringify({ camera: 'phone_cam' }) }).then((r) => r.json());
  check(() => assert.equal(okPhoneCam.ok, true));
  check(() => assert.equal(okPhoneCam.state.camera, 'phone_cam'));
  const badEv = await fetch(`${base}/api/control/world/event`, { method: 'POST', body: JSON.stringify({ event: 'bogus_event' }) });
  check(() => assert.equal(badEv.status, 400));

  // Verify floating 3D Volumetric GhostByte & Zoomed-In Phone Showcase exist in world-engine.js
  check(() => assert.ok(worldScript.includes('GHOSTBYTE_VOXELS') && worldScript.includes('_drawVolumetricGhostByte') && worldScript.includes('_drawPhoneShowcaseStage'), 'Floating 3D GhostByte & Phone Showcase present'));

  // Live Phone Feed Push & Frame Serving API (Zoth Cursorz x Muse)
  const fakeJpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(240, 0x42), Buffer.from([0xff, 0xd9])]);
  const pfPush = await fetch(`${base}/api/phone-feed/push`, {
    method: 'POST',
    body: JSON.stringify({
      totalCompleted: 122,
      totalPending: 39,
      activePhonesCount: 2,
      phonesCount: 4,
      phones: [{ device_id: 'pixel-10', label: 'Pixel 10', state: 'active', active_lane: 'jobs', leased_pair: 'J3:upwork', completions: 42, chat_runs: 1530 }],
      activePhone: {
        device_id: 'pixel-10',
        label: 'Pixel 10 (frankel)',
        lane: 'jobs',
        pair: 'J3:upwork',
        museStatus: 'Jobs Load Stall',
        museHint: 'Tap magnifier icon to submit search query',
        museFocusX: 72,
        museFocusY: 223,
        driverThought: 'Broadening Upwork search to hydrate live jobs',
        driverAction: 'tap "Search"',
        completions: 42,
        chatRuns: 1530,
      },
      imageBase64: fakeJpg.toString('base64'),
    }),
  }).then((r) => r.json());
  check(() => assert.equal(pfPush.ok, true));
  check(() => assert.equal(pfPush.frameSeq, 1));
  check(() => assert.equal(pfPush.hasFrame, true));
  const pfGet = await fetch(`${base}/api/phone-feed`).then((r) => r.json());
  check(() => assert.equal(pfGet.ok, true));
  check(() => assert.equal(pfGet.online, true));
  check(() => assert.equal(pfGet.activePhone.museStatus, 'Jobs Load Stall'));
  check(() => assert.equal(pfGet.activePhone.museFocusX, 72));
  const pfImg = await fetch(`${base}/api/phone-feed/frame.jpg`);
  check(() => assert.equal(pfImg.status, 200));
  check(() => assert.equal(pfImg.headers.get('content-type'), 'image/jpeg'));
  const pfBytes = Buffer.from(await pfImg.arrayBuffer());
  check(() => assert.equal(pfBytes.length, fakeJpg.length));
  const rSky = await fetch(`${base}/world-asset/skyboxes/obsidian_aurora.jpg`);
  check(() => assert.equal(rSky.status, 200));
  check(() => assert.equal(rSky.headers.get('content-type'), 'image/jpeg'));
  const rTerrain = await fetch(`${base}/world-asset/world-terrain.json`);
  check(() => assert.equal(rTerrain.status, 200));
  const rSeal = await fetch(`${base}/world-asset/sanctuary-seal.png`);
  check(() => assert.equal(rSeal.status, 200));
  await fetch(`${base}/api/control/world`, { method: 'POST', body: JSON.stringify({ camera: 'auto', focusChar: null, popupMode: 'auto_narration', atmosphere: 'auto' }) });

  const rFont = await fetch(`${base}/fonts/syne-800.woff2`);
  check(() => assert.equal(rFont.status, 200));
  check(() => assert.equal(rFont.headers.get('content-type'), 'font/woff2'));

  const rFont404 = await fetch(`${base}/fonts/../hud-server.mjs`);
  check(() => assert.equal(rFont404.status, 404));

  // Telemetry invariants: PBR deduplication, numeric sorting, GitHub-only PR filter, hold_* audit count, run dedup
  const tel = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(tel.gpuMaterials.length, 3, 'PBR deduplicated 4 folders -> 3 unique slugs'));
  check(() => assert.equal(tel.gpuTotalRuns, 4, 'Tracks total forged folder count'));
  check(() => assert.equal(tel.gpuMaterials[0].folder, '39-quest3s-pbr-obsidian_gold_circuit', 'Numeric descending sort picks #39 first'));
  check(() => assert.equal(tel.gpuMaterials[0].displayName, 'Obsidian Gold Circuit'));
  check(() => assert.equal(tel.prs.length, 1, 'Strict GitHub PR filter excludes x.com URLs'));
  check(() => assert.equal(tel.prs[0].engine, 'PR-BOT', 'Cleans muse engine label cleanly'));
  check(() => assert.equal(tel.velocity.prAudits.merged, 1));
  check(() => assert.equal(tel.velocity.prAudits.held, 1, 'hold_failed_ci counted under held'));
  const firstCi = tel.runs.find((r) => r.track === 'ci-healer');
  check(() => assert.equal(firstCi.repeatCount, 2, 'Consecutive identical ci-healer runs collapsed to x2'));
  check(() => assert.equal(tel.ecosystemApps.length, 12));
  check(() => assert.ok(tel.artGallery.length >= 10, 'Quadro P1000 + Colab Tesla T4 GPU art pieces discovered'));
  check(() => assert.ok(tel.colabForge && tel.colabForge.gpu, 'Colab Tesla T4 CUDA world forge manifest loaded'));
  check(() => assert.equal(tel.ads.ads.length, 20, '20 default broadcast sponsor creatives loaded'));

  // Playlist endpoint
  const pl = await fetch(`${base}/api/playlist`).then((r) => r.json());
  check(() => assert.equal(pl.length, 2));
  check(() => assert.equal(pl[0].title, 'Midnight Sovereign'));

  // GPU Art Gallery static assets & control API
  const rArtImg = await fetch(`${base}/art-asset/01-obsidian-cathedral/still.png`);
  check(() => assert.equal(rArtImg.status, 200));
  check(() => assert.equal(rArtImg.headers.get('content-type'), 'image/png'));
  const rArtLoop = await fetch(`${base}/art-asset/01-obsidian-cathedral/loop.webp`);
  check(() => assert.equal(rArtLoop.status, 200));
  check(() => assert.equal(rArtLoop.headers.get('content-type'), 'image/webp'));
  const rArt404 = await fetch(`${base}/art-asset/../hud-server.mjs`);
  check(() => assert.equal(rArt404.status, 404));

  const artGet = await fetch(`${base}/api/art`).then((r) => r.json());
  check(() => assert.equal(artGet.ok, true));
  check(() => assert.ok(artGet.gallery.length >= 6));
  const badArt = await fetch(`${base}/api/control/art`, { method: 'POST', body: JSON.stringify({ mode: 'bogus_mode' }) });
  check(() => assert.equal(badArt.status, 400));
  const okArt = await fetch(`${base}/api/control/art`, {
    method: 'POST',
    body: JSON.stringify({ mode: 'clifford', pieceId: '02-quantum-mandelbulb', fullscreen: true, ditherOverlay: true }),
  }).then((r) => r.json());
  check(() => assert.equal(okArt.ok, true));
  check(() => assert.equal(okArt.state.mode, 'clifford'));
  check(() => assert.equal(okArt.state.fullscreen, true));
  check(() => assert.equal(okArt.state.ditherOverlay, true));
  await fetch(`${base}/api/control/art`, { method: 'POST', body: JSON.stringify({ mode: 'gpu_gallery', pieceId: null, fullscreen: false, ditherOverlay: false }) });

  // QR SVG generator endpoint
  const rQr = await fetch(`${base}/api/qr.svg?text=${encodeURIComponent('https://nullai.tech')}`);
  check(() => assert.equal(rQr.status, 200));
  check(() => assert.ok(rQr.headers.get('content-type').includes('image/svg+xml')));
  const qrSvg = await rQr.text();
  check(() => assert.ok(qrSvg.startsWith('<svg') && qrSvg.includes('<path')));

  // Broadcast Ads CRUD, L-Bar Banner, Commercial Break (Stage & Full-Screen + Announcer Voice)
  const adsInit = await fetch(`${base}/api/ads`).then((r) => r.json());
  check(() => assert.equal(adsInit.ok, true));
  check(() => assert.equal(adsInit.ads.length, 20));
  check(() => assert.ok(adsInit.ads[0].qrUrl.startsWith('/api/qr.svg?text=')));

  const adCreate = await fetch(`${base}/api/control/ads`, {
    method: 'POST',
    body: JSON.stringify({
      id: 'sponsor-test',
      brand: 'Test Sponsor Co',
      tag: 'PARTNER',
      headline: 'Deploy Autonomous GPUs Today',
      tagline: 'Zero-latency inference for engineering teams.',
      bullets: ['99.99% SLA', 'Private Tailnet', 'Open Source'],
      cta: 'TRY FREE',
      url: 'https://nullai.tech/sponsor',
      accent: 'cyan',
      slot: 'all',
      voiceSpeaker: 'announcer',
      voiceScript: 'This segment is brought to you by Test Sponsor Co.',
    }),
  }).then((r) => r.json());
  check(() => assert.equal(adCreate.ok, true));
  check(() => assert.equal(adCreate.ad.id, 'sponsor-test'));

  const adBanner = await fetch(`${base}/api/control/ad-banner`, {
    method: 'POST',
    body: JSON.stringify({ adId: 'sponsor-test', durationSec: 20 }),
  }).then((r) => r.json());
  check(() => assert.equal(adBanner.ok, true));
  check(() => assert.equal(adBanner.activeBanner.id, 'sponsor-test'));

  const adBreak = await fetch(`${base}/api/control/ad-break`, {
    method: 'POST',
    body: JSON.stringify({ adId: 'sponsor-test', fullScreen: false, durationSec: 20, withVoice: true }),
  }).then((r) => r.json());
  check(() => assert.equal(adBreak.ok, true));
  check(() => assert.equal(adBreak.activeBreak.id, 'sponsor-test'));
  check(() => assert.equal(adBreak.activeBreak.fullScreen, false));

  // Verify Stage Commercial Break switched scene to 'sponsor' and dispatched announcer voice read with ad_stinger!
  const telAd = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(telAd.sceneMode, 'sponsor'));
  check(() => assert.equal(telAd.ads.totalBreaks, 1));
  const cmdAfterAd = JSON.parse(fs.readFileSync(`${statePrefix}-cmd.json`, 'utf8'));
  check(() => assert.equal(cmdAfterAd.speaker, 'announcer'));
  check(() => assert.equal(cmdAfterAd.stinger, 'ad_stinger'));

  await fetch(`${base}/api/control/ad-banner`, { method: 'POST', body: JSON.stringify({ action: 'clear' }) });
  await fetch(`${base}/api/control/ad-break`, { method: 'POST', body: JSON.stringify({ action: 'clear' }) });
  await fetch(`${base}/api/control/ads`, { method: 'POST', body: JSON.stringify({ action: 'delete', id: 'sponsor-test' }) });
  await fetch(`${base}/api/control/ads`, { method: 'POST', body: JSON.stringify({ action: 'reset' }) });

  // Studio Voice Lab config & direct headphone audition (/api/voice/preview)
  const vInit = await fetch(`${base}/api/voice`).then((r) => r.json());
  check(() => assert.equal(vInit.ok, true));
  check(() => assert.equal(vInit.config.personas['1nc0gn30'].voice, 'en-US-AndrewMultilingualNeural'));
  check(() => assert.equal(vInit.config.personas.ghostbyte.voice, 'en-US-EmmaMultilingualNeural'));
  check(() => assert.equal(vInit.config.personas.ghostbyte.dsp, 'velvet_cohost'));
  check(() => assert.equal(vInit.config.personas.announcer.voice, 'en-US-ChristopherNeural'));
  check(() => assert.ok(vInit.catalog.length >= 6));

  const vUpd = await fetch(`${base}/api/control/voice`, {
    method: 'POST',
    body: JSON.stringify({
      musicGain: 0.55,
      duckGain: 0.14,
      personas: {
        ghostbyte: { voice: 'en-US-JennyNeural', dsp: 'velvet_cohost', rate: '-2%', pitch: '-6Hz' },
        announcer: { voice: 'en-US-SteffanNeural', dsp: 'cinema_deep', rate: '-2%', pitch: '-3Hz' },
      },
    }),
  }).then((r) => r.json());
  check(() => assert.equal(vUpd.ok, true));
  check(() => assert.equal(vUpd.config.personas.ghostbyte.dsp, 'velvet_cohost'));
  check(() => assert.equal(vUpd.config.personas.announcer.voice, 'en-US-SteffanNeural'));
  check(() => assert.equal(vUpd.config.duckGain, 0.14));

  // Audio command bus validation & write (say with announcer + stinger, track jump)
  const badAudio = await fetch(`${base}/api/control/audio`, { method: 'POST', body: JSON.stringify({ action: 'say', text: '' }) });
  check(() => assert.equal(badAudio.status, 400));
  const okAudio = await fetch(`${base}/api/control/audio`, {
    method: 'POST',
    body: JSON.stringify({ action: 'say', speaker: 'announcer', stinger: 'breaking_chime', text: 'Studio Voice Engine v2 verified.' }),
  }).then((r) => r.json());
  check(() => assert.equal(okAudio.ok, true));
  check(() => assert.equal(okAudio.speaker, 'announcer'));
  check(() => assert.equal(okAudio.stinger, 'breaking_chime'));
  const okTrack = await fetch(`${base}/api/control/audio`, { method: 'POST', body: JSON.stringify({ action: 'track', index: 2 }) }).then((r) => r.json());
  check(() => assert.equal(okTrack.ok, true));
  check(() => assert.equal(okTrack.index, 2));

  // Real Neural TTS + Radio DSP Audition endpoint (/api/voice/preview -> RIFF WAV with velvet_cohost)
  const previewRes = await fetch(`${base}/api/voice/preview`, {
    method: 'POST',
    body: JSON.stringify({ speaker: 'ghostbyte', text: 'GhostByte velvet co-host broadcast audio check.', dsp: 'velvet_cohost' }),
  });
  check(() => assert.equal(previewRes.status, 200));
  check(() => assert.equal(previewRes.headers.get('content-type'), 'audio/wav'));
  const wavBytes = Buffer.from(await previewRes.arrayBuffer());
  check(() => assert.equal(wavBytes.subarray(0, 4).toString('ascii'), 'RIFF', 'Mastered WAV has valid RIFF header'));
  check(() => assert.ok(wavBytes.length > 40000, `Mastered WAV non-empty (${wavBytes.length} bytes)`));

  // Control APIs: Scene (including art & sponsor), PBR Pin, Chyron Alert, Ticker
  const badScene = await fetch(`${base}/api/control/scene`, { method: 'POST', body: JSON.stringify({ mode: 'bogus' }) });
  check(() => assert.equal(badScene.status, 400));

  for (const sc of ['art', 'sponsor', 'ecosystem']) {
    const rSc = await fetch(`${base}/api/control/scene`, { method: 'POST', body: JSON.stringify({ mode: sc, cycleSec: 30 }) }).then((r) => r.json());
    check(() => assert.equal(rSc.ok, true));
    check(() => assert.equal(rSc.mode, sc));
  }

  await fetch(`${base}/api/control/pbr`, { method: 'POST', body: JSON.stringify({ slug: 'aurora_plasma_tile' }) });
  await fetch(`${base}/api/control/alert`, { method: 'POST', body: JSON.stringify({ action: 'show', badge: 'RELEASE', title: 'Test Ship', detail: 'v10 verified', style: 'cyan', durationSec: 30 }) });
  await fetch(`${base}/api/control/ticker`, { method: 'POST', body: JSON.stringify({ text: 'Custom Broadcast Bulletin' }) });

  const tel2 = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(tel2.sceneMode, 'ecosystem'));
  check(() => assert.equal(tel2.sceneCycleSec, 30));
  check(() => assert.equal(tel2.pbrPin, 'aurora_plasma_tile'));
  check(() => assert.equal(tel2.alert.style, 'cyan'));
  check(() => assert.equal(tel2.alert.title, 'Test Ship'));
  check(() => assert.equal(tel2.tickerCustom, 'Custom Broadcast Bulletin'));

  // Clear alert & ticker & pbr pin
  await fetch(`${base}/api/control/alert`, { method: 'POST', body: JSON.stringify({ action: 'clear' }) });
  await fetch(`${base}/api/control/ticker`, { method: 'POST', body: JSON.stringify({ text: '' }) });
  await fetch(`${base}/api/control/pbr`, { method: 'POST', body: JSON.stringify({ slug: null }) });
  const tel3 = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(tel3.alert, null));
  check(() => assert.equal(tel3.tickerCustom, ''));
  check(() => assert.equal(tel3.pbrPin, null));

  // SSE event bus test + Reload nonce increment
  const ac = new AbortController();
  const sseRes = await fetch(`${base}/api/events`, { signal: ac.signal });
  check(() => assert.equal(sseRes.status, 200));
  const reader = sseRes.body.getReader();
  const dec = new TextDecoder();
  const firstChunk = dec.decode((await reader.read()).value);
  check(() => assert.ok(firstChunk.includes('"type":"hello"'), 'SSE hello frame received'));

  const relRes = await fetch(`${base}/api/control/reload`, { method: 'POST', body: '{}' }).then((r) => r.json());
  check(() => assert.equal(relRes.reloadNonce, 1));
  const secondChunk = dec.decode((await reader.read()).value);
  check(() => assert.ok(secondChunk.includes('"type":"reload"'), 'SSE reload broadcast delivered immediately'));
  ac.abort();

  // Broadcast Logs & strict secret redaction test
  const logs = await fetch(`${base}/api/logs`).then((r) => r.json());
  check(() => assert.equal(logs.ok, true));
  const joinedLogs = logs.audioLog.join('\n');
  check(() => assert.ok(joinedLogs.includes('rtmp://[REDACTED]'), 'RTMP URL/key redacted in /api/logs'));
  check(() => assert.ok(!joinedLogs.includes('SECRETKEY123'), 'Raw RTMP key must never appear in /api/logs'));
  check(() => assert.ok(!joinedLogs.includes('supersecrettoken999'), 'Bearer tokens redacted in /api/logs'));

  // Show Macros & Ecosystem Apps control APIs
  const badMacro = await fetch(`${base}/api/control/macro`, { method: 'POST', body: JSON.stringify({ macro: 'invalid' }) });
  check(() => assert.equal(badMacro.status, 400));
  const okMacro = await fetch(`${base}/api/control/macro`, { method: 'POST', body: JSON.stringify({ macro: 'ship_spotlight' }) }).then((r) => r.json());
  check(() => assert.equal(okMacro.ok, true));
  check(() => assert.equal(okMacro.mode, 'ecosystem'));
  await fetch(`${base}/api/control/macro`, { method: 'POST', body: JSON.stringify({ macro: 'return_auto' }) });
  const telAuto = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(telAuto.sceneMode, 'auto'));
  check(() => assert.equal(telAuto.alert, null));

  await fetch(`${base}/api/control/ecosystem`, { method: 'POST', body: JSON.stringify({ apps: [{ name: 'CustomApp', version: 'v2.0', platform: 'VR', detail: 'Test', status: 'LIVE', accent: 'cyan' }] }) });
  const telEco = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(telEco.ecosystemApps[0].name, 'CustomApp'));
  await fetch(`${base}/api/control/ecosystem`, { method: 'POST', body: JSON.stringify({ reset: true }) });

  // Saved Chyron Presets API
  const pInit = await fetch(`${base}/api/presets`).then((r) => r.json());
  check(() => assert.equal(pInit.ok, true));
  check(() => assert.equal(pInit.presets.length, 10));
  const pAdd = await fetch(`${base}/api/control/presets`, {
    method: 'POST',
    body: JSON.stringify({ id: 'custom-1', badge: 'DEMO', title: 'Live Studio Test', detail: 'ATEM v10', style: 'em', durationSec: 20 }),
  }).then((r) => r.json());
  check(() => assert.equal(pAdd.ok, true));
  check(() => assert.equal(pAdd.presets[0].id, 'custom-1'));
  await fetch(`${base}/api/control/presets`, { method: 'POST', body: JSON.stringify({ action: 'delete', id: 'custom-1' }) });
  await fetch(`${base}/api/control/presets`, { method: 'POST', body: JSON.stringify({ reset: true }) });

  // Timed Show Rundown Sequencer (including new gpu_art_showcase preset)
  const badRd = await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'start', preset: 'nope' }) });
  check(() => assert.equal(badRd.status, 400));
  const rdArt = await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'start', preset: 'gpu_art_showcase' }) }).then((r) => r.json());
  check(() => assert.equal(rdArt.ok, true));
  check(() => assert.equal(rdArt.totalSteps, 6));
  const telRdArt = await fetch(`${base}/api/telemetry`).then((r) => r.json());
  check(() => assert.equal(telRdArt.sceneMode, 'art'));
  check(() => assert.equal(telRdArt.artState.pieceId, '01-obsidian-cathedral'));
  await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'stop' }) });

  const rdStart = await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'start', preset: 'ship_special' }) }).then((r) => r.json());
  check(() => assert.equal(rdStart.ok, true));
  check(() => assert.equal(rdStart.totalSteps, 3));
  const rdNext = await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'next' }) }).then((r) => r.json());
  check(() => assert.equal(rdNext.stepIndex, 1));
  const rdStop = await fetch(`${base}/api/control/rundown`, { method: 'POST', body: JSON.stringify({ action: 'stop' }) }).then((r) => r.json());
  check(() => assert.equal(rdStop.active, false));

  console.log(`ALL_TESTS_PASSED: ${checks}/${checks} assertions verified cleanly (including real neural WAV audition)!`);
} finally {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
