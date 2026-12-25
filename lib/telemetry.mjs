import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import {
  HUD_VERSION,
  DB_PATH,
  GPU_DIR,
  ART_DIR,
  WORLD_ASSETS_DIR,
  MUSIC_MANIFEST_PATH,
  AUDIO_LOG_FILE,
  CHROME_LOG_FILE,
  LAT_HIST_FILE,
  SCENE_FILE,
  ALERT_FILE,
  PBR_PIN_FILE,
  TICKER_FILE,
  ECOSYSTEM_FILE,
  PRESETS_FILE,
  ART_STATE_FILE,
  WORLD_STATE_FILE,
  VOICE_CFG_FILE,
  PHONE_FEED_FILE,
  PHONE_FRAME_DIR,
  LAPTOP_STATE_FILE,
  STREAM_DISPLAY,
  VALID_SCENES,
  VALID_ALERT_STYLES,
  VALID_ART_MODES,
  VALID_CAMERAS,
  VALID_CHARACTERS,
  VALID_POPUP_MODES,
  VALID_ATMOSPHERES,
  DEFAULT_ECOSYSTEM_APPS,
  DEFAULT_CHYRON_PRESETS,
  DEFAULT_VOICE_CONFIG,
  DEFAULT_WORLD_STATE,
  TRACK_META,
  readJsonSafe,
  writeJsonAtomic,
  formatMaterialLabel,
  formatMaterialShort,
  redactSecrets,
} from './config.mjs';

const siteProbeHistory = (() => {
  const parsed = readJsonSafe(LAT_HIST_FILE, null);
  return parsed && typeof parsed === 'object' ? parsed : Object.create(null);
})();

let cachedPipeline = {
  ts: 0,
  data: { ffmpeg: false, audio: false, chromium: false, xvfb: false, ffmpegEtime: '--' },
};

export function parseTs(val) {
  if (val == null || val === '') return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val > 1e11 ? val : val * 1000;
  const num = Number(val);
  if (Number.isFinite(num) && num > 1e9) return num > 1e11 ? num : num * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function cleanEngineLabel(engine, track) {
  const raw = String(engine || '').trim().toLowerCase();
  if (!raw || raw === 'auto') return track === 'readme' ? 'PR-BOT' : 'AUTO';
  if (raw === 'muse') return 'PR-BOT';
  if (raw.startsWith('auto-heal')) return 'HEAL-V2';
  if (raw === 'gh-audit') return 'GH-AUD';
  if (raw === 'sentinel') return 'PROBE';
  return raw.slice(0, 8).toUpperCase();
}

export function formatStreamLine(r) {
  const target = String(r.target || '').replace(/^https?:\/\//, '').replace(/\s+\([^)]+\)$/, '').trim();
  const s = String(r.summary || '').trim();

  if (r.status === 'running') {
    return `${target || r.track} · Active autonomous run`;
  }
  if (r.track === 'ci-healer' && s.includes('repos=')) {
    const m = (k) => (s.match(new RegExp(k + '=([^\\s]+)')) || [])[1];
    return `${m('repos') || '?'} repos · ${m('ci') || '?'} CI · ${m('failing') || '0'} failing · ${m('healedPrs') || '0'} healed`;
  }
  if (r.track === 'site-sentinel' && s) {
    return s;
  }
  if (r.track === 'pr-auditor' && s.includes('scanned=')) {
    const m = (k) => (s.match(new RegExp(k + '=([^\\s]+)')) || [])[1];
    return `Scanned ${m('scanned') || '0'} PRs · ${m('merged') || '0'} merged · ${m('held') || '0'} held`;
  }
  if (r.track === 'nullai-ops' && s.includes('http=')) {
    const m = (k) => (s.match(new RegExp(k + '=([^\\s]+)')) || [])[1];
    return `nullai.tech · HTTP ${m('http') || '200'} · robots ${m('robots') || '200'} · JSON-LD ${m('jsonLd') === 'true' ? 'OK' : 'CHK'}`;
  }
  if (!s) {
    return r.pr_url && r.pr_url.startsWith('https://github.com/')
      ? `${target} → ${r.pr_url.replace('https://github.com/', '')}`
      : `${target} · Completed check`;
  }
  const combined = target && !s.toLowerCase().startsWith(target.toLowerCase()) ? `${target} · ${s}` : s;
  return combined.length > 72 ? `${combined.slice(0, 69).trimEnd()}…` : combined;
}

export function getPipelineStatus() {
  const now = Date.now();
  if (now - cachedPipeline.ts < 4500) return cachedPipeline.data;
  const out = { ffmpeg: false, audio: false, chromium: false, xvfb: false, ffmpegEtime: '--' };
  try {
    const ps = execSync('ps -eww -o etime,cmd', { timeout: 1500 }).toString();
    for (const line of ps.split('\n')) {
      if (line.includes('ffmpeg') && line.includes('x11grab') && line.includes('flv')) {
        out.ffmpeg = true;
        out.ffmpegEtime = line.trim().split(/\s+/)[0] || '--';
      }
      if (line.includes('audio-engine.py')) out.audio = true;
      if (line.includes('chromium') && line.includes('--kiosk')) out.chromium = true;
      if (line.includes('Xvfb') && line.includes(STREAM_DISPLAY)) out.xvfb = true;
    }
  } catch {}
  cachedPipeline = { ts: now, data: out };
  return out;
}

function readTailRedacted(filePath, maxLines = 36) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const stat = fs.statSync(filePath);
    const readSize = Math.min(stat.size, 32768);
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(readSize);
    fs.readSync(fd, buf, 0, readSize, Math.max(0, stat.size - readSize));
    fs.closeSync(fd);
    return buf
      .toString('utf8')
      .split(/\r?\n/)
      .map((l) => redactSecrets(l).trim())
      .filter(Boolean)
      .slice(-maxLines);
  } catch {
    return [];
  }
}

export function getBroadcastLogs() {
  return {
    ts: Date.now(),
    audioLog: readTailRedacted(AUDIO_LOG_FILE, 40),
    chromeLog: readTailRedacted(CHROME_LOG_FILE, 20),
  };
}

export async function probeSitesOnce() {
  let rows = [];
  try {
    const db = new DatabaseSync(DB_PATH, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 15000;');
    rows = db.prepare('SELECT domain, url, latency_ms FROM site_health').all();
    db.close();
  } catch {
    return;
  }
  await Promise.all(rows.map(async (r) => {
    const t0 = Date.now();
    try {
      const res = await fetch(r.url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(4500) });
      const ms = Math.max(15, Date.now() - t0);
      if (res.status > 0) {
        const arr = Array.isArray(siteProbeHistory[r.domain]) ? siteProbeHistory[r.domain] : [];
        if (arr.length === 0 && r.latency_ms) arr.push(Number(r.latency_ms));
        arr.push(ms);
        if (arr.length > 16) arr.splice(0, arr.length - 16);
        siteProbeHistory[r.domain] = arr;
      }
    } catch {
      const arr = Array.isArray(siteProbeHistory[r.domain]) ? siteProbeHistory[r.domain] : [];
      if (arr.length === 0 && r.latency_ms) {
        arr.push(Number(r.latency_ms));
        siteProbeHistory[r.domain] = arr;
      }
    }
  }));
  try { writeJsonAtomic(LAT_HIST_FILE, siteProbeHistory); } catch {}
}

export function getAllGpuImages() {
  const unique = [];
  const seen = new Set();
  let totalRuns = 0;
  try {
    const dirs = fs.readdirSync(GPU_DIR)
      .map((name) => ({ name, num: parseInt(name, 10) || 0 }))
      .sort((a, b) => (b.num - a.num) || b.name.localeCompare(a.name));

    for (const entry of dirs) {
      const d = entry.name;
      const full = path.join(GPU_DIR, d);
      if (!fs.statSync(full).isDirectory()) continue;
      const files = fs.readdirSync(full);
      const albedo = files.find((f) => f === 'albedo.png' || f.endsWith('_albedo.png'));
      const normal = files.find((f) => f === 'normal.png' || f.endsWith('_normal.png'));
      const rough = files.find((f) => f === 'roughness.png' || f.endsWith('_roughness.png'));
      const manifestFile = files.find((f) => f === 'manifest.json');
      if (!albedo) continue;
      totalRuns++;
      const meta = manifestFile ? (readJsonSafe(path.join(full, manifestFile), {}) || {}) : {};
      const slug = String((meta && meta.material) || d.replace(/^\d+-quest3s-pbr-/, '')).trim().toLowerCase();
      if (seen.has(slug)) continue;
      seen.add(slug);
      unique.push({
        folder: d,
        slug,
        displayName: formatMaterialLabel(slug),
        shortName: formatMaterialShort(slug),
        runNum: entry.num,
        albedoUrl: `/gpu-asset/${encodeURIComponent(d)}/${encodeURIComponent(albedo)}`,
        normalUrl: normal ? `/gpu-asset/${encodeURIComponent(d)}/${encodeURIComponent(normal)}` : '',
        roughUrl: rough ? `/gpu-asset/${encodeURIComponent(d)}/${encodeURIComponent(rough)}` : '',
        meta,
      });
    }
  } catch {}
  return { unique, totalRuns };
}

export function getMusicPlaylist() {
  const list = readJsonSafe(MUSIC_MANIFEST_PATH, []);
  if (!Array.isArray(list)) return [];
  return list.map((t, idx) => ({
    index: idx + 1,
    slug: String(t.slug || `track-${idx + 1}`),
    title: String(t.title || `Track ${idx + 1}`),
    genre: String(t.genre || 'Ambient'),
    bpm: Number(t.bpm || 84),
    durationSec: Number(t.durationSec || 75),
  }));
}

export function getEcosystemApps() {
  const custom = readJsonSafe(ECOSYSTEM_FILE, null);
  if (custom && Array.isArray(custom.apps) && custom.apps.length) {
    return custom.apps.slice(0, 8);
  }
  return DEFAULT_ECOSYSTEM_APPS;
}

export function getChyronPresets() {
  const custom = readJsonSafe(PRESETS_FILE, null);
  if (custom && Array.isArray(custom.presets) && custom.presets.length) {
    return custom.presets.slice(0, 12);
  }
  return DEFAULT_CHYRON_PRESETS;
}

export function getArtGallery() {
  const items = [];
  const candidateDirs = [ART_DIR, path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'art-gallery')];
  const rootDir = candidateDirs.find((d) => {
    try { return fs.existsSync(d) && fs.readdirSync(d).length > 0; } catch { return false; }
  });
  if (!rootDir) return items;
  try {
    const dirs = fs.readdirSync(rootDir).sort();
    for (const d of dirs) {
      const full = path.join(rootDir, d);
      if (!fs.statSync(full).isDirectory()) continue;
      const files = fs.readdirSync(full);
      const still = files.find((f) => f === 'still.png' || f.endsWith('.png'));
      const loop = files.find((f) => f === 'loop.webp' || f.endsWith('.webp'));
      if (!still && !loop) continue;
      const meta = readJsonSafe(path.join(full, 'meta.json'), {}) || {};
      items.push({
        id: meta.id || d,
        folder: d,
        title: meta.title || formatMaterialLabel(d),
        subtitle: meta.subtitle || 'GPU Generative Digital Art',
        shader: meta.shader || 'glsl',
        gpu: meta.gpu || 'NVIDIA Quadro P1000',
        accent: meta.accent || 'gold',
        stillUrl: still ? `/art-asset/${encodeURIComponent(d)}/${encodeURIComponent(still)}` : '',
        loopUrl: loop ? `/art-asset/${encodeURIComponent(d)}/${encodeURIComponent(loop)}` : (still ? `/art-asset/${encodeURIComponent(d)}/${encodeURIComponent(still)}` : ''),
        renderMs: Number(meta.renderMs || 0),
        frames: Number(meta.frames || 1),
      });
    }
  } catch {}
  return items;
}

export function getArtState() {
  const raw = readJsonSafe(ART_STATE_FILE, null);
  return {
    mode: raw && VALID_ART_MODES.includes(raw.mode) ? raw.mode : 'gpu_gallery',
    pieceId: raw && typeof raw.pieceId === 'string' && raw.pieceId.trim() ? raw.pieceId.trim() : null,
    fullscreen: Boolean(raw && raw.fullscreen),
    ditherOverlay: Boolean(raw && raw.ditherOverlay),
    rotateSec: raw && Number(raw.rotateSec) >= 8 ? Math.min(120, Math.round(Number(raw.rotateSec))) : 18,
  };
}

export function getVoiceConfig() {
  const base = JSON.parse(JSON.stringify(DEFAULT_VOICE_CONFIG));
  const raw = readJsonSafe(VOICE_CFG_FILE, null);
  if (raw && typeof raw === 'object') {
    for (const k of ['musicGain', 'duckGain', 'voiceGain', 'banterIntervalSec']) {
      if (Number.isFinite(Number(raw[k]))) base[k] = Number(raw[k]);
    }
    if (typeof raw.stingersEnabled === 'boolean') base.stingersEnabled = raw.stingersEnabled;
    if (raw.personas && typeof raw.personas === 'object') {
      for (const sp of ['1nc0gn30', 'ghostbyte', 'announcer']) {
        if (raw.personas[sp] && typeof raw.personas[sp] === 'object') {
          Object.assign(base.personas[sp], raw.personas[sp]);
        }
      }
    }
  }
  return base;
}

export function getColabForgeManifest() {
  const candidates = [
    path.join(WORLD_ASSETS_DIR, 'colab-forge-manifest.json'),
    path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'world-assets', 'colab-forge-manifest.json'),
  ];
  for (const p of candidates) {
    const data = readJsonSafe(p, null);
    if (data && typeof data === 'object') return data;
  }
  return null;
}

export function getPhoneFeed() {
  const saved = readJsonSafe(PHONE_FEED_FILE, null);
  const latestFramePath = path.join(PHONE_FRAME_DIR, 'latest.jpg');
  const hasFrame = fs.existsSync(latestFramePath);
  if (!saved || typeof saved !== 'object') {
    return {
      online: false,
      staleSec: 9999,
      frameSeq: 0,
      hasFrame,
      frameUrl: hasFrame ? '/api/phone-feed/frame.jpg?seq=0' : '',
      totalCompleted: 0,
      totalPending: 0,
      activePhonesCount: 0,
      phonesCount: 0,
      phones: [],
      activePhone: null,
      updatedAt: 0,
    };
  }
  const updatedAt = Number(saved.updatedAt || saved.ts || 0);
  const staleSec = updatedAt > 0 ? Math.max(0, Math.round((Date.now() - updatedAt) / 1000)) : 9999;
  const frameSeq = Number(saved.frameSeq || 0);
  const phonesList = Array.isArray(saved.phones) ? saved.phones.slice(0, 8) : [];
  const phoneLive = phonesList.some((p) => {
    const ago = Number(p?.last_seen_ago_sec);
    return Number.isFinite(ago) && ago > 0 && ago < 300;
  });
  const capturedAt = Number(saved.activePhone?.capturedAt || 0);
  const frameAgeSec = capturedAt > 0 ? Math.max(0, Math.round((Date.now() - capturedAt) / 1000)) : 999999;
  const relayOnline = staleSec < 120;
  return {
    online: relayOnline,
    phoneLive,
    relayOnline,
    frameAgeSec,
    staleSec,
    frameSeq,
    hasFrame,
    frameUrl: hasFrame ? `/api/phone-feed/frame.jpg?seq=${frameSeq}` : '',
    totalCompleted: Number(saved.totalCompleted || 0),
    totalPending: Number(saved.totalPending || 0),
    activePhonesCount: Number(saved.activePhonesCount || 0),
    phonesCount: Number(saved.phonesCount || phonesList.length),
    phones: phonesList,
    activePhone: saved.activePhone && typeof saved.activePhone === 'object' ? saved.activePhone : null,
    updatedAt,
  };
}

export function getWorldState() {
  const saved = readJsonSafe(WORLD_STATE_FILE, null);
  return {
    camera: (saved && VALID_CAMERAS.includes(saved.camera)) ? saved.camera : DEFAULT_WORLD_STATE.camera,
    focusChar: (saved && saved.focusChar && VALID_CHARACTERS.includes(saved.focusChar)) ? saved.focusChar : null,
    popupMode: (saved && VALID_POPUP_MODES.includes(saved.popupMode)) ? saved.popupMode : DEFAULT_WORLD_STATE.popupMode,
    popupPinned: (saved && saved.popupPinned && VALID_SCENES.includes(saved.popupPinned)) ? saved.popupPinned : null,
    atmosphere: (saved && VALID_ATMOSPHERES.includes(saved.atmosphere)) ? saved.atmosphere : DEFAULT_WORLD_STATE.atmosphere,
    showBadges: saved && typeof saved.showBadges === 'boolean' ? saved.showBadges : true,
    dwellSec: Math.max(2, Math.min(20, Number(saved?.dwellSec || DEFAULT_WORLD_STATE.dwellSec))),
  };
}

export function getLiveTelemetry(reloadNonce = 0) {
  let rawRuns = [];
  let streamRuns = [];
  let prs = [];
  let prTotal = 0;
  let totalRuns = 0;
  let gpuJobs = [];
  let xPosts = [];
  let readmeStats = [];
  let qaStats = [];
  let sites = [];
  let fleet = [];
  const hourlyBuckets = Array.from({ length: 12 }, (_, i) => ({
    label: i === 11 ? 'NOW' : `-${(11 - i) * 2}h`,
    ok: 0,
    pr: 0,
    total: 0,
  }));
  const prAuditStats = { total: 0, merged: 0, held: 0, breakdown: {}, recent: [] };
  const ciHealStats = { total: 0, healed: 0, repos: 371, ciWorkflows: 66, failing: 0 };

  try {
    const db = new DatabaseSync(DB_PATH, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 15000;');
    rawRuns = db.prepare('SELECT id, track, engine, target, status, pr_url, summary, started_at, finished_at FROM runs ORDER BY id DESC LIMIT 48').all();
    totalRuns = Number((db.prepare('SELECT COUNT(*) AS c FROM runs').get() || {}).c || rawRuns.length);

    // Strictly genuine GitHub Pull Requests (never mix x.com posts into Shipped PRs!)
    prs = db.prepare("SELECT id, track, engine, target, pr_url, started_at FROM runs WHERE pr_url LIKE 'https://github.com/%' ORDER BY id DESC LIMIT 10").all();
    prTotal = Number((db.prepare("SELECT COUNT(*) AS c FROM runs WHERE pr_url LIKE 'https://github.com/%'").get() || {}).c || prs.length);

    gpuJobs = db.prepare('SELECT id, name, gpu_detected, status, finished_at FROM gpu_jobs ORDER BY id DESC LIMIT 5').all();
    try { xPosts = db.prepare('SELECT account, text, status, tweet_url, cost_usd, created_at FROM x_posts ORDER BY id DESC LIMIT 5').all(); } catch {}
    readmeStats = db.prepare('SELECT status, COUNT(*) AS c FROM readme_queue GROUP BY status').all();
    try { qaStats = db.prepare('SELECT status, COUNT(*) AS c FROM qa_queue GROUP BY status').all(); } catch {}

    // Live per-track fleet aggregation + stacked 24h velocity buckets
    try {
      const allRunRows = db.prepare('SELECT track, status, engine, target, summary, started_at, finished_at, pr_url FROM runs ORDER BY id DESC').all();
      const nowMs = Date.now();
      const bucketSpanMs = 2 * 3600 * 1000;
      const windowStartMs = nowMs - 12 * bucketSpanMs;
      const byTrack = new Map();
      let ciFound = false;

      for (const r of allRunRows) {
        const ts = Math.max(parseTs(r.finished_at), parseTs(r.started_at));
        const isGithubPr = String(r.pr_url || '').startsWith('https://github.com/');
        if (ts >= windowStartMs && ts <= nowMs + 60000) {
          const bIdx = Math.min(11, Math.max(0, Math.floor((ts - windowStartMs) / bucketSpanMs)));
          hourlyBuckets[bIdx].total++;
          if (isGithubPr) hourlyBuckets[bIdx].pr++;
          else if (r.status === 'ok' || r.status === 'pr_opened' || r.status === 'done') hourlyBuckets[bIdx].ok++;
        }

        if (!ciFound && r.track === 'ci-healer' && String(r.summary || '').includes('repos=')) {
          ciFound = true;
          const s = String(r.summary);
          const m = (k) => Number((s.match(new RegExp(k + '=(\\d+)')) || [])[1]);
          if (Number.isFinite(m('repos'))) ciHealStats.repos = m('repos');
          if (Number.isFinite(m('ci'))) ciHealStats.ciWorkflows = m('ci');
          if (Number.isFinite(m('failing'))) ciHealStats.failing = m('failing');
        }

        const key = String(r.track || 'other');
        let item = byTrack.get(key);
        if (!item) {
          const meta = TRACK_META[key] || { label: key, role: 'Autonomous Worker', color: 'em', chip: 'AUTO' };
          item = {
            track: key,
            label: meta.label,
            role: meta.role,
            color: meta.color,
            chip: meta.chip,
            count: 0,
            okCount: 0,
            lastAt: ts,
            status: r.status || 'ok',
            lastTarget: r.target || '',
            engine: cleanEngineLabel(r.engine, key),
          };
          byTrack.set(key, item);
        }
        item.count++;
        if (r.status === 'ok' || r.status === 'pr_opened' || r.status === 'done') item.okCount++;
        if (ts > item.lastAt) item.lastAt = ts;
      }

      fleet = Array.from(byTrack.values()).sort((a, b) => {
        if (a.status === 'running' && b.status !== 'running') return -1;
        if (b.status === 'running' && a.status !== 'running') return 1;
        return (b.lastAt - a.lastAt) || (b.count - a.count);
      });
    } catch {}

    // Deduplicated, non-redundant execution stream
    for (const r of rawRuns) {
      const ts = Math.max(parseTs(r.finished_at), parseTs(r.started_at));
      const clean = {
        id: r.id,
        track: r.track,
        engine: cleanEngineLabel(r.engine, r.track),
        target: String(r.target || '').replace(/^https?:\/\//, '').replace(/\s+\([^)]+\)$/, ''),
        status: r.status || 'ok',
        pr_url: String(r.pr_url || '').startsWith('https://github.com/') ? r.pr_url : '',
        line: formatStreamLine(r),
        ts,
        repeatCount: 1,
      };
      const prev = streamRuns[streamRuns.length - 1];
      if (prev && prev.track === clean.track && prev.status === clean.status && !clean.pr_url && !prev.pr_url && prev.status !== 'running') {
        prev.repeatCount++;
      } else {
        streamRuns.push(clean);
      }
      if (streamRuns.length >= 20) break;
    }

    try {
      const paRows = db.prepare('SELECT verdict, COUNT(*) AS c FROM pr_audits GROUP BY verdict').all();
      for (const p of paRows) {
        const v = String(p.verdict || 'other');
        const c = Number(p.c || 0);
        prAuditStats.total += c;
        prAuditStats.breakdown[v] = c;
        if (v === 'merged') prAuditStats.merged += c;
        else if (v.startsWith('hold')) prAuditStats.held += c;
      }
      prAuditStats.recent = db.prepare('SELECT pr_url, repo, pr_number, title, verdict, reason, checked_at FROM pr_audits ORDER BY rowid DESC LIMIT 12').all();
    } catch {}

    try {
      const chRows = db.prepare('SELECT status, COUNT(*) AS c FROM ci_heals GROUP BY status').all();
      for (const c of chRows) {
        ciHealStats.total += Number(c.c || 0);
        if (c.status === 'pr_opened' || c.status === 'healed' || c.status === 'merged') ciHealStats.healed += Number(c.c || 0);
      }
    } catch {}

    try {
      sites = db.prepare('SELECT domain, kind, status, latency_ms, ssl_days, json_ld, robots, sitemap, ok, checked_at FROM site_health ORDER BY kind DESC, domain ASC').all();
      sites = sites.map((s) => {
        const hist = Array.isArray(siteProbeHistory[s.domain]) && siteProbeHistory[s.domain].length
          ? siteProbeHistory[s.domain].slice(-16)
          : [Number(s.latency_ms || 0)];
        return { ...s, history: hist };
      });
    } catch {}
    db.close();
  } catch {}

  let sceneMode = 'auto';
  let sceneCycleSec = 20;
  const sc = readJsonSafe(SCENE_FILE, null);
  if (sc) {
    if (['auto', ...VALID_SCENES].includes(sc.mode)) sceneMode = sc.mode;
    if (Number(sc.cycleSec) >= 8 && Number(sc.cycleSec) <= 120) sceneCycleSec = Math.round(Number(sc.cycleSec));
  }

  let pbrPin = null;
  const pbrData = readJsonSafe(PBR_PIN_FILE, null);
  if (pbrData && typeof pbrData.slug === 'string' && pbrData.slug.trim()) {
    pbrPin = pbrData.slug.trim().toLowerCase();
  }

  let tickerCustom = '';
  const tickData = readJsonSafe(TICKER_FILE, null);
  if (tickData && typeof tickData.text === 'string') {
    tickerCustom = tickData.text.trim().slice(0, 260);
  }

  let memUsedGb = 2.2, memTotalGb = 31.0, diskPct = 7, diskText = '24G / 394G', load1 = 0.15, uptimeText = '1d';
  try {
    const mParts = execSync("free -m | awk '/Mem:/ {print $3\" \"$2}'").toString().trim().split(/\s+/);
    memUsedGb = Math.round((Number(mParts[0]) / 1024) * 10) / 10;
    memTotalGb = Math.round((Number(mParts[1]) / 1024) * 10) / 10;
    const dParts = execSync("df -h / | awk 'NR==2 {print $3\" \"$2\" \"$5}'").toString().trim().split(/\s+/);
    diskText = `${dParts[0]} / ${dParts[1]}`;
    diskPct = parseInt(dParts[2], 10) || 7;
    load1 = parseFloat(execSync("awk '{print $1}' /proc/loadavg").toString().trim()) || 0.1;
    uptimeText = execSync("uptime -p | sed -E 's/^up //; s/ days?/d/g; s/ hours?/h/g; s/ minutes?/m/g; s/,//g'").toString().trim();
  } catch {}

  const gpuPack = getAllGpuImages();
  const gpuMaterials = gpuPack.unique;
  const gpuTotalRuns = gpuPack.totalRuns;

  let alert = null;
  const rawAlert = readJsonSafe(ALERT_FILE, null);
  if (rawAlert && rawAlert.expiresAt && rawAlert.expiresAt > Date.now()) {
    alert = {
      ...rawAlert,
      style: VALID_ALERT_STYLES.includes(rawAlert.style) ? rawAlert.style : 'gold',
      badge: String(rawAlert.badge || 'BREAKING SHIP').slice(0, 28),
    };
  }

  const lp = readJsonSafe(LAPTOP_STATE_FILE, null);
  const laptop = (lp && lp.devFree) ? lp : { devFree: '309G', repos: 5, dualBoot: 'ZothOS Lab + 335G Dev' };

  const runs24h = hourlyBuckets.reduce((acc, b) => acc + b.total, 0);
  const prs24h = hourlyBuckets.reduce((acc, b) => acc + b.pr, 0);

  return {
    hudVersion: HUD_VERSION,
    reloadNonce,
    ts: Date.now(),
    etTime: new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ET',
    etDate: new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase(),
    sys: { memUsedGb, memTotalGb, memPct: Math.round((memUsedGb / memTotalGb) * 100), diskText, diskPct, load1, uptimeText },
    pipeline: getPipelineStatus(),
    runs: streamRuns,
    totalRuns,
    fleet,
    prs: prs.map((p) => ({ ...p, engine: cleanEngineLabel(p.engine, p.track) })),
    prTotal,
    gpuJobs,
    xPosts,
    readmeStats,
    qaStats,
    sites,
    sceneMode,
    sceneCycleSec,
    pbrPin,
    tickerCustom,
    ecosystemApps: getEcosystemApps(),
    alert,
    laptop,
    gpuMaterials,
    gpuTotalRuns,
    latestGpu: gpuMaterials[0] || null,
    artGallery: getArtGallery(),
    artState: getArtState(),
    worldState: getWorldState(),
    colabForge: getColabForgeManifest(),
    voiceConfig: getVoiceConfig(),
    phoneFeed: getPhoneFeed(),
    velocity: {
      runs24h,
      prs24h,
      buckets: hourlyBuckets,
      prAudits: prAuditStats,
      ciHeals: ciHealStats,
    },
  };
}
