import fs from 'node:fs';
import {
  ADS_FILE,
  CMD_FILE,
  SCENE_FILE,
  VALID_AD_ACCENTS,
  DEFAULT_ADS,
  readJsonSafe,
  writeJsonAtomic,
} from './config.mjs';
import { renderQrSvg } from './qr.mjs';

function loadStore() {
  const saved = readJsonSafe(ADS_FILE, null);
  if (saved && Array.isArray(saved.ads) && saved.ads.length) {
    // Preserve saved creatives & stats while automatically merging any newly shipped default creatives
    const existingIds = new Set(saved.ads.map((a) => a.id));
    const missingDefaults = DEFAULT_ADS
      .filter((a) => !existingIds.has(a.id))
      .map((a) => ({ ...a, impressions: 0, breaksRun: 0, lastAiredAt: 0 }));
    const mergedAds = [...saved.ads, ...missingDefaults].slice(0, 30);
    return {
      cornerEnabled: saved.cornerEnabled !== false,
      autoBreakMin: saved.autoBreakMin !== undefined ? Number(saved.autoBreakMin) : 10,
      autoBannerMin: saved.autoBannerMin !== undefined ? Number(saved.autoBannerMin) : 4,
      cornerRotateSec: Math.max(12, Math.min(180, Number(saved.cornerRotateSec || 24))),
      ads: mergedAds,
      activeBreak: saved.activeBreak && saved.activeBreak.expiresAt > Date.now() ? saved.activeBreak : null,
      activeBanner: saved.activeBanner && saved.activeBanner.expiresAt > Date.now() ? saved.activeBanner : null,
    };
  }
  return {
    cornerEnabled: true,
    autoBreakMin: 10,
    autoBannerMin: 4,
    cornerRotateSec: 24,
    ads: DEFAULT_ADS.map((a) => ({ ...a, impressions: 0, breaksRun: 0, lastAiredAt: 0 })),
    activeBreak: null,
    activeBanner: null,
  };
}

function saveStore(store) {
  writeJsonAtomic(ADS_FILE, { ...store, updatedAt: Date.now() });
}

export function createAdController(broadcastEvent) {
  let store = loadStore();
  let breakTimer = null;
  let autoInterval = null;
  let autoBannerInterval = null;
  let autoIdx = 0;
  let autoBannerIdx = 0;

  function enrichAd(ad) {
    return {
      ...ad,
      qrUrl: ad.url ? `/api/qr.svg?text=${encodeURIComponent(ad.url)}` : '',
    };
  }

  function scheduleAutoBreaks() {
    if (autoInterval) { clearInterval(autoInterval); autoInterval = null; }
    if (autoBannerInterval) { clearInterval(autoBannerInterval); autoBannerInterval = null; }
    if (process.env.STREAM_SKIP_PROBES === '1') return;
    if (store.autoBreakMin > 0) {
      const ms = store.autoBreakMin * 60 * 1000;
      autoInterval = setInterval(() => {
        if (store.activeBreak && store.activeBreak.expiresAt > Date.now()) return;
        const eligible = store.ads.filter((a) => a.active && (a.slot === 'all' || a.slot === 'commercial_break'));
        if (!eligible.length) return;
        const pick = eligible[autoIdx % eligible.length];
        autoIdx++;
        triggerBreak({ adId: pick.id, durationSec: 22, fullScreen: false, withVoice: Boolean(pick.voiceScript) });
      }, ms);
      autoInterval.unref();
    }
    if (store.autoBannerMin > 0) {
      const bms = store.autoBannerMin * 60 * 1000;
      autoBannerInterval = setInterval(() => {
        if (store.activeBreak && store.activeBreak.expiresAt > Date.now()) return;
        if (store.activeBanner && store.activeBanner.expiresAt > Date.now()) return;
        const eligible = store.ads.filter((a) => a.active && (a.slot === 'all' || a.slot === 'lower_third'));
        if (!eligible.length) return;
        const pick = eligible[autoBannerIdx % eligible.length];
        autoBannerIdx++;
        triggerBanner({ adId: pick.id, durationSec: 18 });
      }, bms);
      autoBannerInterval.unref();
    }
  }
  scheduleAutoBreaks();

  function getState() {
    const now = Date.now();
    if (store.activeBreak && store.activeBreak.expiresAt <= now) {
      store.activeBreak = null;
    }
    if (store.activeBanner && store.activeBanner.expiresAt <= now) {
      store.activeBanner = null;
    }
    const activeAds = store.ads.filter((a) => a.active);
    const totalImpressions = store.ads.reduce((s, a) => s + Number(a.impressions || 0), 0);
    const totalBreaks = store.ads.reduce((s, a) => s + Number(a.breaksRun || 0), 0);
    return {
      cornerEnabled: store.cornerEnabled,
      autoBreakMin: store.autoBreakMin,
      autoBannerMin: store.autoBannerMin,
      cornerRotateSec: store.cornerRotateSec,
      totalImpressions,
      totalBreaks,
      ads: store.ads.map(enrichAd),
      cornerAds: activeAds.filter((a) => a.slot === 'all' || a.slot === 'corner').map(enrichAd),
      activeBreak: store.activeBreak ? { ...store.activeBreak, ad: enrichAd(store.activeBreak.ad) } : null,
      activeBanner: store.activeBanner ? { ...store.activeBanner, ad: enrichAd(store.activeBanner.ad) } : null,
    };
  }

  function upsertAd(input) {
    const name = String(input.brand || input.name || '').trim().slice(0, 36);
    const headline = String(input.headline || '').trim().slice(0, 72);
    if (!name || !headline) throw new Error('brand and headline are required');
    const id = String(input.id || `ad-${Date.now().toString(36)}`).replace(/[^a-z0-9_-]/gi, '').slice(0, 32);
    const existing = store.ads.find((a) => a.id === id);
    const bulletsRaw = Array.isArray(input.bullets)
      ? input.bullets
      : String(input.bullets || '').split('|').map((s) => s.trim()).filter(Boolean);
    const ad = {
      id,
      brand: name,
      tag: String(input.tag || 'SPONSORED').trim().toUpperCase().slice(0, 20),
      headline,
      tagline: String(input.tagline || '').trim().slice(0, 110),
      bullets: bulletsRaw.slice(0, 3).map((b) => String(b).slice(0, 52)),
      cta: String(input.cta || 'SCAN OR VISIT').trim().slice(0, 28),
      url: String(input.url || 'https://nullai.tech').trim().slice(0, 100),
      displayUrl: String(input.displayUrl || String(input.url || 'nullai.tech').replace(/^https?:\/\//, '')).trim().slice(0, 42),
      accent: VALID_AD_ACCENTS.includes(input.accent) ? input.accent : 'gold',
      slot: ['all', 'corner', 'lower_third', 'commercial_break'].includes(input.slot) ? input.slot : 'all',
      active: input.active !== false,
      voiceSpeaker: ['1nc0gn30', 'ghostbyte', 'announcer'].includes(input.voiceSpeaker) ? input.voiceSpeaker : 'announcer',
      voiceScript: String(input.voiceScript || '').trim().slice(0, 320),
      impressions: existing ? Number(existing.impressions || 0) : 0,
      breaksRun: existing ? Number(existing.breaksRun || 0) : 0,
      lastAiredAt: existing ? Number(existing.lastAiredAt || 0) : 0,
    };
    store.ads = [ad, ...store.ads.filter((a) => a.id !== id)].slice(0, 30);
    saveStore(store);
    broadcastEvent({ type: 'ads', action: 'upsert', id });
    return enrichAd(ad);
  }

  function toggleAd(id, active) {
    const ad = store.ads.find((a) => a.id === id);
    if (!ad) throw new Error('Ad not found');
    ad.active = Boolean(active);
    saveStore(store);
    broadcastEvent({ type: 'ads', action: 'toggle', id });
    return enrichAd(ad);
  }

  function deleteAd(id) {
    store.ads = store.ads.filter((a) => a.id !== id);
    saveStore(store);
    broadcastEvent({ type: 'ads', action: 'delete', id });
  }

  function updateConfig(cfg = {}) {
    if (typeof cfg.cornerEnabled === 'boolean') store.cornerEnabled = cfg.cornerEnabled;
    if (cfg.autoBreakMin !== undefined) {
      store.autoBreakMin = Math.max(0, Math.min(60, Math.round(Number(cfg.autoBreakMin) || 0)));
      scheduleAutoBreaks();
    }
    if (cfg.autoBannerMin !== undefined) {
      store.autoBannerMin = Math.max(0, Math.min(60, Math.round(Number(cfg.autoBannerMin) || 0)));
      scheduleAutoBreaks();
    }
    if (cfg.cornerRotateSec !== undefined) {
      store.cornerRotateSec = Math.max(12, Math.min(180, Math.round(Number(cfg.cornerRotateSec) || 24)));
    }
    saveStore(store);
    broadcastEvent({ type: 'ads', action: 'config' });
    return getState();
  }

  function recordImpression(id) {
    const ad = store.ads.find((a) => a.id === id);
    if (!ad) return;
    ad.impressions = Number(ad.impressions || 0) + 1;
    ad.lastAiredAt = Date.now();
    saveStore(store);
  }

  function triggerBanner(opts = {}) {
    if (opts.action === 'clear') {
      store.activeBanner = null;
      saveStore(store);
      broadcastEvent({ type: 'ad_banner', cleared: true });
      return null;
    }
    const ad = store.ads.find((a) => a.id === opts.adId) || store.ads.find((a) => a.active);
    if (!ad) throw new Error('No active ad available');
    const dur = Math.max(8, Math.min(90, Number(opts.durationSec || 20)));
    const now = Date.now();
    ad.impressions = Number(ad.impressions || 0) + 1;
    ad.lastAiredAt = now;
    store.activeBanner = { id: ad.id, ad: { ...ad }, ts: now, expiresAt: now + dur * 1000, durationSec: dur };
    saveStore(store);
    broadcastEvent({ type: 'ad_banner', adId: ad.id, durationSec: dur });
    return store.activeBanner;
  }

  function triggerBreak(opts = {}) {
    if (opts.action === 'clear' || opts.action === 'stop') {
      if (breakTimer) { clearTimeout(breakTimer); breakTimer = null; }
      store.activeBreak = null;
      saveStore(store);
      broadcastEvent({ type: 'ad_break', cleared: true });
      return null;
    }
    const ad = store.ads.find((a) => a.id === opts.adId) || store.ads.find((a) => a.active);
    if (!ad) throw new Error('No active ad available');
    const dur = Math.max(10, Math.min(90, Number(opts.durationSec || 24)));
    const fullScreen = opts.fullScreen === true;
    const now = Date.now();
    ad.impressions = Number(ad.impressions || 0) + 1;
    ad.breaksRun = Number(ad.breaksRun || 0) + 1;
    ad.lastAiredAt = now;
    store.activeBreak = {
      id: ad.id,
      ad: { ...ad },
      fullScreen,
      ts: now,
      expiresAt: now + dur * 1000,
      durationSec: dur,
    };
    saveStore(store);

    // If not fullscreen takeover, also switch center stage cleanly to 08 SPONSOR
    if (!fullScreen) {
      writeJsonAtomic(SCENE_FILE, { mode: 'sponsor', cycleSec: 20, ts: now });
    }
    // Optional live Studio Announcer / Co-Host commercial voice read + broadcast stinger + narration cue!
    if (opts.withVoice && ad.voiceScript) {
      writeJsonAtomic(CMD_FILE, {
        ts: now,
        action: 'say',
        speaker: ad.voiceSpeaker || 'announcer',
        stinger: 'ad_stinger',
        text: ad.voiceScript,
        cue: { window: 'sponsor', camera: 'sponsor', characters: [ad.voiceSpeaker || 'announcer', '1nc0gn30'], highlight: ad.id },
      });
    }
    broadcastEvent({ type: 'ad_break', adId: ad.id, fullScreen, durationSec: dur });

    if (breakTimer) clearTimeout(breakTimer);
    breakTimer = setTimeout(() => {
      store.activeBreak = null;
      saveStore(store);
      if (!fullScreen) {
        const sc = readJsonSafe(SCENE_FILE, null);
        if (sc && sc.mode === 'sponsor') {
          writeJsonAtomic(SCENE_FILE, { mode: 'auto', cycleSec: sc.cycleSec || 20, ts: Date.now() });
        }
      }
      broadcastEvent({ type: 'ad_break', cleared: true });
    }, dur * 1000);
    breakTimer.unref();

    return store.activeBreak;
  }

  function resetDefaults() {
    if (fs.existsSync(ADS_FILE)) fs.unlinkSync(ADS_FILE);
    store = loadStore();
    scheduleAutoBreaks();
    broadcastEvent({ type: 'ads', action: 'reset' });
    return getState();
  }

  return {
    getState,
    upsertAd,
    toggleAd,
    deleteAd,
    updateConfig,
    recordImpression,
    triggerBanner,
    triggerBreak,
    resetDefaults,
    renderQrSvg,
  };
}
