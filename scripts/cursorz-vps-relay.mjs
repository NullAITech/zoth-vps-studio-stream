#!/usr/bin/env node
/**
 * cursorz-vps-relay.mjs — Live Zoth Cursorz x Muse Phone Fleet -> VPS Livestream Relay
 *
 * Reads real live phone fleet telemetry from zoth-bot-os (:8190), parses the latest
 * Muse Vision Scout + Zoth Cursorz Driver + AGY Tactician job outputs, grabs the freshest
 * real Android phone screenshot from zoth-bot-os/data/uploads/, and pushes atomic frames
 * + telemetry through the local SSH tunnel (http://127.0.0.1:8795/api/phone-feed/push)
 * to the 24/7 Sovereign VPS World of Zoth X livestream.
 *
 * Zero external dependencies — Node.js 22 native fetch + fs.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BOT_OS_URL = (process.env.ZOTH_BOT_OS_URL || 'http://127.0.0.1:8190').replace(/\/$/, '');
const VPS_STUDIO_URL = (process.env.VPS_STUDIO_URL || 'http://127.0.0.1:8795').replace(/\/$/, '');
const UPLOADS_DIR = process.env.ZOTH_BOT_OS_UPLOADS || path.join(os.homedir(), 'NullAITech', 'zoth-bot-os', 'data', 'uploads');
const POLL_MS = Math.max(2000, Number(process.env.PHONE_RELAY_POLL_MS || 4000));
const ONCE = process.argv.includes('--once');

let lastImageSig = '';
let lastImagePushAt = 0;

async function fetchJson(url, timeoutMs = 4000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

function tryParseEmbeddedJson(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  const start = txt.indexOf('{');
  if (start < 0) return null;
  // Walk braces to extract the first complete JSON object (handles multi-JSON outputs cleanly)
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < txt.length; i++) {
    const ch = txt[i];
    if (esc) { esc = false; continue; }
    if (ch === '\\' && inStr) { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(txt.slice(start, i + 1)); } catch { return null; }
      }
    }
  }
  return null;
}

function findLatestPhoneScreenshot() {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) return null;
    const entries = fs.readdirSync(UPLOADS_DIR);
    let best = null;
    for (const name of entries) {
      if (!name.endsWith('.jpg') && !name.endsWith('.jpeg')) continue;
      if (!name.includes('zoth_cursorz_phone_') && !name.includes('zoth_swarm_muse_')) continue;
      const full = path.join(UPLOADS_DIR, name);
      let st;
      try { st = fs.statSync(full); } catch { continue; }
      if (st.size < 3000 || st.size > 480000) continue;
      // Prefer zoth_cursorz_phone over duplicate timestamp zoth_swarm_muse by +50ms tie-breaker
      const score = st.mtimeMs + (name.includes('zoth_cursorz_phone_') ? 50 : 0);
      if (!best || score > best.score) {
        best = { path: full, name, size: st.size, mtimeMs: st.mtimeMs, score };
      }
    }
    return best;
  } catch {
    return null;
  }
}

async function collectSwarmOutputs() {
  const out = {
    museStatus: '',
    museHint: '',
    museFocusX: 500,
    museFocusY: 500,
    driverThought: '',
    driverAction: '',
    strategistDirective: '',
  };
  try {
    const list = await fetchJson(`${BOT_OS_URL}/api/chat/jobs`, 3500);
    const jobs = Array.isArray(list.jobs) ? list.jobs.slice(0, 8) : [];
    for (const j of jobs) {
      if (out.museHint && out.driverThought && out.strategistDirective) break;
      const jid = j.job_id;
      if (!jid) continue;
      let snap;
      try { snap = await fetchJson(`${BOT_OS_URL}/api/chat/jobs/${encodeURIComponent(jid)}`, 2500); } catch { continue; }
      const job = snap?.job;
      if (!job || !job.text) continue;
      const parsed = tryParseEmbeddedJson(job.text);
      if (!parsed || typeof parsed !== 'object') continue;

      if (!out.museHint && parsed.hint && parsed.status) {
        out.museStatus = String(parsed.status).slice(0, 56);
        out.museHint = String(parsed.hint).slice(0, 140);
        if (Number.isFinite(Number(parsed.focus_x))) out.museFocusX = Number(parsed.focus_x);
        if (Number.isFinite(Number(parsed.focus_y))) out.museFocusY = Number(parsed.focus_y);
      } else if (!out.driverThought && parsed.thought) {
        out.driverThought = String(parsed.thought).slice(0, 160);
        const act = parsed.action || (Array.isArray(parsed.actions) && parsed.actions[0]?.action) || 'tap';
        const tgt = parsed.target_text || (Array.isArray(parsed.actions) && parsed.actions[0]?.target_text) || '';
        out.driverAction = tgt ? `${act} "${tgt}"`.slice(0, 56) : String(act).slice(0, 56);
      } else if (!out.strategistDirective && parsed.directive) {
        out.strategistDirective = String(parsed.directive).slice(0, 140);
        if (!out.museStatus && parsed.status) out.museStatus = String(parsed.status).slice(0, 56);
      }
    }
  } catch {}
  return out;
}

async function tick() {
  let fleet = null;
  try {
    fleet = await fetchJson(`${BOT_OS_URL}/api/cursorz/fleet`, 3500);
  } catch (err) {
    console.error(`[cursorz-vps-relay] fleet read warn: ${err.message}`);
  }

  const swarm = await collectSwarmOutputs();
  const shot = findLatestPhoneScreenshot();
  const phones = Array.isArray(fleet?.phones) ? fleet.phones : [];

  // Choose the most recently active phone (smallest last_seen_ago_sec, prioritizing state === 'active')
  const sortedPhones = phones.slice().sort((a, b) => {
    const aAct = a.state === 'active' ? 0 : 1;
    const bAct = b.state === 'active' ? 0 : 1;
    if (aAct !== bAct) return aAct - bAct;
    return Number(a.last_seen_ago_sec ?? 999999) - Number(b.last_seen_ago_sec ?? 999999);
  });
  const topPhone = sortedPhones[0] || {
    device_id: 'pixel-10',
    label: 'Pixel 10 (frankel)',
    active_lane: 'jobs',
    leased_pair: '',
    completions: 0,
    chat_runs: 0,
  };

  let imageBase64 = '';
  const now = Date.now();
  if (shot) {
    const sig = `${shot.name}:${shot.size}:${Math.round(shot.mtimeMs)}`;
    if (sig !== lastImageSig || (now - lastImagePushAt) > 60000) {
      try {
        imageBase64 = fs.readFileSync(shot.path).toString('base64');
        lastImageSig = sig;
        lastImagePushAt = now;
      } catch {}
    }
  }

  const payload = {
    totalCompleted: Number(fleet?.total_completed || 0),
    totalPending: Number(fleet?.total_pending || 0),
    activePhonesCount: Number(fleet?.active_phones_count || sortedPhones.filter((p) => p.state === 'active').length),
    phonesCount: Number(fleet?.phones_count || sortedPhones.length),
    phones: sortedPhones.slice(0, 6),
    activePhone: {
      device_id: topPhone.device_id,
      label: topPhone.label || topPhone.device_id,
      lane: topPhone.active_lane || topPhone.assigned_lane || topPhone.requested_lane || 'autonomous',
      pair: topPhone.leased_pair || '',
      app: 'Chrome · Zoth Cursorz',
      museStatus: swarm.museStatus || 'Live Visual Scout',
      museHint: swarm.museHint || swarm.strategistDirective || 'Scanning live Android viewport for optimal touch target.',
      museFocusX: swarm.museFocusX,
      museFocusY: swarm.museFocusY,
      driverThought: swarm.driverThought || 'Orchestrating autonomous mobile workflow via Muse + Hermes.',
      driverAction: swarm.driverAction || 'autonomous',
      strategistDirective: swarm.strategistDirective || '',
      completions: Number(topPhone.completions || 0),
      chatRuns: Number(topPhone.chat_runs || 0),
      capturedAt: shot ? Math.round(shot.mtimeMs) : now,
    },
    ...(imageBase64 ? { imageBase64 } : {}),
  };

  const res = await fetch(`${VPS_STUDIO_URL}/api/phone-feed/push`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Push HTTP ${res.status}`);
  if (ONCE || imageBase64) {
    console.log(`[cursorz-vps-relay] pushed frameSeq=${data.frameSeq} phone=${payload.activePhone.device_id} imgBytes=${imageBase64 ? Math.round(imageBase64.length * 0.75) : 0} muse="${payload.activePhone.museStatus}"`);
  }
}

async function main() {
  if (ONCE) {
    await tick();
    return;
  }
  console.log(`[cursorz-vps-relay] streaming ${BOT_OS_URL} + ${UPLOADS_DIR} -> ${VPS_STUDIO_URL}/api/phone-feed/push every ${POLL_MS}ms`);
  while (true) {
    try {
      await tick();
    } catch (err) {
      console.error(`[cursorz-vps-relay] push error: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

main().catch((err) => {
  console.error(`[cursorz-vps-relay] fatal: ${err.message}`);
  process.exit(1);
});
