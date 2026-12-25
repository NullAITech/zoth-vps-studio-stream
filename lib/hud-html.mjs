import { FONT_FACE_CSS } from './fonts.mjs';

const FONT_CSS = FONT_FACE_CSS;

export const HUD_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1280, initial-scale=1">
<title>Zoth Sovereign Studio Pro v15.0 · Cinema Broadcast + Live Ad Engine</title>
<style>
${FONT_CSS}

:root {
  --bg: #06090F;
  --panel: #0D121C;
  --panel2: #121826;
  --panel3: #182033;
  --line: rgba(255, 255, 255, 0.10);
  --line-hi: rgba(255, 255, 255, 0.18);
  --line-cyan: rgba(34, 211, 238, 0.48);
  --line-gold: rgba(245, 184, 46, 0.52);
  --ink: #F8FAFC;
  --ink-2: #CBD5E1;
  --muted: #94A3B8;
  --gold: #F5B82E;
  --gold-soft: rgba(245, 184, 46, 0.14);
  --cyan: #22D3EE;
  --cyan-soft: rgba(34, 211, 238, 0.14);
  --em: #10B981;
  --em-soft: rgba(16, 185, 129, 0.14);
  --rose: #F43F5E;
  --violet: #A78BFA;
  --violet-soft: rgba(167, 139, 250, 0.14);
  --display: 'Bricolage Grotesque', 'Space Grotesk', sans-serif;
  --sans: 'Inter', 'Space Grotesk', sans-serif;
  --mono: 'JetBrains Mono', monospace;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1280px;
  height: 720px;
  overflow: hidden;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.num { font-variant-numeric: tabular-nums; }

/* FULL-BLEED 3D WORLD CANVAS (PAUSED ON STAGES 1,2,3,5 -> ZERO WASTE) */
#worldCanvas {
  position: fixed;
  inset: 0;
  width: 1280px;
  height: 720px;
  z-index: 1;
  display: block;
}

/* SHARED PANEL SURFACE (STATIC INNER HIGHLIGHT, ZERO BLUR/LAG) */
.surface {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

/* EMPHASIS PRIMITIVES */
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cyan);
}
.eyebrow::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: currentColor;
  flex-shrink: 0;
}
.eyebrow.gold { color: var(--gold); }
.eyebrow.em { color: var(--em); }
.eyebrow.violet { color: var(--violet); }
.em-mark {
  color: #FFFFFF;
  font-weight: 700;
  background: linear-gradient(transparent 62%, rgba(34, 211, 238, 0.28) 62%);
  padding: 0 2px;
}
.em-mark.gold { background: linear-gradient(transparent 62%, rgba(245, 184, 46, 0.30) 62%); }
.em-mark.em { background: linear-gradient(transparent 62%, rgba(16, 185, 129, 0.30) 62%); }
.hl-cyan { color: #67E8F9; font-weight: 600; }
.hl-gold { color: #FCD34D; font-weight: 600; }
.hl-em { color: #6EE7B7; font-weight: 600; }

/* TOP BROADCAST CHROME — SINGLE SHARP LINE AT EXACT 1280px */
.topbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 52px;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: #080C14;
  border-bottom: 1px solid var(--line-hi);
}
.tb-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex-shrink: 0; }
.on-air {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--rose);
  color: #FFFFFF;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.09em;
  white-space: nowrap;
  flex-shrink: 0;
}
.on-air-dot { width: 6px; height: 6px; border-radius: 50%; background: #FFF; }
.brand-name {
  font-family: var(--display);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #FFFFFF;
  white-space: nowrap;
  flex-shrink: 0;
}
.brand-name span { color: var(--gold); margin: 0 2px; }

/* 5 STAGE INDICATOR PILLS */
.stage-tabs { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.stage-tab {
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.10);
  color: var(--muted);
  background: rgba(255,255,255,0.02);
  white-space: nowrap;
  flex-shrink: 0;
}
.stage-tab.active {
  background: var(--cyan);
  border-color: var(--cyan);
  color: #041219;
}
.stage-tab.active.gold { background: var(--gold); border-color: var(--gold); color: #161002; }
.stage-tab.active.em { background: var(--em); border-color: var(--em); color: #03150E; }
.stage-tab.active.violet { background: var(--violet); border-color: var(--violet); color: #110824; }
.stage-tab.active.brass { background: #e4c78d; border-color: #e4c78d; color: #141008; }

/* STAGE 6 (02 HALL): 100-SITE MUSEUM 3D SHOWCASE */
.hall-layout {
  width: 100%;
  display: grid;
  grid-template-columns: 836px 1fr;
  gap: 16px;
  height: 100%;
}
.hall-frame {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(201, 169, 110, 0.58);
  background: #080706;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-shadow: inset 0 1px 0 rgba(255,240,210,0.08);
}
.hall-frame-bar {
  height: 36px;
  background: #0B0A08;
  border-bottom: 1px solid rgba(201, 169, 110, 0.28);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  flex-shrink: 0;
}
.hall-frame img {
  flex: 1;
  width: 100%;
  min-height: 0;
  object-fit: cover;
  display: block;
}
.hall-frame-badge {
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #e4c78d;
}
.hall-thumbs {
  display: flex;
  gap: 6px;
}
.hall-pill {
  padding: 3px 9px;
  border-radius: 5px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.14);
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  color: var(--muted);
}
.hall-pill.active {
  border-color: #e4c78d;
  color: #141008;
  background: #e4c78d;
}
.hall-info {
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-color: rgba(201, 169, 110, 0.34);
}
.hall-title {
  font-family: var(--display);
  font-size: 29px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.06;
  color: #FFFFFF;
  margin-top: 8px;
}
.hall-desc {
  font-family: var(--sans);
  font-size: 13px;
  line-height: 1.48;
  color: var(--ink-2);
  margin-top: 8px;
}
.hall-feats { list-style: none; display: grid; gap: 7px; margin-top: 12px; }
.hall-feats li {
  padding: 7px 10px;
  border-radius: 8px;
  background: rgba(255,255,255,0.035);
  border: 1px solid var(--line);
  border-left: 3px solid #c9a96e;
  font-family: var(--sans);
  font-size: 11.5px;
  color: #F1F5F9;
}
.hall-feats li strong { color: #e4c78d; }
.hall-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
}
.hall-stat {
  padding: 9px;
  border-radius: 8px;
  background: var(--panel2);
  border: 1px solid var(--line);
  text-align: center;
}
.hall-stat strong { display: block; font-family: var(--display); font-size: 20px; font-weight: 800; color: #e4c78d; font-variant-numeric: tabular-nums; }
.hall-stat small { display: block; font-family: var(--mono); font-size: 7.5px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }

.tb-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.chip {
  font-family: var(--mono);
  font-size: 9px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--panel2);
  border: 1px solid var(--line);
  color: var(--muted);
  white-space: nowrap;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
.chip b { color: #FFFFFF; font-weight: 700; }
.chip.cyan b { color: var(--cyan); }
.chip.gold b { color: var(--gold); }
.chip.em b { color: var(--em); }
.clock {
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  color: #F1F5F9;
  min-width: 72px;
  text-align: right;
  white-space: nowrap;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* STAGE TIMELINE PROGRESS RAIL (GPU-ONLY scaleX, ZERO REFLOW) */
.stage-rail {
  position: fixed;
  top: 52px; left: 0; right: 0;
  height: 2px;
  z-index: 42;
  background: rgba(255,255,255,0.06);
  overflow: hidden;
}
.stage-rail i {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, var(--cyan), var(--gold));
  transform-origin: left center;
  transform: scaleX(0);
}

/* STAGE CONTAINER: y = 54 .. 614 (height 560px) — STUDIO ARCHITECTURAL GRID */
.stage {
  position: fixed;
  top: 54px; left: 0; right: 0; height: 560px;
  z-index: 15;
  display: none;
  padding: 16px 18px;
  background:
    radial-gradient(ellipse 900px 420px at 14% 0%, rgba(34, 211, 238, 0.085), transparent 62%),
    radial-gradient(ellipse 820px 380px at 90% 100%, rgba(245, 184, 46, 0.075), transparent 62%),
    linear-gradient(rgba(255, 255, 255, 0.024) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.024) 1px, transparent 1px),
    #06090F;
  background-size: 100% 100%, 100% 100%, 48px 48px, 48px 48px, 100% 100%;
}
.stage.active { display: flex; }

/* SUBTLE VIEWFINDER CORNER BRACKETS (ZERO PAINT COST) */
.vf-corners::before, .vf-corners::after {
  content: "";
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: var(--gold);
  border-style: solid;
  pointer-events: none;
  z-index: 6;
}
.vf-corners::before { top: 8px; left: 8px; border-width: 2px 0 0 2px; border-top-left-radius: 3px; }
.vf-corners::after { bottom: 8px; right: 8px; border-width: 0 2px 2px 0; border-bottom-right-radius: 3px; }

.gpu-spec-strip {
  position: absolute;
  bottom: 12px; left: 12px; right: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 8px;
  background: rgba(6, 9, 15, 0.88);
  border: 1px solid rgba(245, 184, 46, 0.35);
  font-family: var(--mono);
  font-size: 9px;
  font-weight: 600;
  color: #F1F5F9;
  font-variant-numeric: tabular-nums;
}
.gpu-spec-strip b { color: var(--gold); }

/* STAGE 1: 100 WEBSITES LIVE WALL */
.sites-grid {
  width: 100%;
  display: grid;
  grid-template-columns: 866px 1fr;
  gap: 16px;
  align-items: stretch;
}
.browser-shell {
  background: var(--panel);
  border: 1px solid var(--line-cyan);
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
}
.browser-bar {
  height: 36px;
  background: #0A0F18;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  gap: 12px;
}
.win-dots { display: flex; gap: 6px; }
.win-dots i { width: 9px; height: 9px; border-radius: 50%; display: block; }
.win-dots i:nth-child(1) { background: #F43F5E; }
.win-dots i:nth-child(2) { background: #F5B82E; }
.win-dots i:nth-child(3) { background: #10B981; }
.addr {
  flex: 1;
  background: #141C2B;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 6px;
  padding: 4px 10px;
  font-family: var(--mono);
  font-size: 10.5px;
  color: #BAE6FD;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.live-badge {
  font-family: var(--mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--em-soft);
  border: 1px solid var(--em);
  color: #6EE7B7;
  white-space: nowrap;
}
.iframe-box {
  position: relative;
  width: 864px;
  height: 492px;
  overflow: hidden;
  background: #04060A;
}
.iframe-box iframe {
  width: 1280px;
  height: 728px;
  border: 0;
  transform: scale(0.675);
  transform-origin: top left;
  background: #04060A;
}
.sites-side {
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.big-kpi {
  font-family: var(--display);
  font-size: 62px;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 0.94;
  color: #FFFFFF;
  margin-top: 10px;
  font-variant-numeric: tabular-nums;
}
.big-kpi span { color: var(--cyan); font-size: 30px; font-weight: 700; letter-spacing: -0.02em; }
.kpi-sub {
  font-family: var(--sans);
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-2);
  margin-top: 6px;
}
.prog-track {
  margin-top: 10px;
  height: 8px;
  border-radius: 999px;
  background: #1C2538;
  overflow: hidden;
}
.prog-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--cyan), var(--gold));
  width: 99%;
}
.site-meta-box {
  margin-top: 14px;
  padding: 14px;
  border-radius: 10px;
  background: var(--panel2);
  border: 1px solid var(--line);
  border-left: 3px solid var(--gold);
}
.site-name-lg {
  font-family: var(--display);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.12;
  color: #FFFFFF;
  margin-top: 6px;
}
.site-sub-sm {
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--ink-2);
  margin-top: 7px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.qr-card {
  padding: 10px 12px;
  border-radius: 10px;
  background: #090D16;
  border: 1px solid var(--line-hi);
  display: flex;
  align-items: center;
  gap: 12px;
}
.qr-card img { width: 76px; height: 76px; background: #FFF; padding: 3px; border-radius: 6px; flex-shrink: 0; }
.qr-card strong { display: block; font-family: var(--display); font-size: 13px; font-weight: 700; color: #FFF; letter-spacing: -0.01em; }
.qr-card small { display: block; font-family: var(--mono); font-size: 9px; color: var(--gold); margin-top: 2px; word-break: break-all; }
.next-box {
  margin-top: 10px;
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--ink-2);
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--panel2);
  border: 1px solid var(--line);
  line-height: 1.4;
}
.next-box b { color: var(--cyan); }

/* STAGE 2: COLAB TESLA T4 GPU ART GALLERY */
.gpu-layout {
  width: 100%;
  display: grid;
  grid-template-columns: 822px 1fr;
  gap: 16px;
  height: 100%;
}
.gpu-frame {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--line-gold);
  background: #05070B;
  height: 446px;
}
.gpu-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.gpu-overlay-tag {
  position: absolute;
  top: 14px; left: 14px;
  padding: 6px 12px;
  border-radius: 7px;
  background: rgba(6, 9, 15, 0.90);
  border: 1px solid var(--gold);
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--gold);
  font-variant-numeric: tabular-nums;
}
.gpu-thumbs {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 6px;
  margin-top: 10px;
  height: 74px;
}
.gpu-thumb {
  border-radius: 7px;
  overflow: hidden;
  border: 2px solid transparent;
  background: #0E121B;
}
.gpu-thumb.active { border-color: var(--gold); }
.gpu-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0.55; }
.gpu-thumb.active img { opacity: 1; }
.gpu-info {
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.gpu-title {
  font-family: var(--display);
  font-size: 31px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.06;
  color: #FFFFFF;
  margin: 10px 0 10px;
}
.gpu-desc {
  font-family: var(--sans);
  font-size: 13.5px;
  font-weight: 400;
  line-height: 1.55;
  color: var(--ink-2);
}
.stat-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
.stat-tile {
  padding: 12px 13px;
  border-radius: 10px;
  background: var(--panel2);
  border: 1px solid var(--line);
  border-top: 2px solid var(--gold);
}
.stat-tile strong {
  display: block;
  font-family: var(--display);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #FFFFFF;
  font-variant-numeric: tabular-nums;
}
.stat-tile small {
  display: block;
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--gold);
  text-transform: uppercase;
  margin-top: 2px;
}

/* STAGE 3: LIVE 18-AD SHOWCASE + 12-TILE DAILY STACK */
.promo-layout {
  width: 100%;
  display: grid;
  grid-template-columns: 500px 1fr;
  gap: 16px;
  height: 100%;
}
.hero-promo {
  border-radius: 16px;
  padding: 22px 24px;
  background: linear-gradient(155deg, #121A2B 0%, #090D16 62%, #17120A 100%);
  border: 1px solid var(--line-cyan);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.09);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}
.ad-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.hp-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--cyan-soft);
  border: 1px solid var(--cyan);
  color: var(--cyan);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.ad-idx {
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.hp-brand {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--gold);
  margin-top: 14px;
}
.hp-name {
  font-family: var(--display);
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.08;
  color: #FFFFFF;
  margin-top: 6px;
}
.hp-sub {
  font-family: var(--sans);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.48;
  color: var(--ink-2);
  margin-top: 9px;
}
.hp-bullets { list-style: none; margin-top: 14px; display: grid; gap: 8px; }
.hp-bullets li {
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(255,255,255,0.035);
  border: 1px solid var(--line);
  border-left: 3px solid var(--cyan);
  font-family: var(--sans);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.38;
  color: #F1F5F9;
}
.hp-bullets li strong { color: #FFFFFF; font-weight: 700; }
.ad-prog {
  height: 3px;
  border-radius: 999px;
  background: rgba(255,255,255,0.08);
  margin-top: 14px;
  overflow: hidden;
}
.ad-prog i { display: block; height: 100%; background: var(--cyan); border-radius: 999px; }
.hp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.hp-cta-pill {
  display: inline-block;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 5px 11px;
  border-radius: 6px;
  background: var(--cyan);
  color: #041219;
  margin-bottom: 6px;
}
.hp-url { font-family: var(--mono); font-size: 11.5px; font-weight: 700; color: #FFFFFF; }
.hp-open { font-family: var(--sans); font-size: 10.5px; font-weight: 500; color: #6EE7B7; margin-top: 2px; }
.hp-qr { width: 82px; height: 82px; background: #FFF; padding: 4px; border-radius: 8px; flex-shrink: 0; }

.tools-panel {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
}
.tools-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.tools-head h2 {
  font-family: var(--display);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #FFFFFF;
  white-space: nowrap;
}
.tools-head span {
  font-family: var(--mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.09em;
  color: var(--gold);
  background: var(--gold-soft);
  border: 1px solid rgba(245,184,46,0.35);
  padding: 3px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}
.tools-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.tool-card {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-top: 2px solid rgba(255,255,255,0.14);
  border-radius: 10px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.tool-card.acc-gold { border-top-color: var(--gold); }
.tool-card.acc-cyan { border-top-color: var(--cyan); }
.tool-card.acc-em { border-top-color: var(--em); }
.tool-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; min-width: 0; }
.tool-name {
  font-family: var(--display);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: #FFFFFF;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tool-ver {
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  color: var(--cyan);
  background: var(--cyan-soft);
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
.tool-plat {
  font-family: var(--mono);
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--gold);
  margin-top: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tool-desc {
  font-family: var(--sans);
  font-size: 11px;
  font-weight: 400;
  color: var(--ink-2);
  line-height: 1.38;
  margin-top: 4px;
}

/* STAGE 4: WIDE-OPEN 3D WORLD OVERLAY */
.world-badge-bar {
  position: fixed;
  top: 66px; left: 18px;
  z-index: 20;
  display: none;
  gap: 8px;
}
.world-badge-bar.show { display: flex; }
.w-pill {
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(8, 12, 20, 0.90);
  border: 1px solid var(--line-hi);
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #F1F5F9;
}
.w-pill b { color: var(--em); }

/* STAGE 5: INSTAGRAM LAST 5 REELS + NEXT TO GENERATE */
.social-layout {
  width: 100%;
  display: grid;
  grid-template-columns: 392px 1fr;
  gap: 16px;
  height: 100%;
}
.social-hero {
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-color: rgba(16, 185, 129, 0.42);
}
.sh-img-wrap {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--line-hi);
  height: 232px;
  background: #05080D;
  position: relative;
}
.sh-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sh-badge {
  position: absolute;
  top: 10px; left: 10px;
  padding: 4px 9px;
  border-radius: 6px;
  background: rgba(6, 9, 15, 0.92);
  border: 1px solid var(--em);
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #6EE7B7;
}
.sh-title {
  font-family: var(--display);
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #FFFFFF;
  margin-top: 12px;
}
.sh-sub {
  font-family: var(--sans);
  font-size: 12px;
  color: var(--ink-2);
  line-height: 1.45;
  margin-top: 4px;
}
.ig-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 10px;
}
.ig-stat {
  padding: 9px 10px;
  border-radius: 8px;
  background: var(--panel2);
  border: 1px solid var(--line);
}
.ig-stat strong {
  display: block;
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  color: #FFFFFF;
}
.ig-stat small {
  display: block;
  font-family: var(--mono);
  font-size: 8.5px;
  color: var(--em);
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}
.social-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.reels-panel {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  flex: 1.08;
}
.panel-hdr {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.panel-hdr h2 {
  font-family: var(--display);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #FFFFFF;
}
.panel-hdr span {
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  color: var(--muted);
  white-space: nowrap;
}
.reels-row {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.reel-card {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.reel-thumb {
  position: relative;
  height: 118px;
  background: #06090F;
  overflow: hidden;
  border-bottom: 1px solid var(--line);
}
.reel-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.reel-code {
  position: absolute;
  top: 6px; left: 6px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(6, 9, 15, 0.90);
  border: 1px solid var(--em);
  font-family: var(--mono);
  font-size: 8px;
  font-weight: 700;
  color: #6EE7B7;
}
.reel-dur {
  position: absolute;
  bottom: 5px; right: 6px;
  padding: 2px 5px;
  border-radius: 4px;
  background: rgba(6, 9, 15, 0.88);
  font-family: var(--mono);
  font-size: 8px;
  font-weight: 700;
  color: #FFFFFF;
  font-variant-numeric: tabular-nums;
}
.reel-body { padding: 10px 10px; flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 5px; }
.reel-title {
  font-family: var(--display);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.18;
  color: #FFFFFF;
}
.reel-take {
  font-family: var(--sans);
  font-size: 10.5px;
  color: var(--ink-2);
  line-height: 1.38;
}
.reel-foot {
  margin-top: auto;
  padding-top: 6px;
  border-top: 1px solid rgba(255,255,255,0.06);
  font-family: var(--mono);
  font-size: 7.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #6EE7B7;
}
.nextgen-panel {
  padding: 14px 16px;
  flex: 0.92;
  display: flex;
  flex-direction: column;
  border-color: rgba(167, 139, 250, 0.36);
}
.ng-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.ng-card {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-top: 2px solid var(--violet);
  border-radius: 10px;
  padding: 12px 11px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 6px;
}
.ng-card.c-gold { border-top-color: var(--gold); }
.ng-card.c-cyan { border-top-color: var(--cyan); }
.ng-card.c-em { border-top-color: var(--em); }
.ng-step {
  font-family: var(--mono);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--violet);
}
.ng-card.c-gold .ng-step { color: var(--gold); }
.ng-card.c-cyan .ng-step { color: var(--cyan); }
.ng-card.c-em .ng-step { color: var(--em); }
.ng-title {
  font-family: var(--display);
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.015em;
  color: #FFFFFF;
}
.ng-desc {
  font-family: var(--sans);
  font-size: 10.5px;
  color: var(--ink-2);
  line-height: 1.4;
}
.ng-tool {
  margin-top: auto;
  padding: 5px 7px;
  border-radius: 5px;
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--line-hi);
  font-family: var(--mono);
  font-size: 7.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #F1F5F9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Keep legacy ID spatialDock for test-suite compatibility */
#spatialDock { position: fixed; top: -9999px; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

/* BOTTOM BROADCAST LOWER-THIRD DECK */
.bottom-deck {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  height: 106px;
  z-index: 40;
  background: linear-gradient(180deg, #0A0F1A 0%, #070A12 100%);
  border-top: 2px solid var(--cyan);
  display: flex;
  flex-direction: column;
}
.bottom-deck.spk-gold { border-top-color: var(--gold); }
.bottom-deck.spk-em { border-top-color: var(--em); }
.spk-avatar.em {
  background: var(--em-soft);
  border-color: var(--em);
  color: #6EE7B7;
}
.spk-name.em { color: #6EE7B7; }
.trk-prog {
  width: 100%;
  height: 2px;
  background: rgba(255,255,255,0.10);
  border-radius: 999px;
  margin-top: 4px;
  overflow: hidden;
}
.trk-prog i {
  display: block;
  height: 100%;
  width: 24%;
  background: var(--cyan);
  border-radius: 999px;
}
.voice-row {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  gap: 16px;
}
.spk-wrap {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 196px;
  flex-shrink: 0;
}
.spk-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--cyan-soft);
  border: 1.5px solid var(--cyan);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--display);
  font-size: 14px;
  font-weight: 800;
  color: var(--cyan);
  flex-shrink: 0;
}
.spk-avatar.gold {
  background: var(--gold-soft);
  border-color: var(--gold);
  color: var(--gold);
}
.spk-name {
  font-family: var(--display);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: var(--cyan);
  white-space: nowrap;
}
.spk-name.gold { color: var(--gold); }
.spk-role {
  font-family: var(--mono);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--em);
  margin-top: 2px;
  white-space: nowrap;
}
.spk-line {
  flex: 1;
  font-family: var(--sans);
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.42;
  color: #F8FAFC;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-left: 14px;
  border-left: 2px solid var(--line-hi);
}
.eq-box { min-width: 196px; text-align: right; flex-shrink: 0; }
.eq-title { font-family: var(--display); font-size: 12px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.01em; }
.eq-sub { font-family: var(--mono); font-size: 8px; font-weight: 600; color: var(--muted); margin-top: 1px; font-variant-numeric: tabular-nums; }
.eq-bars { display: flex; justify-content: flex-end; align-items: flex-end; gap: 3px; height: 18px; margin-top: 5px; }
.eq-bars i { display: block; width: 6px; border-radius: 2px; background: var(--cyan); height: 6px; }

.ticker-row {
  height: 28px;
  background: #04060B;
  border-top: 1px solid rgba(255,255,255,0.08);
  display: flex;
  align-items: center;
  overflow: hidden;
}
.ticker-label {
  height: 100%;
  padding: 0 12px;
  display: flex;
  align-items: center;
  background: var(--gold);
  color: #140E02;
  font-family: var(--mono);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.1em;
  flex-shrink: 0;
}
.ticker-track { flex: 1; overflow: hidden; white-space: nowrap; }
.ticker-text {
  display: inline-block;
  padding-left: 16px;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: #E2E8F0;
  animation: tickMove 42s linear infinite;
}
@keyframes tickMove { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
</style>
</head>
<body>
  <canvas id="worldCanvas" width="1280" height="720"></canvas>
  <div id="spatialDock" aria-hidden="true"></div>

  <!-- TOP BROADCAST BAR -->
  <header class="topbar">
    <div class="tb-left">
      <div class="on-air"><span class="on-air-dot"></span>ON AIR</div>
      <div class="brand-name">NEAL FRAZIER<span>×</span>NULLAI</div>
      <nav class="stage-tabs" aria-label="Broadcast stages">
        <span class="stage-tab active" id="tab-sites">01 SITES</span>
        <span class="stage-tab" id="tab-hall">02 HALL</span>
        <span class="stage-tab" id="tab-gpu">03 GPU</span>
        <span class="stage-tab" id="tab-promo">04 ADS</span>
        <span class="stage-tab" id="tab-world">05 WORLD</span>
        <span class="stage-tab" id="tab-social">06 IG</span>
      </nav>
    </div>
    <div class="tb-right">
      <span class="chip cyan">100 SITES <b id="mAutopilot">99/100</b></span>
      <span class="chip em">UP <b id="mSites">12/12</b></span>
      <span class="chip gold">EPYC <b id="mLoad">--</b></span>
      <span class="clock" id="mClock">--:-- ET</span>
    </div>
  </header>
  <div class="stage-rail" aria-hidden="true"><i id="stageRailFill"></i></div>

  <!-- STAGE 1: 100 WEBSITES LIVE WALL -->
  <section class="stage active" id="stage-sites">
    <div class="sites-grid">
      <div class="browser-shell">
        <div class="browser-bar">
          <div class="win-dots"><i></i><i></i><i></i></div>
          <div class="addr" id="sUrl">https://1nc0gn30.github.io/</div>
          <span class="live-badge" id="sStatus">LIVE ON PAGES</span>
        </div>
        <div class="iframe-box">
          <iframe id="sIframe" title="Live 100 Websites Build Showcase" sandbox="allow-scripts allow-same-origin"></iframe>
        </div>
      </div>
      <aside class="sites-side surface">
        <div>
          <div class="eyebrow">100 Websites · Season 3</div>
          <div class="big-kpi" id="sKpi">99<span>/100</span></div>
          <div class="kpi-sub">Built autonomously with <span class="em-mark">Gemini Helium Medium</span></div>
          <div class="prog-track"><div class="prog-fill" id="sProg"></div></div>
          <div class="site-meta-box">
            <div class="eyebrow gold" id="sDayCat">DAY 27 · FEATURED LIVE BUILD</div>
            <div class="site-name-lg" id="sName">Loading latest site…</div>
            <div class="site-sub-sm" id="sMeta">Auto-deployed to GitHub Pages &amp; Netlify</div>
          </div>
        </div>
        <div>
          <div class="qr-card">
            <img id="sQr" src="/api/qr.svg?text=https%3A%2F%2Fwww.nealfrazier.tech%2Fautopilot-100" alt="Scan to open live website">
            <div>
              <strong>Scan to Open Live</strong>
              <small id="sQrUrl">nealfrazier.tech/autopilot-100</small>
            </div>
          </div>
          <div class="next-box" id="sNext"><b>TRACKER:</b> nealfrazier.tech/autopilot-100 (auto-syncs every 30s)</div>
        </div>
      </aside>
    </div>
  </section>

  <!-- STAGE 2 (02 HALL): THE 100-SITE HALL 3D MUSEUM SHOWCASE -->
  <section class="stage" id="stage-hall">
    <div class="hall-layout">
      <div class="hall-frame">
        <div class="hall-frame-bar">
          <div class="hall-frame-badge" id="hBadge">3D CORRIDOR · DUAL LIVE CRT TVs</div>
          <div class="hall-thumbs">
            <span class="hall-pill active" id="hPill0">01 CORRIDOR</span>
            <span class="hall-pill" id="hPill1">02 CINEMA MODAL</span>
          </div>
        </div>
        <img id="hHeroImg" src="/social-asset/museum-hall.jpg" alt="The 100-Site Hall obsidian-ivory 3D museum with live CRT TV screens">
      </div>
      <aside class="hall-info surface">
        <div>
          <div class="eyebrow gold">Season 3 Finale · Exhibit #100</div>
          <h2 class="hall-title">The 100-Site Hall</h2>
          <p class="hall-desc">Walk an obsidian-ivory vaulted Three.js gallery where every wall plaque turns on as a <span class="em-mark gold">live CRT TV</span> with static-glitch boot &amp; power-off collapse.</p>
          <ul class="hall-feats">
            <li><strong>Proximity TVs</strong> — auto-tune live within 16.5m, shut down &gt; 19m</li>
            <li><strong>Cinema Modal</strong> — click any screen for live preview + build log</li>
            <li><strong>Smooth Controls</strong> — Scroll/WASD walk, Q/E turn, drag look</li>
          </ul>
          <div class="hall-stats">
            <div class="hall-stat"><strong>100</strong><small>Sites</small></div>
            <div class="hall-stat"><strong>99</strong><small>Wall TVs</small></div>
            <div class="hall-stat"><strong>$0</strong><small>Open Access</small></div>
          </div>
        </div>
        <div class="qr-card">
          <img src="/api/qr.svg?text=https%3A%2F%2F1nc0gn30.github.io%2Fautopilot-100-museum%2F" alt="Scan to walk The 100-Site Hall 3D Museum">
          <div>
            <strong>Walk the 3D Museum</strong>
            <small>1nc0gn30.github.io/autopilot-100-museum</small>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <!-- STAGE 3: COLAB TESLA T4 GPU ART GALLERY -->
  <section class="stage" id="stage-gpu">
    <div class="gpu-layout">
      <div>
        <div class="gpu-frame vf-corners">
          <img id="gHeroImg" src="/art-asset/t4-cyber-astrolabe/still.png" alt="Google Colab Tesla T4 GPU Artwork">
          <div class="gpu-overlay-tag" id="gBadge">COLAB TESLA T4 CUDA · $0 IDLE</div>
          <div class="gpu-spec-strip" id="gSpecs"><span><b>ENGINE:</b> Tesla T4 CUDA</span><span><b>FRAMES:</b> --</span><span><b>RENDER:</b> --</span></div>
        </div>
        <div class="gpu-thumbs" id="gThumbs"></div>
      </div>
      <aside class="gpu-info surface">
        <div>
          <div class="eyebrow gold">Google Colab CLI · GPU Forge</div>
          <h2 class="gpu-title" id="gTitle">T4 Cyber Astrolabe</h2>
          <p class="gpu-desc" id="gDesc">Automated raymarched fractal loops, 360° skyboxes, and 1024×1024 PBR material spheres baked remotely on <span class="em-mark gold">Google Colab Tesla T4</span> GPUs with zero idle spend.</p>
          <div class="stat-grid-2">
            <div class="stat-tile"><strong>52</strong><small>Colab GPU Runs</small></div>
            <div class="stat-tile"><strong>16</strong><small>Quest 3S PBR Packs</small></div>
            <div class="stat-tile"><strong>10</strong><small>Raymarched Works</small></div>
            <div class="stat-tile"><strong>$0</strong><small>Idle Cloud Spend</small></div>
          </div>
        </div>
        <div class="qr-card">
          <img src="/api/qr.svg?text=https%3A%2F%2Fnullai.tech" alt="Scan to visit NullAI">
          <div>
            <strong>Explore NullAI &amp; VR Assets</strong>
            <small>nullai.tech · ChromaFlow MR v1.0.4</small>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <!-- STAGE 3: LIVE 18-AD ENGINE + 12-TILE DAILY STACK -->
  <section class="stage" id="stage-promo">
    <div class="promo-layout">
      <article class="hero-promo" id="pCard">
        <div>
          <div class="ad-top-row">
            <span class="hp-tag" id="pTag">UNIFIED PLATFORM</span>
            <span class="ad-idx" id="pIdx">AD 01 / 20</span>
          </div>
          <div class="hp-brand" id="pBrand">ZOTH</div>
          <h2 class="hp-name" id="pName">Build With AI On Your Own Machine — 88 Free Tools</h2>
          <p class="hp-sub" id="pSub">Zoth Studio, ZothOS v3.4, ZothOS-Lite v1.3, and ZothNet v1.7 live on zoth.tech.</p>
          <ul class="hp-bullets" id="pBullets"></ul>
        </div>
        <div>
          <div class="ad-prog"><i id="pProg" style="width:5%"></i></div>
          <div class="hp-footer">
            <div>
              <span class="hp-cta-pill" id="pCta">OPEN ZOTH.TECH</span>
              <div class="hp-url" id="pUrl">zoth.tech</div>
              <div class="hp-open">100% Free &amp; Open-Access · Zero Paywalls</div>
            </div>
            <img class="hp-qr" id="pQr" src="/api/qr.svg?text=https%3A%2F%2Fzoth.tech" alt="Scan to open product">
          </div>
        </div>
      </article>
      <section class="tools-panel surface">
        <div class="tools-head">
          <h2>Daily Stack · Zoth · NullAI · 1nc0gn30 · RAWR</h2>
          <span>12 LIVE PRODUCTS</span>
        </div>
        <div class="tools-grid" id="pToolsGrid"></div>
      </section>
    </div>
  </section>

  <!-- STAGE 4: WIDE-OPEN 3D WORLD BADGES -->
  <div class="world-badge-bar" id="worldBar">
    <span class="w-pill">3D WORLD OF ZOTH · <b>UNOBSTRUCTED STAGE</b></span>
    <span class="w-pill">CO-HOST: <b>GEMINI HELIUM MEDIUM</b></span>
  </div>

  <!-- STAGE 5: INSTAGRAM LAST 5 REELS + NEXT TO GENERATE -->
  <section class="stage" id="stage-social">
    <div class="social-layout">
      <aside class="social-hero surface">
        <div>
          <div class="sh-img-wrap">
            <img id="igHeroImg" src="/social-asset/rawr-live.webp" alt="RAWR DinoRAWR Teaching AI Live">
            <span class="sh-badge" id="igHeroBadge">@DINORAWRAI · LIVE SERIES</span>
          </div>
          <div class="eyebrow em" style="margin-top:12px">Instagram Media Feed</div>
          <h2 class="sh-title">Last 5 Reels + Next Queue</h2>
          <p class="sh-sub">Public <span class="em-mark em">@dinorawrai</span> reel covers pulled as broadcast media, paired with the exact assets our tools generate next.</p>
          <div class="ig-stats">
            <div class="ig-stat"><strong>@dinorawrai</strong><small>15 public posts · 6 reels linked</small></div>
            <div class="ig-stat"><strong>@nealfraziertech</strong><small>228 followers · 360 posts</small></div>
          </div>
        </div>
        <div class="qr-card" style="margin-top:10px">
          <img src="/api/qr.svg?text=https%3A%2F%2Fwww.instagram.com%2Fdinorawrai%2F" alt="Scan to follow @dinorawrai on Instagram">
          <div>
            <strong>Follow on Instagram</strong>
            <small>instagram.com/dinorawrai</small>
          </div>
        </div>
      </aside>
      <div class="social-right">
        <div class="reels-panel surface">
          <div class="panel-hdr">
            <h2>Last 5 Grabbed Reels · @dinorawrai</h2>
            <span>CROPPED 16:9 · PUBLIC OG MEDIA</span>
          </div>
          <div class="reels-row" id="igReelsRow"></div>
        </div>
        <div class="nextgen-panel surface">
          <div class="panel-hdr">
            <h2>What To Generate Next · Production Queue</h2>
            <span>MAPPED TO ZOTH &amp; COLAB TOOLS</span>
          </div>
          <div class="ng-grid" id="igNextGrid"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- BOTTOM BROADCAST LOWER-THIRD DECK -->
  <footer class="bottom-deck" id="bottomDeck">
    <div class="voice-row">
      <div class="spk-wrap">
        <div class="spk-avatar" id="spkAvatar">GB</div>
        <div>
          <div class="spk-name" id="spkName">GHOSTBYTE</div>
          <div class="spk-role" id="spkRole">● GEMINI HELIUM MEDIUM</div>
        </div>
      </div>
      <div class="spk-line" id="spkLine">Welcome to Neal Frazier Tech × NullAI Live — Unified Zoth on zoth.tech, Notified on notified.space, RAWR AI on rawrai.fun, and The 100-Site Hall 3D CRT Museum.</div>
      <div class="eq-box">
        <div class="eq-title" id="trkTitle">Midnight Sovereign</div>
        <div class="eq-sub" id="trkSub">Lo-Fi Chillhop · 84 BPM</div>
        <div class="trk-prog"><i id="trkProg"></i></div>
        <div class="eq-bars" id="eqBars">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
        </div>
      </div>
    </div>
    <div class="ticker-row">
      <div class="ticker-label">LIVE FEED</div>
      <div class="ticker-track">
        <div class="ticker-text" id="tickerText">UNIFIED ZOTH (88 FREE TOOLS) AT ZOTH.TECH · NOTIFIED OFFLINE ANDROID VAULT AT NOTIFIED.SPACE · #100 3D CRT MUSEUM AT 1NC0GN30.GITHUB.IO/AUTOPILOT-100-MUSEUM · DINORAWR (@DINORAWRAI) AT RAWRAI.FUN · 215 PUBLIC REPOS (143 1NC0GN30 + 72 NULLAITECH) · 52 COLAB TESLA T4 GPU RUNS ($0 IDLE)   ·   UNIFIED ZOTH (88 FREE TOOLS) AT ZOTH.TECH · NOTIFIED OFFLINE ANDROID VAULT AT NOTIFIED.SPACE · #100 3D CRT MUSEUM AT 1NC0GN30.GITHUB.IO/AUTOPILOT-100-MUSEUM · DINORAWR (@DINORAWRAI) AT RAWRAI.FUN</div>
      </div>
    </div>
  </footer>

<script src="/world-engine.js"></script>
<script>
(() => {
  const STAGES = ['sites', 'hall', 'gpu', 'promo', 'world', 'social'];
  const STAGE_DURATIONS = { sites: 16000, hall: 16000, gpu: 13000, promo: 15000, world: 13000, social: 15000 };
  const HALL_VIEWS = [
    { src: '/social-asset/museum-hall.jpg', badge: '3D CORRIDOR · DUAL LIVE CRT TVs' },
    { src: '/social-asset/museum-modal.jpg', badge: 'CINEMA MODAL · LIVE SITE PREVIEW + BUILD LOG' },
  ];
  let hallIdx = 0;
  const qs = new URLSearchParams(location.search);
  const pinnedStage = STAGES.includes(qs.get('stage')) ? qs.get('stage') : null;
  let stageIdx = pinnedStage ? STAGES.indexOf(pinnedStage) : 0;
  let activeStage = STAGES[stageIdx];

  const ACCENTS = ['#22D3EE', '#F5B82E', '#10B981', '#A78BFA'];
  const FALLBACK_ADS = [
    { brand: 'Zoth', tag: 'UNIFIED PLATFORM', headline: 'Build With AI On Your Own Machine — 88 Free Tools', tagline: 'Zoth Studio, ZothOS v3.4, Lite v1.3 & ZothNet v1.7 now live on zoth.tech.', bullets: ['88 local tools: 43 Web/WebGPU + 45 CLI', 'Zero paywalls, zero logins, zero telemetry', 'Source on github.com/NullAITech/zoth'], cta: 'OPEN ZOTH.TECH', url: 'https://zoth.tech', displayUrl: 'zoth.tech' },
    { brand: 'The 100-Site Hall', tag: '3D MUSEUM · #100', headline: 'Walk All 99 Sites Inside a Live CRT Gallery', tagline: 'Obsidian-ivory vaulted Three.js corridor with static-glitch proximity TVs.', bullets: ['CRT static boot & collapse power-off', 'Live-screen Exhibit Cinema Modal on click', 'Scroll/WASD walk, Q/E turn & drag look'], cta: 'WALK THE HALL', url: 'https://1nc0gn30.github.io/autopilot-100-museum/', displayUrl: '1nc0gn30.github.io/autopilot-100-museum' },
    { brand: 'Notified', tag: 'OFFLINE ANDROID', headline: 'Offline Notification Vault With Zero Internet', tagline: 'SQLite search, noise maps & optional Gemma/Qwen LiteRT-LM on-device AI.', bullets: ['Zero internet permission required', 'Visual noise maps across every app', '100% local Android privacy vault'], cta: 'GET NOTIFIED', url: 'https://notified.space', displayUrl: 'notified.space' },
    { brand: 'RAWR · DinoRAWR', tag: 'FREE AI COURSE', headline: 'RAWR Teaches AI Live — 9 Free Lessons', tagline: 'Plain-English AI basics, free ebook, and daily reels on @dinorawrai.', bullets: ['Zero jargon · zero 40-minute webinars', 'Free downloadable AI Basics ebook', '5 recent reels featured on Stage 06'], cta: 'OPEN RAWRAI.FUN', url: 'https://rawrai.fun', displayUrl: 'rawrai.fun' },
  ];

  const IG_REELS = [
    { code: 'B02', dur: '2:53', title: 'How AI Learns', take: 'Data → tokens → guesses checked → dials tuned.', img: '/social-asset/01-b02-how-ai-learns-crop.jpg' },
    { code: 'B03', dur: '3:10', title: 'How to Talk to AI', take: '4 ingredients: WHO · WHAT · TONE · FORMAT.', img: '/social-asset/02-b03-how-to-talk-to-ai-crop.jpg' },
    { code: 'B04', dur: '3:18', title: 'Using AI Safe', take: 'Hallucinations, bias & 30s safety checklist.', img: '/social-asset/03-b04-using-ai-safe-crop.jpg' },
    { code: 'T01', dur: '3:31', title: 'ChatGPT vs Claude', take: 'Speed & ecosystem vs long careful thinking.', img: '/social-asset/04-t01-chatgpt-vs-claude-crop.jpg' },
    { code: 'T02', dur: '3:47', title: 'Text-to-Image AI', take: 'Subject · Style · Lighting · Composition.', img: '/social-asset/05-t02-text-to-image-ai-crop.jpg' },
  ];

  const NEXT_GEN = [
    { step: '01 · REEL T03', title: 'AI Writes Your Code', desc: 'Copilot, Cursor, Cline & OpenCode 9:16 video + cover.', tool: 'REMOTION + AUDIO ENGINE', cls: 'c-em' },
    { step: '02 · REEL T04', title: 'Hidden AI Lineup', desc: 'Grok, Perplexity, Poe & open models side-by-side.', tool: 'ZOTH STUDIO + HYPERFRAMES', cls: 'c-cyan' },
    { step: '03 · REEL T05', title: 'What AI Costs', desc: '$0 → $20 → API pennies visual ladder reel.', tool: 'NANO BANANA + CAPCUT', cls: 'c-gold' },
    { step: '04 · S3 FINALE', title: '100 Sites Wrap Cut', desc: 'Fast-cut showcase of all 100 shipped autopilot sites.', tool: 'AUTOPILOT CAPTURE SUITE', cls: '' },
    { step: '05 · DEV DROP', title: 'ChromaFlow + Held', desc: 'Quest 3S MR clip + Held v4.1 private AI promo.', tool: 'COLAB T4 + QUEST 3S', cls: 'c-gold' },
  ];

  const IG_HEROES = [
    { src: '/social-asset/rawr-live.webp', badge: '@DINORAWRAI · LIVE SERIES' },
    { src: '/social-asset/rawr-teaching.webp', badge: 'RAWR · 9 FREE AI LESSONS' },
  ];
  let igHeroIdx = 0;

  let adsList = FALLBACK_ADS;
  let adIdx = 0;
  let latestPreview = null;
  let lastIframeSrc = '';
  let gallery = [];
  let gpuIdx = 0;
  let eqBars = Array.from(document.querySelectorAll('#eqBars i'));
  let lastSpk = false;
  let latestApps = null;
  let lastTickerRaw = '';

  const world = window.WorldOfZothEngine ? new window.WorldOfZothEngine(document.getElementById('worldCanvas')) : null;

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function emphasisLead(text) {
    const t = String(text || '');
    const parts = t.split(/([:—·])/);
    if (parts.length >= 3 && parts[0].length <= 28) {
      return '<strong>' + esc(parts[0].trim()) + '</strong> ' + esc(parts[1]) + ' ' + esc(parts.slice(2).join('').trim());
    }
    const words = t.split(' ');
    if (words.length >= 4) {
      return '<strong>' + esc(words.slice(0, 2).join(' ')) + '</strong> ' + esc(words.slice(2).join(' '));
    }
    return esc(t);
  }

  function highlightSubtitle(text) {
    let out = esc(text || '');
    out = out.replace(/(\\b\\d+\\s*(?:of|\\/)\\s*100\\b|\\b444\\b|\\b215\\b|\\b143\\b|\\b88\\b|\\b76\\b|\\b72\\b|\\b56\\b|\\b52\\b|\\b18\\b|\\b16\\b|\\bv\\d+\\.\\d+(?:\\.\\d+)?\\b|\\$0\\b)/gi, '<span class="hl-gold">$1</span>');
    out = out.replace(/(nealfrazier\\.tech(?:\\/autopilot-100)?|zoth\\.tech|zoth\\.nullai\\.tech|notified\\.space|rawrai\\.fun|rawr-ai\\.netlify\\.app|nullai\\.tech|757tech\\.pro|1nc0gn30\\.si|1nc0gn30\\.github\\.io(?:\\/autopilot-100-museum)?|NullAITech|@dinorawrai|1nc0gn30|Gemini Helium Medium|DinoRAWR|ChromaFlow MR|Unified Zoth|The 100-Site Hall|Notified|ZothNet|GhostByte)/gi, '<span class="hl-cyan">$1</span>');
    return out;
  }

  function renderIgStage() {
    const row = document.getElementById('igReelsRow');
    if (row) {
      row.innerHTML = IG_REELS.map((r) =>
        '<article class="reel-card">' +
          '<div class="reel-thumb">' +
            '<img src="' + r.img + '" alt="@dinorawrai ' + esc(r.title) + ' Instagram Reel cover">' +
            '<span class="reel-code">' + esc(r.code) + '</span>' +
            '<span class="reel-dur">' + esc(r.dur) + '</span>' +
          '</div>' +
          '<div class="reel-body">' +
            '<div class="reel-title">' + esc(r.title) + '</div>' +
            '<div class="reel-take">' + esc(r.take) + '</div>' +
            '<div class="reel-foot">● LIVE ON @DINORAWRAI</div>' +
          '</div>' +
        '</article>'
      ).join('');
    }
    const ng = document.getElementById('igNextGrid');
    if (ng) {
      ng.innerHTML = NEXT_GEN.map((n) =>
        '<article class="ng-card ' + n.cls + '">' +
          '<div>' +
            '<div class="ng-step">' + esc(n.step) + '</div>' +
            '<div class="ng-title">' + esc(n.title) + '</div>' +
            '<div class="ng-desc">' + esc(n.desc) + '</div>' +
          '</div>' +
          '<div class="ng-tool">' + esc(n.tool) + '</div>' +
        '</article>'
      ).join('');
    }
  }

  let stageStartedAt = Date.now();
  function updateStageRail() {
    const rail = document.getElementById('stageRailFill');
    if (!rail) return;
    if (pinnedStage) { rail.style.transform = 'scaleX(1)'; return; }
    const dur = STAGE_DURATIONS[activeStage] || 15000;
    const frac = Math.max(0, Math.min(1, (Date.now() - stageStartedAt) / dur));
    rail.style.transform = 'scaleX(' + frac.toFixed(3) + ')';
  }

  function applyStage(name) {
    activeStage = name;
    stageStartedAt = Date.now();
    for (const s of STAGES) {
      const el = document.getElementById('stage-' + s);
      const tab = document.getElementById('tab-' + s);
      if (el) el.classList.toggle('active', s === name);
      if (tab) {
        tab.classList.toggle('active', s === name);
        tab.classList.toggle('brass', s === 'hall' && s === name);
        tab.classList.toggle('gold', s === 'gpu' && s === name);
        tab.classList.toggle('em', s === 'promo' && s === name);
        tab.classList.toggle('violet', s === 'social' && s === name);
      }
    }
    const wb = document.getElementById('worldBar');
    if (wb) wb.classList.toggle('show', name === 'world');

    if (world && typeof world.setPaused === 'function') {
      world.setPaused(name !== 'world');
    }

    const ifr = document.getElementById('sIframe');
    if (ifr) {
      if (name === 'sites' && latestPreview?.iframeUrl) {
        if (ifr.src.indexOf(latestPreview.iframeUrl) === -1) ifr.src = latestPreview.iframeUrl;
      } else if (name !== 'sites' && ifr.getAttribute('src') !== 'about:blank') {
        ifr.src = 'about:blank';
        lastIframeSrc = '';
      }
    }

    if (name === 'hall') {
      hallIdx = 0;
      const hv = HALL_VIEWS[hallIdx];
      document.getElementById('hHeroImg').src = hv.src;
      document.getElementById('hBadge').textContent = hv.badge;
      document.getElementById('hPill0').classList.add('active');
      document.getElementById('hPill1').classList.remove('active');
    }
    if (name === 'gpu') renderGpuPiece();
    if (name === 'promo') { adIdx = (adIdx + 1) % adsList.length; renderAd(); }
    if (name === 'social') {
      igHeroIdx = (igHeroIdx + 1) % IG_HEROES.length;
      const h = IG_HEROES[igHeroIdx];
      document.getElementById('igHeroImg').src = h.src;
      document.getElementById('igHeroBadge').textContent = h.badge;
    }
  }

  function scheduleNextStage() {
    if (pinnedStage) return;
    setTimeout(() => {
      stageIdx = (stageIdx + 1) % STAGES.length;
      applyStage(STAGES[stageIdx]);
      scheduleNextStage();
    }, STAGE_DURATIONS[activeStage] || 15000);
  }

  function setTicker(txt) {
    const clean = String(txt || '').trim();
    if (!clean || clean === lastTickerRaw) return;
    lastTickerRaw = clean;
    document.getElementById('tickerText').textContent = clean + '   ·   ' + clean + '   ·   ';
  }

  function renderPreview(p) {
    if (!p || !p.dirName) return;
    latestPreview = p;
    const total = p.totalCount || 100;
    const live = p.liveCount || 0;
    document.getElementById('mAutopilot').textContent = live + '/' + total;
    document.getElementById('sKpi').innerHTML = live + '<span>/' + total + '</span>';
    document.getElementById('sProg').style.width = Math.max(4, Math.min(100, Math.round((live / total) * 100))) + '%';
    document.getElementById('sUrl').textContent = p.liveUrl || p.plannedUrl || ('live://100-sites/' + p.dirName);
    document.getElementById('sStatus').textContent = p.isBuilding ? 'BUILDING LIVE' : String(p.status || 'LIVE').toUpperCase();
    document.getElementById('sDayCat').textContent = 'DAY ' + (p.day || '?') + ' · ' + String(p.category || 'BUILD').toUpperCase();
    document.getElementById('sName').textContent = '#' + String(p.siteId || 0).padStart(3, '0') + ' ' + (p.name || p.dirName);
    document.getElementById('sMeta').textContent = (p.lineCount || 0).toLocaleString() + ' lines · ' + (Number(p.sizeBytes || 0) / 1024).toFixed(1) + ' KB · ' + (p.model || 'gemini-helium-medium');
    if (p.qrUrl) document.getElementById('sQr').src = p.qrUrl;
    document.getElementById('sQrUrl').textContent = String(p.liveUrl || 'nealfrazier.tech/autopilot-100').replace('https://', '').replace('http://', '');
    if (p.nextUp) {
      document.getElementById('sNext').innerHTML = '<b>NEXT UP:</b> #' + String(p.nextUp.id).padStart(3, '0') + ' ' + esc(p.nextUp.name) + ' (Day ' + esc(p.nextUp.day) + ')';
    }
    if (latestApps) renderTools(latestApps);
    if (activeStage === 'sites' && p.iframeUrl && p.iframeUrl !== lastIframeSrc) {
      lastIframeSrc = p.iframeUrl;
      document.getElementById('sIframe').src = p.iframeUrl;
    }
  }

  function renderGpuPiece() {
    if (!gallery.length) return;
    const item = gallery[gpuIdx % gallery.length];
    const src = item.loopUrl || item.stillUrl || ('/art-asset/' + item.id + '/still.png');
    document.getElementById('gHeroImg').src = src;
    document.getElementById('gBadge').textContent = String(item.gpu || 'COLAB TESLA T4').toUpperCase() + ' · ' + (gpuIdx % gallery.length + 1) + '/' + gallery.length;
    document.getElementById('gTitle').textContent = item.title || item.id;
    document.getElementById('gDesc').textContent = item.description || item.subtitle || 'Procedural raymarched CUDA shader & PBR asset forged via Google Colab CLI with $0 idle spend.';
    const sp = document.getElementById('gSpecs');
    if (sp) {
      const gpuLabel = esc(item.gpu || 'Tesla T4');
      const framesLabel = item.frames ? esc(item.frames) : '1';
      const rMs = item.renderMs ? (Number(item.renderMs).toFixed(0) + 'ms') : 'CUDA';
      sp.innerHTML = '<span><b>GPU:</b> ' + gpuLabel + '</span><span><b>FRAMES:</b> ' + framesLabel + '</span><span><b>RENDER:</b> ' + rMs + '</span><span><b>SLOT:</b> ' + ((gpuIdx % gallery.length) + 1) + '/' + gallery.length + '</span>';
    }
    const th = document.getElementById('gThumbs');
    th.innerHTML = gallery.slice(0, 10).map((g, i) =>
      '<div class="gpu-thumb ' + (i === (gpuIdx % gallery.length) ? 'active' : '') + '"><img src="' + (g.stillUrl || g.loopUrl || ('/art-asset/' + g.id + '/still.png')) + '" alt="' + esc(g.title || g.id || 'GPU Artwork') + '"></div>'
    ).join('');
  }

  function renderAd() {
    const a = adsList[adIdx % adsList.length];
    const c = ACCENTS[adIdx % ACCENTS.length];
    const card = document.getElementById('pCard');
    card.style.borderColor = c;
    const tag = document.getElementById('pTag');
    tag.textContent = a.tag || 'FEATURED';
    tag.style.color = c;
    tag.style.borderColor = c;
    tag.style.background = 'rgba(255,255,255,0.05)';
    document.getElementById('pIdx').textContent = 'AD ' + String((adIdx % adsList.length) + 1).padStart(2, '0') + ' / ' + String(adsList.length).padStart(2, '0');
    document.getElementById('pBrand').textContent = String(a.brand || 'NULLAI').toUpperCase();
    document.getElementById('pName').textContent = a.headline || a.name || a.brand;
    document.getElementById('pSub').textContent = a.tagline || a.sub || '';
    const bullets = Array.isArray(a.bullets) ? a.bullets : [];
    document.getElementById('pBullets').innerHTML = bullets.slice(0, 3).map((b) =>
      '<li style="border-left-color:' + c + '">' + emphasisLead(b) + '</li>'
    ).join('');
    document.getElementById('pProg').style.width = Math.round((((adIdx % adsList.length) + 1) / adsList.length) * 100) + '%';
    document.getElementById('pProg').style.background = c;
    const cta = document.getElementById('pCta');
    cta.textContent = a.cta || 'OPEN FREE';
    cta.style.background = c;
    const url = a.url || 'https://zoth.nullai.tech';
    document.getElementById('pUrl').textContent = a.displayUrl || String(url).replace('https://', '').replace('http://', '');
    document.getElementById('pQr').src = '/api/qr.svg?text=' + encodeURIComponent(url);
  }

  function renderTools(apps) {
    const grid = document.getElementById('pToolsGrid');
    if (!grid || !Array.isArray(apps)) return;
    latestApps = apps;
    const liveCount = latestPreview?.liveCount;
    const totalCount = latestPreview?.totalCount || 100;
    grid.innerHTML = apps.slice(0, 12).map((a) => {
      let ver = a.version || '';
      if (liveCount && String(a.name || '').includes('100 Websites')) {
        ver = liveCount + '/' + totalCount;
      }
      const acc = a.accent === 'gold' ? 'acc-gold' : (a.accent === 'em' ? 'acc-em' : 'acc-cyan');
      return '<div class="tool-card ' + acc + '">' +
        '<div>' +
          '<div class="tool-top"><span class="tool-name">' + esc(a.name || '') + '</span><span class="tool-ver">' + esc(ver) + '</span></div>' +
          '<div class="tool-plat">' + esc(a.platform || '') + '</div>' +
        '</div>' +
        '<div class="tool-desc">' + esc(a.detail || '') + '</div>' +
      '</div>';
    }).join('');
  }

  function pollTelemetry() {
    fetch('/api/telemetry').then((r) => r.json()).then((tel) => {
      if (world) world.setTelemetry(tel);
      const sites = Array.isArray(tel.sites) ? tel.sites : [];
      const ok = sites.filter((s) => s.ok).length;
      document.getElementById('mSites').textContent = ok + '/' + (sites.length || 12);
      document.getElementById('mLoad').textContent = Number(tel.sys?.load1 || 0).toFixed(2);
      document.getElementById('mClock').textContent = tel.etTime || '';
      if (Array.isArray(tel.artGallery) && tel.artGallery.length && !gallery.length) {
        gallery = tel.artGallery;
        renderGpuPiece();
      }
      if (Array.isArray(tel.ads?.ads) && tel.ads.ads.length) {
        const wasFallback = adsList === FALLBACK_ADS;
        adsList = tel.ads.ads;
        if (wasFallback) { adIdx = 0; renderAd(); }
      }
      if (Array.isArray(tel.ecosystemApps)) renderTools(tel.ecosystemApps);
      const tickerStr = typeof tel.tickerCustom === 'string' ? tel.tickerCustom : tel.tickerCustom?.text;
      if (tickerStr) setTicker(tickerStr);
    }).catch(() => {});
  }

  function pollAudio() {
    fetch('/api/audio').then((r) => r.json()).then((aud) => {
      if (world) world.setAudio(aud);
      const h = aud.host || {};
      const tr = aud.track || {};
      const isHost = h.speaker === '1nc0gn30';
      const isAnn = h.speaker === 'announcer';
      const sn = document.getElementById('spkName');
      const av = document.getElementById('spkAvatar');
      const bd = document.getElementById('bottomDeck');
      sn.textContent = h.displayName || 'GHOSTBYTE';
      sn.className = 'spk-name' + (isHost ? ' gold' : (isAnn ? ' em' : ''));
      av.textContent = isHost ? '1N' : (isAnn ? 'SA' : 'GB');
      av.className = 'spk-avatar' + (isHost ? ' gold' : (isAnn ? ' em' : ''));
      if (bd) bd.className = 'bottom-deck' + (isHost ? ' spk-gold' : (isAnn ? ' spk-em' : ''));
      document.getElementById('spkRole').textContent = h.speaking ? '● ON MIC · GEMINI HELIUM MEDIUM' : '● STANDBY · RADIO ON AIR';
      if (h.line) document.getElementById('spkLine').innerHTML = highlightSubtitle(h.line);
      document.getElementById('trkTitle').textContent = tr.title || 'Midnight Sovereign';
      document.getElementById('trkSub').textContent = (tr.genre || 'Lo-Fi') + ' · ' + (tr.bpm || 84) + ' BPM';
      const tp = document.getElementById('trkProg');
      if (tp) tp.style.width = Math.max(4, Math.min(100, Math.round(Number(tr.progress || 0.2) * 100))) + '%';
      lastSpk = Boolean(h.speaking);
    }).catch(() => {});
  }

  function pollPreview() {
    fetch('/api/dev-preview').then((r) => r.json()).then((d) => {
      if (d && d.ok) renderPreview(d);
    }).catch(() => {});
  }

  function connectSse() {
    try {
      const es = new EventSource('/api/events');
      es.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'reload') { location.reload(); return; }
          if (msg.type === 'dev_preview' && msg.preview) renderPreview(msg.preview);
        } catch {}
      };
      es.onerror = () => { try { es.close(); } catch {} setTimeout(connectSse, 4000); };
    } catch { setTimeout(connectSse, 5000); }
  }

  setInterval(() => {
    const t = Date.now() / 220;
    for (let i = 0; i < eqBars.length; i++) {
      const h = lastSpk ? (6 + Math.abs(Math.sin(t * 2.1 + i * 0.7)) * 12) : (4 + Math.abs(Math.sin(t + i * 0.5)) * 7);
      eqBars[i].style.height = Math.round(h) + 'px';
    }
    updateStageRail();
  }, 160);

  setInterval(() => {
    if (activeStage === 'hall') {
      hallIdx = (hallIdx + 1) % HALL_VIEWS.length;
      const hv = HALL_VIEWS[hallIdx];
      document.getElementById('hHeroImg').src = hv.src;
      document.getElementById('hBadge').textContent = hv.badge;
      document.getElementById('hPill0').classList.toggle('active', hallIdx === 0);
      document.getElementById('hPill1').classList.toggle('active', hallIdx === 1);
    }
    if (activeStage === 'gpu' && gallery.length) {
      gpuIdx = (gpuIdx + 1) % gallery.length;
      renderGpuPiece();
    }
    if (activeStage === 'promo' && adsList.length) {
      adIdx = (adIdx + 1) % adsList.length;
      renderAd();
    }
  }, 5500);

  renderIgStage();
  renderAd();
  applyStage(activeStage);
  pollTelemetry();
  pollAudio();
  pollPreview();
  connectSse();
  scheduleNextStage();
  setInterval(pollTelemetry, 8000);
  setInterval(pollAudio, 1200);
  setInterval(pollPreview, 6000);
})();
</script>
</body>
</html>`;
