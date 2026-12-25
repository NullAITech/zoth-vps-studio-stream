#!/usr/bin/env node
/**
 * Zoth Sovereign VPS 24/7 Broadcast Suite v10.0 ("GPU Digital Art Lab + Broadcast Ad Engine + Studio Voices v2")
 * - Broadcast HUD (1280x720@30fps): GET /
 * - Studio Broadcast Director Console: GET /studio, GET /control
 * - Real-Time SSE Director Bus: GET /api/events
 * - Health & Telemetry APIs: GET /health, /api/telemetry, /api/audio, /api/playlist, /api/art, /api/ads, /api/voice, /api/qr.svg, /api/snapshot.png
 * - Control APIs: POST /api/control/{scene,alert,audio,pbr,art,ads,ad-banner,ad-break,voice,ticker,ecosystem,presets,rundown,macro,reload}, POST /api/voice/preview
 * - Self-Hosted Broadcast WOFF2 Fonts & GPU Art Assets: GET /fonts/*, /art-asset/*, /gpu-asset/*
 * Zero external runtime dependencies — Node.js 22 + node:sqlite.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import {
  HUD_VERSION,
  GPU_DIR,
  ART_DIR,
  WORLD_ASSETS_DIR,
  AUDIO_PY_BIN,
  PORT,
  HOST,
  STREAM_DISPLAY,
  SCENE_FILE,
  ALERT_FILE,
  CMD_FILE,
  AUDIO_STATE_FILE,
  PBR_PIN_FILE,
  TICKER_FILE,
  ECOSYSTEM_FILE,
  PRESETS_FILE,
  ART_STATE_FILE,
  WORLD_STATE_FILE,
  VOICE_CFG_FILE,
  SNAPSHOT_FILE,
  PHONE_FEED_FILE,
  PHONE_FRAME_DIR,
  VALID_SCENES,
  VALID_ALERT_STYLES,
  VALID_ART_MODES,
  VALID_CAMERAS,
  VALID_CHARACTERS,
  VALID_POPUP_MODES,
  VALID_ATMOSPHERES,
  VALID_WORLD_EVENTS,
  VOICE_CATALOG,
  PWA_ICON_SVG,
  PWA_MANIFEST,
  writeJsonAtomic,
  readJsonSafe,
} from './lib/config.mjs';
import {
  probeSitesOnce,
  getPipelineStatus,
  getLiveTelemetry,
  getMusicPlaylist,
  getBroadcastLogs,
  getChyronPresets,
  getArtGallery,
  getArtState,
  getWorldState,
  getPhoneFeed,
  getColabForgeManifest,
  getVoiceConfig,
} from './lib/telemetry.mjs';
import { createRundownController } from './lib/rundown.mjs';
import { createAdController } from './lib/ads.mjs';
import { HUD_HTML } from './lib/hud-html.mjs';
import { STUDIO_HTML } from './lib/studio-html.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.join(__dirname, 'fonts');
const SOCIAL_MEDIA_DIR = path.join(__dirname, 'social-media');
const LOCAL_ART_DIR = path.join(__dirname, 'art-gallery');
const LOCAL_WORLD_ASSETS_DIR = path.join(__dirname, 'world-assets');
const WORLD_ENGINE_JS = path.join(__dirname, 'lib', 'world-engine.js');
const VOICE_MASTER_PY = path.join(__dirname, 'audio', 'voice_master.py');

let reloadNonce = 0;
let lastSnapAt = 0;
const sseClients = new Set();

function broadcastEvent(payload) {
  const frame = `data: ${JSON.stringify({ ts: Date.now(), ...payload })}\n\n`;
  for (const res of sseClients) {
    try { res.write(frame); } catch { sseClients.delete(res); }
  }
}

// Keep SSE connections healthy across proxies/tunnels
const sseKeepAlive = setInterval(() => {
  for (const res of sseClients) {
    try { res.write(': ping\n\n'); } catch { sseClients.delete(res); }
  }
}, 25000);
sseKeepAlive.unref();

if (process.env.STREAM_SKIP_PROBES !== '1') {
  setTimeout(() => { probeSitesOnce().catch(() => {}); }, 400);
  setTimeout(() => { probeSitesOnce().catch(() => {}); }, 3500);
  setTimeout(() => { probeSitesOnce().catch(() => {}); }, 7000);
  const probeTimer = setInterval(() => { probeSitesOnce().catch(() => {}); }, 300000);
  probeTimer.unref();
}

function readBodyJson(req, maxBytes = 32768) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(obj));
}

export function createStudioServer() {
  const rundown = createRundownController(broadcastEvent);
  const ads = createAdController(broadcastEvent);

  // Live 100-Websites Dev Preview watcher (streams real file deltas + rendered HTML to the HUD iframe)
  const AUTOPILOT_QUEUE_FILE = process.env.AUTOPILOT_QUEUE_FILE || '/home/zoth/agents/autopilot-100-queue.json';
  const AUTOPILOT_BUILDS_DIR = process.env.AUTOPILOT_BUILDS_DIR || '/home/zoth/agents/autopilot-builds';
  const devPreview = {
    enabled: true,
    seq: 0,
    dirName: '',
    siteId: 0,
    name: '',
    day: 0,
    category: '',
    host: '',
    status: 'Idle',
    model: 'gemini-helium-medium',
    sizeBytes: 0,
    lineCount: 0,
    deltaBytes: 0,
    deltaLines: 0,
    lastMtimeMs: 0,
    lastChangeAt: 0,
    tailLines: [],
    liveCount: 0,
    builtCount: 0,
    totalCount: 100,
    plannedUrl: '',
    updatedAt: 0,
  };

  function safeTailLines(filePath) {
    try {
      const fd = fs.openSync(filePath, 'r');
      const st = fs.fstatSync(fd);
      const readLen = Math.min(st.size, 2048);
      const buf = Buffer.alloc(readLen);
      fs.readSync(fd, buf, 0, readLen, Math.max(0, st.size - readLen));
      fs.closeSync(fd);
      return buf.toString('utf8')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 1)
        .slice(-2)
        .map((l) => l.slice(0, 110));
    } catch {
      return [];
    }
  }

  function countFileLines(filePath) {
    try {
      const data = fs.readFileSync(filePath);
      let n = 1;
      for (let i = 0; i < data.length; i++) if (data[i] === 10) n++;
      return n;
    } catch {
      return 0;
    }
  }

  let carouselIdx = 0;
  let lastCarouselFlip = 0;
  const WEBGL_HEAVY_SLUGS = new Set(['glass-caustics-pool', 'ferrofluid-monolith', 'pointcloud-monument-walk', 'reaction-diffusion-coral', 'brutalist-neon-sign-room', 'glass-labyrinth-mirror', 'volumetric-fog-archive']);

  function scanDevPreview(forceBroadcast = false) {
    try {
      const q = readJsonSafe(AUTOPILOT_QUEUE_FILE, null);
      const sites = Array.isArray(q?.sites) ? q.sites : [];
      if (sites.length) {
        devPreview.totalCount = sites.length;
        devPreview.liveCount = sites.filter((s) => s.status === 'Live').length;
        devPreview.builtCount = sites.filter((s) => s.status === 'Built' || s.status === 'Live').length;
      }

      let targetDir = '';
      let targetMeta = null;
      const nowMs = Date.now();

      // 1. Prefer site actively In Progress ONLY if started/updated within the last 10 minutes
      const inProg = sites.find((s) => {
        if (s.status !== 'In Progress') return false;
        const started = s.startedAt ? Date.parse(s.startedAt) : 0;
        return started > 0 && (nowMs - started) < 600_000;
      });
      if (inProg) {
        const cand = `${String(inProg.id).padStart(3, '0')}-${inProg.slug}`;
        const idx = path.join(AUTOPILOT_BUILDS_DIR, cand, 'index.html');
        if (fs.existsSync(idx)) {
          targetDir = cand;
          targetMeta = inProg;
        }
      }

      // 2. Otherwise rotate a LIVE showcase carousel across shipped non-WebGL-only sites every 38s
      if (!targetDir && fs.existsSync(AUTOPILOT_BUILDS_DIR)) {
        const builtDirs = [];
        for (const name of fs.readdirSync(AUTOPILOT_BUILDS_DIR)) {
          if (!/^[a-zA-Z0-9._-]+$/.test(name)) continue;
          const idx = path.join(AUTOPILOT_BUILDS_DIR, name, 'index.html');
          try {
            const st = fs.statSync(idx);
            if (!st.isFile() || st.size < 1500) continue;
            const idNum = parseInt(name.split('-')[0], 10);
            const meta = sites.find((s) => Number(s.id) === idNum) || null;
            if (meta && WEBGL_HEAVY_SLUGS.has(meta.slug)) continue;
            builtDirs.push({ name, mtimeMs: st.mtimeMs, size: st.size, meta });
          } catch {}
        }
        if (builtDirs.length) {
          // Focus on the newest 18 shipped sites in rotation so viewers always see fresh builds
          builtDirs.sort((a, b) => b.mtimeMs - a.mtimeMs);
          const pool = builtDirs.slice(0, 18);
          if (!lastCarouselFlip || (nowMs - lastCarouselFlip) >= 38_000) {
            carouselIdx = (carouselIdx + 1) % pool.length;
            lastCarouselFlip = nowMs;
          }
          const pick = pool[carouselIdx % pool.length];
          targetDir = pick.name;
          targetMeta = pick.meta;
        }
      }

      if (!targetDir) {
        devPreview.updatedAt = Date.now();
        return devPreview;
      }

      const idxPath = path.join(AUTOPILOT_BUILDS_DIR, targetDir, 'index.html');
      const st = fs.statSync(idxPath);
      const changed = (targetDir !== devPreview.dirName) || (st.size !== devPreview.sizeBytes) || (Math.floor(st.mtimeMs) !== Math.floor(devPreview.lastMtimeMs));

      if (changed) {
        const prevSize = targetDir === devPreview.dirName ? devPreview.sizeBytes : 0;
        const prevLines = targetDir === devPreview.dirName ? devPreview.lineCount : 0;
        const newLines = countFileLines(idxPath);
        devPreview.dirName = targetDir;
        devPreview.sizeBytes = st.size;
        devPreview.lineCount = newLines;
        devPreview.deltaBytes = prevSize > 0 ? st.size - prevSize : st.size;
        devPreview.deltaLines = prevLines > 0 ? newLines - prevLines : newLines;
        devPreview.lastMtimeMs = st.mtimeMs;
        devPreview.lastChangeAt = Date.now();
        devPreview.tailLines = safeTailLines(idxPath);
        devPreview.seq += 1;
      }

      if (targetMeta) {
        devPreview.siteId = Number(targetMeta.id || 0);
        devPreview.name = String(targetMeta.name || targetDir);
        devPreview.day = Number(targetMeta.day || 0);
        devPreview.category = String(targetMeta.category || '');
        devPreview.host = String(targetMeta.host || '');
        devPreview.status = String(targetMeta.status || 'Built');
        devPreview.model = String(targetMeta.builtModel || 'gemini-helium-medium');
        devPreview.plannedUrl = String(targetMeta.liveUrl || targetMeta.plannedUrl || '');
        devPreview.liveUrl = String(targetMeta.liveUrl || targetMeta.plannedUrl || '');
      } else if (!devPreview.name) {
        devPreview.name = targetDir;
      }
      const nextSite = sites.find((s) => s.status === 'Planned');
      devPreview.nextUp = nextSite
        ? { id: Number(nextSite.id), name: String(nextSite.name), day: Number(nextSite.day), category: String(nextSite.category || '') }
        : null;
      devPreview.qrUrl = devPreview.liveUrl
        ? `/api/qr.svg?text=${encodeURIComponent(devPreview.liveUrl)}`
        : '';

      devPreview.updatedAt = Date.now();
      if ((changed || forceBroadcast) && sseClients.size) {
        broadcastEvent({ type: 'dev_preview', preview: getDevPreviewPayload() });
      }
    } catch {}
    return devPreview;
  }

  function getDevPreviewPayload() {
    const ageSec = devPreview.lastChangeAt > 0 ? Math.max(0, Math.round((Date.now() - devPreview.lastChangeAt) / 1000)) : 99999;
    return {
      ...devPreview,
      ageSec,
      isBuilding: devPreview.status === 'In Progress' || ageSec < 30,
      iframeUrl: devPreview.dirName ? `/api/dev-preview/site/${encodeURIComponent(devPreview.dirName)}/?v=${devPreview.seq}` : '',
    };
  }

  scanDevPreview(false);
  if (process.env.STREAM_SKIP_PROBES !== '1') {
    const devPreviewTimer = setInterval(() => scanDevPreview(false), 2500);
    devPreviewTimer.unref();
  }

  // <250ms Real-Time Narration -> Spatial Pop-Up Window SSE Cue Bus
  let lastAudioSig = '';
  let lastAudioPushAt = 0;
  const audioCuePoller = setInterval(() => {
    if (!sseClients.size) return;
    const raw = readJsonSafe(AUDIO_STATE_FILE, null);
    if (!raw) return;
    const speaking = Boolean(raw.host?.speaking);
    const sig = `${speaking}|${raw.host?.speaker || ''}|${raw.cue?.window || ''}|${raw.cue?.camera || ''}|${raw.host?.line || ''}|${raw.track?.index || 0}`;
    const now = Date.now();
    if (sig !== lastAudioSig || (speaking && now - lastAudioPushAt >= 320)) {
      lastAudioSig = sig;
      lastAudioPushAt = now;
      broadcastEvent({
        type: 'audio_cue',
        engineVersion: raw.engineVersion || '2.2.0',
        host: raw.host || null,
        cue: raw.cue || null,
        track: raw.track || null,
      });
    }
  }, 220);
  audioCuePoller.unref();

  // Live Broadcast Showrunner: periodically triggers live Zoth Cursorz x Muse Phone Cam voice callouts
  // and dynamic ship chyrons without ever touching FFmpeg RTMP!
  let phoneSpotlightSeq = 0;
  let chyronRotIdx = 0;
  if (process.env.STREAM_SKIP_PROBES !== '1') {
    const phoneShowrunner = setInterval(() => {
      try {
        const pf = getPhoneFeed();
        if (!pf.online || !pf.phoneLive || !pf.activePhone) return;
        const adSt = ads.getState();
        if (adSt.activeBreak) return;
        const ap = pf.activePhone;
        const dev = ap.label || ap.device_id || 'Android Fleet Phone';
        const lane = (ap.lane || 'autonomous').replace(/-/g, ' ');
        const museTag = ap.museStatus || ap.driverAction || 'scanning live interface';
        const hostAgents = ['1nc0gn30', 'athena', 'mercury', 'aether', 'chronos', 'kitsune'];
        const holder = hostAgents[phoneSpotlightSeq % hostAgents.length];
        phoneSpotlightSeq++;
        broadcastEvent({ type: 'world_event', event: 'cursorz_phone_cam', payload: { holder, deviceId: ap.device_id || '' } });
        const rawAud = readJsonSafe(AUDIO_STATE_FILE, null);
        if (!rawAud?.host?.speaking) {
          const sp = phoneSpotlightSeq % 2 === 0 ? 'ghostbyte' : '1nc0gn30';
          const text = sp === 'ghostbyte'
            ? `Zooming in on ${holder} holding our live ${dev} screen right now — Zoth Cursorz and Muse Vision Scout are orchestrating the ${lane} swarm, currently ${museTag}, with ${pf.totalCompleted || 0} completed targets.`
            : `Live phone check-in inside World of Zoth! Watch ${dev} running our tri-cursor Muse and Hermes mobile swarm on the ${lane} lane — real live touch orchestration happening right on camera.`;
          writeJsonAtomic(CMD_FILE, {
            ts: Date.now(),
            action: 'say',
            speaker: sp,
            text: text.slice(0, 315),
            cue: { window: 'phone', camera: 'phone_cam', characters: [sp, holder, 'ghostbyte'], highlight: ap.device_id || '', worldEvent: 'cursorz_phone_cam' },
          });
        }
      } catch {}
    }, 195000);
    phoneShowrunner.unref();

    const chyronShowrunner = setInterval(() => {
      try {
        const curAlert = readJsonSafe(ALERT_FILE, null);
        if (curAlert && curAlert.expiresAt && curAlert.expiresAt > Date.now()) return;
        const adSt = ads.getState();
        if (adSt.activeBreak || adSt.activeBanner) return;
        const presets = getChyronPresets();
        if (!presets.length) return;
        const pick = presets[chyronRotIdx % presets.length];
        chyronRotIdx++;
        const now = Date.now();
        const dur = Math.max(14, Math.min(25, Number(pick.durationSec || 20)));
        const payload = {
          kind: 'SHOWRUNNER',
          badge: pick.badge || 'LIVE SPOTLIGHT',
          title: pick.title,
          detail: pick.detail || '',
          style: VALID_ALERT_STYLES.includes(pick.style) ? pick.style : 'gold',
          ts: now,
          expiresAt: now + dur * 1000,
        };
        writeJsonAtomic(ALERT_FILE, payload);
        broadcastEvent({ type: 'alert', alert: payload });
      } catch {}
    }, 390000);
    chyronShowrunner.unref();
  }

  const srv = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);

    if (url.pathname === '/favicon.ico' || url.pathname === '/icon.svg') {
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' });
      return res.end(PWA_ICON_SVG);
    }

    if (url.pathname === '/manifest.json') {
      res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' });
      return res.end(JSON.stringify(PWA_MANIFEST));
    }

    if (url.pathname === '/health') {
      return sendJson(res, 200, {
        ok: true,
        version: HUD_VERSION,
        port: PORT,
        reloadNonce,
        sseClients: sseClients.size,
        rundownActive: rundown.getState().active,
        pipeline: getPipelineStatus(),
      });
    }

    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(HUD_HTML);
    }

    if (url.pathname === '/studio' || url.pathname === '/control') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(STUDIO_HTML);
    }

    if (url.pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      res.write(`data: ${JSON.stringify({ type: 'hello', version: HUD_VERSION, ts: Date.now() })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (url.pathname === '/api/telemetry') {
      return sendJson(res, 200, {
        ...getLiveTelemetry(reloadNonce),
        rundown: rundown.getState(),
        ads: ads.getState(),
      });
    }

    if (url.pathname === '/api/qr.svg') {
      const text = url.searchParams.get('text') || 'https://nullai.tech';
      const svg = ads.renderQrSvg(text.slice(0, 100));
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' });
      return res.end(svg);
    }

    if (url.pathname === '/api/art') {
      return sendJson(res, 200, { ok: true, state: getArtState(), gallery: getArtGallery() });
    }

    if (url.pathname === '/api/world') {
      return sendJson(res, 200, {
        ok: true,
        state: getWorldState(),
        cameras: VALID_CAMERAS,
        characters: VALID_CHARACTERS,
        popupModes: VALID_POPUP_MODES,
        atmospheres: VALID_ATMOSPHERES,
        events: VALID_WORLD_EVENTS,
        colabForge: getColabForgeManifest(),
      });
    }

    if (url.pathname === '/api/ads') {
      return sendJson(res, 200, { ok: true, ...ads.getState() });
    }

    if (url.pathname === '/api/voice') {
      return sendJson(res, 200, { ok: true, config: getVoiceConfig(), catalog: VOICE_CATALOG });
    }

    if (url.pathname === '/api/rundown') {
      return sendJson(res, 200, { ok: true, ...rundown.getState() });
    }

    if (url.pathname === '/api/presets') {
      return sendJson(res, 200, { ok: true, presets: getChyronPresets() });
    }

    if (url.pathname === '/api/playlist') {
      return sendJson(res, 200, getMusicPlaylist());
    }

    if (url.pathname === '/api/logs') {
      return sendJson(res, 200, { ok: true, ...getBroadcastLogs() });
    }

    if (url.pathname === '/api/phone-feed' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, ...getPhoneFeed() });
    }

    if ((url.pathname === '/api/phone-feed/frame.jpg' || url.pathname.startsWith('/api/phone-feed/frame/')) && req.method === 'GET') {
      let fname = 'latest.jpg';
      if (url.pathname.startsWith('/api/phone-feed/frame/')) {
        const rawDev = path.basename(decodeURIComponent(url.pathname.slice('/api/phone-feed/frame/'.length))).replace(/\.jpg$/i, '');
        const safeDev = rawDev.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48);
        if (safeDev) fname = `${safeDev}.jpg`;
      }
      const targetPath = path.resolve(PHONE_FRAME_DIR, fname);
      const fallbackPath = path.resolve(PHONE_FRAME_DIR, 'latest.jpg');
      const servePath = (targetPath.startsWith(path.resolve(PHONE_FRAME_DIR)) && fs.existsSync(targetPath))
        ? targetPath
        : (fs.existsSync(fallbackPath) ? fallbackPath : null);
      if (!servePath) {
        res.writeHead(404);
        return res.end('Phone frame unavailable');
      }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' });
      return fs.createReadStream(servePath).pipe(res);
    }

    if (url.pathname === '/api/phone-feed/push' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req, 780000);
        const prev = readJsonSafe(PHONE_FEED_FILE, {}) || {};
        let frameSeq = Number(prev.frameSeq || 0);
        if (!fs.existsSync(PHONE_FRAME_DIR)) fs.mkdirSync(PHONE_FRAME_DIR, { recursive: true });
        const rawB64 = typeof body.imageBase64 === 'string' ? body.imageBase64.replace(/^data:image\/[a-z]+;base64,/i, '').trim() : '';
        if (rawB64) {
          const buf = Buffer.from(rawB64, 'base64');
          if (buf.length < 100 || buf.length > 520000) {
            return sendJson(res, 400, { ok: false, error: 'Invalid frame image size' });
          }
          frameSeq++;
          const tmpLatest = path.join(PHONE_FRAME_DIR, `latest.tmp-${process.pid}-${Date.now()}`);
          fs.writeFileSync(tmpLatest, buf);
          fs.renameSync(tmpLatest, path.join(PHONE_FRAME_DIR, 'latest.jpg'));
          const safeId = String(body.activePhone?.device_id || '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48);
          if (safeId) {
            const tmpDev = path.join(PHONE_FRAME_DIR, `${safeId}.tmp-${process.pid}-${Date.now()}`);
            fs.writeFileSync(tmpDev, buf);
            fs.renameSync(tmpDev, path.join(PHONE_FRAME_DIR, `${safeId}.jpg`));
          }
        }
        const apIn = body.activePhone && typeof body.activePhone === 'object' ? body.activePhone : (prev.activePhone || null);
        const activePhone = apIn ? {
          device_id: String(apIn.device_id || 'pixel-10').slice(0, 48),
          label: String(apIn.label || apIn.device_id || 'Android Phone').slice(0, 48),
          lane: String(apIn.lane || apIn.active_lane || 'autonomous').slice(0, 32),
          pair: String(apIn.pair || apIn.leased_pair || '').slice(0, 48),
          app: String(apIn.app || 'Chrome').slice(0, 40),
          window: String(apIn.window || '').slice(0, 88),
          step: String(apIn.step || '').slice(0, 24),
          museStatus: String(apIn.museStatus || '').slice(0, 56),
          museHint: String(apIn.museHint || '').slice(0, 140),
          museFocusX: Number.isFinite(Number(apIn.museFocusX)) ? Math.max(0, Math.min(1000, Math.round(Number(apIn.museFocusX)))) : 500,
          museFocusY: Number.isFinite(Number(apIn.museFocusY)) ? Math.max(0, Math.min(1000, Math.round(Number(apIn.museFocusY)))) : 500,
          driverThought: String(apIn.driverThought || '').slice(0, 160),
          driverAction: String(apIn.driverAction || '').slice(0, 56),
          strategistDirective: String(apIn.strategistDirective || '').slice(0, 140),
          completions: Number(apIn.completions || 0),
          chatRuns: Number(apIn.chatRuns || apIn.chat_runs || 0),
          capturedAt: Number(apIn.capturedAt || Date.now()),
        } : null;
        const phones = Array.isArray(body.phones)
          ? body.phones.slice(0, 8).map((p) => ({
              device_id: String(p.device_id || '').slice(0, 48),
              label: String(p.label || p.device_id || '').slice(0, 48),
              state: String(p.state || 'idle').slice(0, 16),
              active_lane: String(p.active_lane || '').slice(0, 32),
              leased_pair: String(p.leased_pair || '').slice(0, 48),
              completions: Number(p.completions || 0),
              chat_runs: Number(p.chat_runs || 0),
              last_seen_ago_sec: Number(p.last_seen_ago_sec || 0),
            }))
          : (prev.phones || []);
        const payload = {
          frameSeq,
          totalCompleted: Number(body.totalCompleted ?? prev.totalCompleted ?? 0),
          totalPending: Number(body.totalPending ?? prev.totalPending ?? 0),
          activePhonesCount: Number(body.activePhonesCount ?? prev.activePhonesCount ?? phones.filter((p) => p.state === 'active').length),
          phonesCount: Number(body.phonesCount ?? phones.length),
          phones,
          activePhone,
          updatedAt: Date.now(),
        };
        writeJsonAtomic(PHONE_FEED_FILE, payload);
        if (rawB64) {
          broadcastEvent({ type: 'phone_feed', frameSeq, activePhone });
        }
        return sendJson(res, 200, { ok: true, frameSeq, hasFrame: fs.existsSync(path.join(PHONE_FRAME_DIR, 'latest.jpg')), updatedAt: payload.updatedAt });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/audio') {
      const fallback = {
        track: { title: 'Midnight Sovereign', genre: 'Lo-Fi Chillhop', bpm: 84, progress: 0.1, index: 1, total: 12 },
        host: {
          speaking: false,
          speaker: null,
          displayName: '1NC0GN30 × GHOSTBYTE',
          role: 'Live Co-Hosts',
          line: 'Live from the 24/7 Sovereign VPS — 1nc0gn30 & GhostByte presenting autonomous engineering.',
          level: 0,
          recent: [],
        },
      };
      return sendJson(res, 200, readJsonSafe(AUDIO_STATE_FILE, fallback) || fallback);
    }

    if (url.pathname === '/api/control/scene' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const mode = String(body.mode || 'auto').toLowerCase();
        if (!['auto', ...VALID_SCENES].includes(mode)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid scene mode' });
        }
        const cycleSec = Math.max(8, Math.min(120, Math.round(Number(body.cycleSec || 20))));
        const payload = { mode, cycleSec, ts: Date.now() };
        writeJsonAtomic(SCENE_FILE, payload);
        broadcastEvent({ type: 'scene', ...payload });
        return sendJson(res, 200, { ok: true, ...payload });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/pbr' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const slug = body.slug ? String(body.slug).trim().toLowerCase().slice(0, 64) : null;
        if (!slug) {
          try { if (fs.existsSync(PBR_PIN_FILE)) fs.unlinkSync(PBR_PIN_FILE); } catch {}
          broadcastEvent({ type: 'pbr', slug: null });
          return sendJson(res, 200, { ok: true, slug: null });
        }
        const payload = { slug, ts: Date.now() };
        writeJsonAtomic(PBR_PIN_FILE, payload);
        broadcastEvent({ type: 'pbr', ...payload });
        return sendJson(res, 200, { ok: true, ...payload });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/alert' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        if (body.action === 'clear') {
          try { if (fs.existsSync(ALERT_FILE)) fs.unlinkSync(ALERT_FILE); } catch {}
          broadcastEvent({ type: 'alert', cleared: true });
          return sendJson(res, 200, { ok: true, cleared: true });
        }
        const title = String(body.title || '').trim().slice(0, 96);
        if (!title) return sendJson(res, 400, { ok: false, error: 'Title required' });
        const badge = String(body.badge || 'BREAKING SHIP').trim().slice(0, 28) || 'BREAKING SHIP';
        const detail = String(body.detail || '').trim().slice(0, 120);
        const style = VALID_ALERT_STYLES.includes(body.style) ? body.style : 'gold';
        const dur = Math.max(5, Math.min(180, Number(body.durationSec || 25)));
        const now = Date.now();
        const payload = { kind: 'DIRECTOR', badge, title, detail, style, ts: now, expiresAt: now + dur * 1000 };
        writeJsonAtomic(ALERT_FILE, payload);
        broadcastEvent({ type: 'alert', alert: payload });
        return sendJson(res, 200, { ok: true, alert: payload });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/ticker' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const text = String(body.text || '').trim().slice(0, 260);
        if (!text) {
          try { if (fs.existsSync(TICKER_FILE)) fs.unlinkSync(TICKER_FILE); } catch {}
          broadcastEvent({ type: 'ticker', text: '' });
          return sendJson(res, 200, { ok: true, text: '' });
        }
        const payload = { text, ts: Date.now() };
        writeJsonAtomic(TICKER_FILE, payload);
        broadcastEvent({ type: 'ticker', ...payload });
        return sendJson(res, 200, { ok: true, ...payload });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/ecosystem' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        if (body.reset) {
          try { if (fs.existsSync(ECOSYSTEM_FILE)) fs.unlinkSync(ECOSYSTEM_FILE); } catch {}
          broadcastEvent({ type: 'ecosystem', reset: true });
          return sendJson(res, 200, { ok: true, reset: true });
        }
        if (!Array.isArray(body.apps) || !body.apps.length) {
          return sendJson(res, 400, { ok: false, error: 'apps array required' });
        }
        const apps = body.apps.slice(0, 8).map((a) => ({
          name: String(a.name || 'App').slice(0, 36),
          version: String(a.version || 'v1.0').slice(0, 16),
          platform: String(a.platform || 'APP').slice(0, 24),
          detail: String(a.detail || '').slice(0, 56),
          status: String(a.status || 'LIVE').slice(0, 14),
          accent: ['gold', 'cyan', 'em'].includes(a.accent) ? a.accent : 'gold',
        }));
        writeJsonAtomic(ECOSYSTEM_FILE, { apps, ts: Date.now() });
        broadcastEvent({ type: 'ecosystem', count: apps.length });
        return sendJson(res, 200, { ok: true, apps });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/audio' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const action = String(body.action || '').toLowerCase();
        if (action === 'skip') {
          const payload = { ts: Date.now(), action: 'skip' };
          writeJsonAtomic(CMD_FILE, payload);
          broadcastEvent({ type: 'audio', action: 'skip' });
          return sendJson(res, 200, { ok: true, ...payload });
        }
        if (action === 'track') {
          const index = Math.max(1, Math.min(24, Math.round(Number(body.index || 1))));
          const payload = { ts: Date.now(), action: 'track', index };
          writeJsonAtomic(CMD_FILE, payload);
          broadcastEvent({ type: 'audio', action: 'track', index });
          return sendJson(res, 200, { ok: true, ...payload });
        }
        if (action === 'say') {
          const rawSp = String(body.speaker || '1nc0gn30');
          const speaker = ['1nc0gn30', 'ghostbyte', 'announcer'].includes(rawSp) ? rawSp : '1nc0gn30';
          const stinger = ['ad_stinger', 'breaking_chime'].includes(body.stinger) ? body.stinger : undefined;
          const text = String(body.text || '').trim().slice(0, 320);
          if (!text) return sendJson(res, 400, { ok: false, error: 'Text required' });
          const payload = { ts: Date.now(), action: 'say', speaker, text, ...(stinger ? { stinger } : {}) };
          writeJsonAtomic(CMD_FILE, payload);
          broadcastEvent({ type: 'audio', action: 'say', speaker });
          return sendJson(res, 200, { ok: true, ...payload });
        }
        return sendJson(res, 400, { ok: false, error: 'Invalid audio action' });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/reload' && req.method === 'POST') {
      reloadNonce++;
      broadcastEvent({ type: 'reload', reloadNonce, hudVersion: HUD_VERSION });
      return sendJson(res, 200, { ok: true, reloadNonce, hudVersion: HUD_VERSION });
    }

    if (url.pathname === '/api/control/art' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const cur = getArtState();
        const mode = body.mode ? String(body.mode).toLowerCase() : cur.mode;
        if (!VALID_ART_MODES.includes(mode)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid art mode' });
        }
        const next = {
          mode,
          pieceId: body.pieceId === undefined ? cur.pieceId : (body.pieceId ? String(body.pieceId).slice(0, 64) : null),
          fullscreen: body.fullscreen === undefined ? cur.fullscreen : Boolean(body.fullscreen),
          ditherOverlay: body.ditherOverlay === undefined ? cur.ditherOverlay : Boolean(body.ditherOverlay),
          rotateSec: body.rotateSec === undefined ? cur.rotateSec : Math.max(8, Math.min(120, Math.round(Number(body.rotateSec) || 18))),
          ts: Date.now(),
        };
        writeJsonAtomic(ART_STATE_FILE, next);
        broadcastEvent({ type: 'art', ...next });
        return sendJson(res, 200, { ok: true, state: next });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/world' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const cur = getWorldState();
        const camera = body.camera !== undefined ? String(body.camera).toLowerCase() : cur.camera;
        if (!VALID_CAMERAS.includes(camera)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid camera preset' });
        }
        const popupMode = body.popupMode !== undefined ? String(body.popupMode).toLowerCase() : cur.popupMode;
        if (!VALID_POPUP_MODES.includes(popupMode)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid popupMode' });
        }
        let focusChar = cur.focusChar;
        if (body.focusChar !== undefined) {
          if (!body.focusChar || body.focusChar === 'auto') focusChar = null;
          else if (VALID_CHARACTERS.includes(String(body.focusChar).toLowerCase())) focusChar = String(body.focusChar).toLowerCase();
          else return sendJson(res, 400, { ok: false, error: 'Invalid character id' });
        }
        let popupPinned = cur.popupPinned;
        if (body.popupPinned !== undefined) {
          if (!body.popupPinned || body.popupPinned === 'auto' || body.popupPinned === 'none') popupPinned = null;
          else if (VALID_SCENES.includes(String(body.popupPinned).toLowerCase())) popupPinned = String(body.popupPinned).toLowerCase();
          else return sendJson(res, 400, { ok: false, error: 'Invalid popupPinned scene' });
        }
        const atmosphere = body.atmosphere !== undefined ? String(body.atmosphere).toLowerCase() : cur.atmosphere;
        if (!VALID_ATMOSPHERES.includes(atmosphere)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid atmosphere preset' });
        }
        const worldEvent = body.event ? String(body.event).toLowerCase() : null;
        if (worldEvent && !VALID_WORLD_EVENTS.includes(worldEvent)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid world event' });
        }
        const next = {
          camera,
          focusChar,
          popupMode,
          popupPinned,
          atmosphere,
          showBadges: body.showBadges === undefined ? cur.showBadges : Boolean(body.showBadges),
          dwellSec: body.dwellSec === undefined ? cur.dwellSec : Math.max(2, Math.min(20, Math.round(Number(body.dwellSec) || 5))),
          ts: Date.now(),
        };
        writeJsonAtomic(WORLD_STATE_FILE, next);
        broadcastEvent({ type: 'world', ...next, celebrate: Boolean(body.celebrate), event: worldEvent });
        return sendJson(res, 200, { ok: true, state: next, ...(worldEvent ? { event: worldEvent } : {}) });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/world/event' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const event = String(body.event || '').toLowerCase();
        if (!VALID_WORLD_EVENTS.includes(event)) {
          return sendJson(res, 400, { ok: false, error: `Invalid world event. Valid: ${VALID_WORLD_EVENTS.join(', ')}` });
        }
        const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};
        broadcastEvent({ type: 'world_event', event, payload });
        return sendJson(res, 200, { ok: true, event, payload, ts: Date.now() });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/ads' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const act = String(body.action || 'upsert').toLowerCase();
        if (act === 'reset') return sendJson(res, 200, { ok: true, ...ads.resetDefaults() });
        if (act === 'config') return sendJson(res, 200, { ok: true, ...ads.updateConfig(body) });
        if (act === 'toggle') return sendJson(res, 200, { ok: true, ad: ads.toggleAd(body.id, body.active) });
        if (act === 'delete') { ads.deleteAd(body.id); return sendJson(res, 200, { ok: true }); }
        if (act === 'impression') { ads.recordImpression(body.id); return sendJson(res, 200, { ok: true }); }
        return sendJson(res, 200, { ok: true, ad: ads.upsertAd(body) });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/ad-banner' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const out = ads.triggerBanner(body);
        return sendJson(res, 200, { ok: true, activeBanner: out });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/ad-break' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const out = ads.triggerBreak(body);
        return sendJson(res, 200, { ok: true, activeBreak: out });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/voice' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const cur = getVoiceConfig();
        if (body.musicGain !== undefined) cur.musicGain = Math.max(0.05, Math.min(0.95, Number(body.musicGain)));
        if (body.duckGain !== undefined) cur.duckGain = Math.max(0.04, Math.min(0.50, Number(body.duckGain)));
        if (body.voiceGain !== undefined) cur.voiceGain = Math.max(0.40, Math.min(1.20, Number(body.voiceGain)));
        if (body.banterIntervalSec !== undefined) cur.banterIntervalSec = Math.max(14, Math.min(90, Math.round(Number(body.banterIntervalSec))));
        if (typeof body.stingersEnabled === 'boolean') cur.stingersEnabled = body.stingersEnabled;
        if (body.personas && typeof body.personas === 'object') {
          for (const sp of ['1nc0gn30', 'ghostbyte', 'announcer']) {
            const p = body.personas[sp];
            if (p && typeof p === 'object') {
              if (p.voice) cur.personas[sp].voice = String(p.voice).slice(0, 64);
              if (p.rate) cur.personas[sp].rate = String(p.rate).slice(0, 10);
              if (p.pitch) cur.personas[sp].pitch = String(p.pitch).slice(0, 10);
              if (['velvet_cohost', 'broadcast_warm', 'cinema_deep', 'crisp_studio', 'natural_clean'].includes(p.dsp)) {
                cur.personas[sp].dsp = p.dsp;
              }
            }
          }
        }
        writeJsonAtomic(VOICE_CFG_FILE, { ...cur, updatedAt: Date.now() });
        broadcastEvent({ type: 'voice', config: cur });
        return sendJson(res, 200, { ok: true, config: cur });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/voice/preview' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const sp = ['1nc0gn30', 'ghostbyte', 'announcer'].includes(body.speaker) ? body.speaker : '1nc0gn30';
        const text = String(body.text || '').trim().slice(0, 240);
        if (!text) return sendJson(res, 400, { ok: false, error: 'Text required for voice preview' });
        const outWav = `/tmp/zoth-voice-preview-${process.pid}-${Date.now()}.wav`;
        const args = [
          VOICE_MASTER_PY,
          sp,
          outWav,
          body.voice ? String(body.voice).slice(0, 64) : '-',
          body.rate ? String(body.rate).slice(0, 10) : '-',
          body.pitch ? String(body.pitch).slice(0, 10) : '-',
          body.dsp ? String(body.dsp).slice(0, 24) : '-',
        ];
        return new Promise((resolve) => {
          const child = execFile(AUDIO_PY_BIN, args, { timeout: 28000 }, (err) => {
            if (err || !fs.existsSync(outWav)) {
              try { fs.unlinkSync(outWav); } catch {}
              sendJson(res, 500, { ok: false, error: 'Voice preview synthesis failed' });
              return resolve();
            }
            const wavBuf = fs.readFileSync(outWav);
            try { fs.unlinkSync(outWav); } catch {}
            res.writeHead(200, { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' });
            res.end(wavBuf);
            resolve();
          });
          child.stdin.write(text);
          child.stdin.end();
        });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/rundown' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const action = String(body.action || 'start').toLowerCase();
        if (action === 'stop') {
          return sendJson(res, 200, { ok: true, ...rundown.stop(body.restoreAuto !== false) });
        }
        if (action === 'next') {
          return sendJson(res, 200, { ok: true, ...rundown.next() });
        }
        if (action === 'start') {
          return sendJson(res, 200, { ok: true, ...rundown.start(body) });
        }
        return sendJson(res, 400, { ok: false, error: 'Invalid rundown action' });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/presets' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        if (body.reset) {
          try { if (fs.existsSync(PRESETS_FILE)) fs.unlinkSync(PRESETS_FILE); } catch {}
          broadcastEvent({ type: 'presets', reset: true });
          return sendJson(res, 200, { ok: true, presets: getChyronPresets() });
        }
        const cur = getChyronPresets().slice();
        if (body.action === 'delete' && body.id) {
          const next = cur.filter((p) => p.id !== body.id);
          writeJsonAtomic(PRESETS_FILE, { presets: next, ts: Date.now() });
          broadcastEvent({ type: 'presets' });
          return sendJson(res, 200, { ok: true, presets: next });
        }
        const title = String(body.title || '').trim().slice(0, 96);
        if (!title) return sendJson(res, 400, { ok: false, error: 'Title required' });
        const item = {
          id: String(body.id || `preset-${Date.now().toString(36)}`).slice(0, 32),
          badge: String(body.badge || 'BREAKING SHIP').trim().slice(0, 28),
          title,
          detail: String(body.detail || '').trim().slice(0, 120),
          style: VALID_ALERT_STYLES.includes(body.style) ? body.style : 'gold',
          durationSec: Math.max(5, Math.min(180, Number(body.durationSec || 25))),
        };
        const next = [item, ...cur.filter((p) => p.id !== item.id)].slice(0, 12);
        writeJsonAtomic(PRESETS_FILE, { presets: next, ts: Date.now() });
        broadcastEvent({ type: 'presets' });
        return sendJson(res, 200, { ok: true, preset: item, presets: next });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/control/macro' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const macro = String(body.macro || '').toLowerCase();
        const now = Date.now();
        if (macro === 'return_auto') {
          writeJsonAtomic(SCENE_FILE, { mode: 'auto', cycleSec: 20, ts: now });
          try { if (fs.existsSync(ALERT_FILE)) fs.unlinkSync(ALERT_FILE); } catch {}
          try { if (fs.existsSync(PBR_PIN_FILE)) fs.unlinkSync(PBR_PIN_FILE); } catch {}
          broadcastEvent({ type: 'scene', mode: 'auto', cycleSec: 20, macro });
          return sendJson(res, 200, { ok: true, macro, mode: 'auto' });
        }
        const PRESETS = {
          ship_spotlight: {
            mode: 'ecosystem',
            alert: { badge: 'SHIP SPOTLIGHT', title: 'SOVEREIGN APPS & QUEST 3S VR ONLINE', detail: 'Held v3.3 · World of Zoth VR · Tailscale App Hub', style: 'gold', dur: 28 },
          },
          pbr_showcase: {
            mode: 'bridge',
            alert: { badge: 'GPU FORGE', title: 'TESLA T4 CUDA · QUEST 3S PBR SHOWCASE', detail: '16 Unique 1024×1024 Normal-Mapped Material Packs', style: 'cyan', dur: 25 },
          },
          empire_green: {
            mode: 'empire',
            alert: { badge: 'ALL GREEN', title: '8 PRODUCTION ENDPOINTS · HTTP 200', detail: 'SSL Certificates, JSON-LD & SEO/AEO Verified', style: 'em', dur: 25 },
          },
          velocity_pulse: {
            mode: 'velocity',
            alert: { badge: '24/7 OPS', title: 'AUTONOMOUS FLEET VELOCITY CHECK', detail: '12 Active Tracks · CI Auto-Healer 0 Failing · PR Auditor Live', style: 'gold', dur: 25 },
          },
        };
        const spec = PRESETS[macro];
        if (!spec) return sendJson(res, 400, { ok: false, error: 'Unknown macro' });
        writeJsonAtomic(SCENE_FILE, { mode: spec.mode, cycleSec: 20, ts: now });
        writeJsonAtomic(ALERT_FILE, {
          kind: 'MACRO',
          badge: spec.alert.badge,
          title: spec.alert.title,
          detail: spec.alert.detail,
          style: spec.alert.style,
          ts: now,
          expiresAt: now + spec.alert.dur * 1000,
        });
        broadcastEvent({ type: 'scene', mode: spec.mode, macro });
        return sendJson(res, 200, { ok: true, macro, mode: spec.mode, alert: spec.alert });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname === '/api/snapshot.png') {
      const now = Date.now();
      const isDownload = url.searchParams.get('download') === '1';
      const serveSnap = () => {
        if (!fs.existsSync(SNAPSHOT_FILE)) {
          res.writeHead(404);
          return res.end('Snapshot unavailable');
        }
        const headers = {
          'Content-Type': 'image/png',
          'Cache-Control': 'no-store',
        };
        if (isDownload) {
          headers['Content-Disposition'] = `attachment; filename="zoth-vps-stream-${Date.now()}.png"`;
        }
        res.writeHead(200, headers);
        fs.createReadStream(SNAPSHOT_FILE).pipe(res);
      };
      if (now - lastSnapAt < 2000 && fs.existsSync(SNAPSHOT_FILE)) {
        return serveSnap();
      }
      return execFile('ffmpeg', [
        '-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0',
        '-video_size', '1280x720', '-i', `${STREAM_DISPLAY}.0`, '-frames:v', '1', SNAPSHOT_FILE,
      ], { timeout: 3000 }, (err) => {
        if (!err) lastSnapAt = Date.now();
        serveSnap();
      });
    }

    if (url.pathname.startsWith('/fonts/')) {
      const rel = path.basename(decodeURIComponent(url.pathname.slice('/fonts/'.length)));
      const full = path.resolve(FONTS_DIR, rel);
      if (!full.startsWith(FONTS_DIR) || !fs.existsSync(full) || !full.endsWith('.woff2')) {
        res.writeHead(404);
        return res.end('Font not found');
      }
      res.writeHead(200, {
        'Content-Type': 'font/woff2',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      return fs.createReadStream(full).pipe(res);
    }

    if (url.pathname === '/world-engine.js') {
      if (!fs.existsSync(WORLD_ENGINE_JS)) {
        res.writeHead(404);
        return res.end('World engine not found');
      }
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
      return fs.createReadStream(WORLD_ENGINE_JS).pipe(res);
    }

    if (url.pathname.startsWith('/world-asset/')) {
      const rel = decodeURIComponent(url.pathname.slice('/world-asset/'.length)).replace(/\.\./g, '');
      const baseDir = fs.existsSync(WORLD_ASSETS_DIR) ? WORLD_ASSETS_DIR : LOCAL_WORLD_ASSETS_DIR;
      const full = path.resolve(baseDir, rel);
      if (!full.startsWith(path.resolve(baseDir)) || !fs.existsSync(full)) {
        res.writeHead(404);
        return res.end('World asset not found');
      }
      const ct = full.endsWith('.png')
        ? 'image/png'
        : (full.endsWith('.jpg') || full.endsWith('.jpeg'))
          ? 'image/jpeg'
          : full.endsWith('.webp')
            ? 'image/webp'
            : full.endsWith('.json')
              ? 'application/json; charset=utf-8'
              : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400' });
      return fs.createReadStream(full).pipe(res);
    }

    if (url.pathname === '/api/dev-preview' && req.method === 'GET') {
      scanDevPreview(false);
      return sendJson(res, 200, { ok: true, ...getDevPreviewPayload() });
    }

    if (url.pathname === '/api/dev-preview/push' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req, 32768);
        if (typeof body.enabled === 'boolean') devPreview.enabled = body.enabled;
        if (typeof body.status === 'string' && body.status.length <= 24) devPreview.status = body.status;
        if (typeof body.model === 'string' && body.model.length <= 64) devPreview.model = body.model;
        scanDevPreview(true);
        return sendJson(res, 200, { ok: true, ...getDevPreviewPayload() });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (url.pathname.startsWith('/api/dev-preview/site/')) {
      const rest = decodeURIComponent(url.pathname.slice('/api/dev-preview/site/'.length));
      const slash = rest.indexOf('/');
      const rawDir = slash === -1 ? rest : rest.slice(0, slash);
      const safeDir = rawDir.replace(/[^a-zA-Z0-9._-]/g, '');
      const rel = (slash === -1 ? '' : rest.slice(slash + 1)) || 'index.html';
      if (!safeDir) {
        res.writeHead(400);
        return res.end('Invalid site dir');
      }
      const rootDir = path.resolve(AUTOPILOT_BUILDS_DIR, safeDir);
      const target = path.resolve(rootDir, rel.replace(/^\/+/, ''));
      if (!target.startsWith(rootDir + path.sep) && target !== rootDir) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      const finalPath = fs.existsSync(target) && fs.statSync(target).isFile()
        ? target
        : path.join(rootDir, 'index.html');
      if (!fs.existsSync(finalPath)) {
        res.writeHead(404);
        return res.end('Preview not ready yet');
      }
      const ext = path.extname(finalPath).toLowerCase();
      const ct = ext === '.html' ? 'text/html; charset=utf-8'
        : ext === '.css' ? 'text/css; charset=utf-8'
        : ext === '.js' ? 'application/javascript; charset=utf-8'
        : ext === '.svg' ? 'image/svg+xml'
        : ext === '.png' ? 'image/png'
        : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
        : ext === '.json' ? 'application/json; charset=utf-8'
        : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'no-store' });
      return fs.createReadStream(finalPath).pipe(res);
    }

    if (url.pathname.startsWith('/social-asset/')) {
      const rel = path.basename(decodeURIComponent(url.pathname.slice('/social-asset/'.length)));
      const full = path.resolve(SOCIAL_MEDIA_DIR, rel);
      if (!full.startsWith(SOCIAL_MEDIA_DIR) || !fs.existsSync(full)) {
        res.writeHead(404);
        return res.end('Social asset not found');
      }
      const ext = path.extname(full).toLowerCase();
      const ct = ext === '.webp' ? 'image/webp'
        : ext === '.png' ? 'image/png'
        : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
        : ext === '.json' ? 'application/json; charset=utf-8'
        : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=3600' });
      return fs.createReadStream(full).pipe(res);
    }

    if (url.pathname.startsWith('/art-asset/')) {
      const rel = decodeURIComponent(url.pathname.slice('/art-asset/'.length)).replace(/\.\./g, '');
      const baseDir = fs.existsSync(ART_DIR) ? ART_DIR : LOCAL_ART_DIR;
      const full = path.resolve(baseDir, rel);
      if (!full.startsWith(path.resolve(baseDir)) || !fs.existsSync(full)) {
        res.writeHead(404);
        return res.end('Art asset not found');
      }
      const ct = full.endsWith('.webp') ? 'image/webp' : (full.endsWith('.png') ? 'image/png' : 'application/json');
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400' });
      return fs.createReadStream(full).pipe(res);
    }

    if (url.pathname.startsWith('/gpu-asset/')) {
      const rel = decodeURIComponent(url.pathname.slice('/gpu-asset/'.length)).replace(/\.\./g, '');
      const full = path.resolve(GPU_DIR, rel);
      if (!full.startsWith(GPU_DIR) || !fs.existsSync(full)) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ct = full.endsWith('.png') ? 'image/png' : 'application/json';
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=3600' });
      return fs.createReadStream(full).pipe(res);
    }

    res.writeHead(404);
    res.end('Not found');
  });
  srv.on('close', () => clearInterval(audioCuePoller));
  return srv;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createStudioServer();
  server.listen(PORT, HOST, () => {
    console.log(`[zoth-vps-stream-hud v${HUD_VERSION} Cinema + Studio Director] listening on http://${HOST}:${PORT}`);
  });
}
