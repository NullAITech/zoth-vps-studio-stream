import { FONT_FACE_CSS } from './fonts.mjs';

export const STUDIO_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#050706">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="/manifest.json">
<link rel="icon" type="image/svg+xml" href="/icon.svg">
<title>Zoth Sovereign VPS — Studio Broadcast Director v11</title>
<style>
${FONT_FACE_CSS}
:root {
  --bg: #050706;
  --surf: #0B100E;
  --surf2: #101815;
  --surf3: #16221D;
  --gold: #D4AF37;
  --gold-bright: #F4D06F;
  --gold-dim: rgba(212, 175, 55, 0.30);
  --em: #34D399;
  --cyan: #38BDF8;
  --red: #EF4444;
  --ink: #F5F5F2;
  --ink-2: #B7C4BC;
  --dim: #7C8F85;
  --hair: rgba(245, 245, 242, 0.09);
  --display: "Syne", "Space Grotesk", "DejaVu Sans", system-ui, sans-serif;
  --sans: "Space Grotesk", "DejaVu Sans", system-ui, sans-serif;
  --mono: "JetBrains Mono", "Liberation Mono", monospace;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  min-height: 100%;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(ellipse 68% 42% at 50% 0%, rgba(212, 175, 55, 0.085), transparent 70%),
    radial-gradient(ellipse 46% 36% at 12% 100%, rgba(52, 211, 153, 0.055), transparent 65%),
    linear-gradient(rgba(245, 245, 242, 0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(245, 245, 242, 0.02) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 32px 32px, 32px 32px;
}
.wrap {
  position: relative;
  z-index: 1;
  max-width: 1500px;
  margin: 0 auto;
  padding: 16px 18px 28px;
  display: grid;
  gap: 14px;
}
.topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(14, 21, 18, 0.94), rgba(9, 14, 12, 0.96));
  border: 1px solid var(--gold-dim);
  box-shadow: inset 0 1px 0 rgba(244, 208, 111, 0.16), 0 10px 28px rgba(0, 0, 0, 0.45);
}
.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.air-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 6px;
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  background: rgba(239, 68, 68, 0.16);
  border: 1px solid rgba(239, 68, 68, 0.55);
  color: #FECACA;
  flex-shrink: 0;
}
.air-pill.offline {
  background: rgba(245, 245, 242, 0.06);
  border-color: var(--hair);
  color: var(--dim);
}
.air-pill i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--red);
  box-shadow: 0 0 10px var(--red);
  animation: pulseDot 1.6s ease-in-out infinite;
}
.air-pill.offline i { background: var(--dim); box-shadow: none; animation: none; }
@keyframes pulseDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.brand-txt h1 {
  font-family: var(--display);
  font-size: clamp(16px, 2vw, 20px);
  font-weight: 800;
  letter-spacing: 0.02em;
}
.brand-txt h1 span { color: var(--gold-bright); }
.brand-txt p {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--dim);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-top: 2px;
}
.top-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.metric-chip {
  font-family: var(--mono);
  font-size: 11px;
  padding: 6px 10px;
  border-radius: 7px;
  background: var(--surf2);
  border: 1px solid var(--hair);
  color: var(--ink-2);
  white-space: nowrap;
}
.metric-chip b { color: var(--gold-bright); font-variant-numeric: tabular-nums; }
.metric-chip b.em { color: var(--em); }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--ink);
  font-family: var(--mono);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.15s ease;
}
.btn:hover { border-color: var(--gold); background: var(--surf3); }
.btn:active { transform: translateY(1px); }
.btn.gold {
  background: linear-gradient(135deg, #F4D06F, #D4AF37);
  border-color: #FFF3C4;
  color: #050706;
}
.btn.gold:hover { filter: brightness(1.06); }
.btn.em { border-color: rgba(52, 211, 153, 0.48); color: var(--em); background: rgba(52, 211, 153, 0.10); }
.btn.cyan { border-color: rgba(56, 189, 248, 0.48); color: var(--cyan); background: rgba(56, 189, 248, 0.10); }
.btn.danger { border-color: rgba(239, 68, 68, 0.45); color: #FCA5A5; background: rgba(239, 68, 68, 0.08); }
.btn.sm { min-height: 32px; padding: 0 10px; font-size: 10px; }

/* RESPONSIVE BROADCAST DESK GRID (v10: Zero-gap 2-column desktop + priority-ordered mobile) */
.desk-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(380px, 456px);
  gap: 14px;
  align-items: start;
}
.desk-col-main, .desk-col-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.area-ops { grid-column: 1 / -1; }

.art-picker {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 7px;
}
.art-pick {
  position: relative;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid var(--hair);
  background: #050706;
  cursor: pointer;
  padding: 0;
  color: var(--ink-2);
  display: grid;
  grid-template-rows: 58px auto;
  text-align: center;
}
.art-pick:hover { border-color: var(--gold); }
.art-pick.pinned { border-color: var(--gold-bright); box-shadow: 0 0 12px rgba(244, 208, 111, 0.32); }
.art-pick img { width: 100%; height: 58px; object-fit: cover; display: block; }
.art-pick span { font-family: var(--mono); font-size: 8.5px; padding: 4px 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mode-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.mode-pill {
  min-height: 32px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 9.6px;
  font-weight: 700;
  cursor: pointer;
}
.mode-pill.active { border-color: var(--gold-bright); color: #050706; background: var(--gold-bright); }
.mode-pill.on-cyan { border-color: var(--cyan); color: var(--cyan); background: rgba(56, 189, 248, 0.14); }

.ad-list { display: grid; gap: 7px; max-height: 320px; overflow-y: auto; }
.ad-item {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--surf2);
  border: 1px solid var(--hair);
}
.ad-item.paused { opacity: 0.55; }
.ad-item img { width: 44px; height: 44px; border-radius: 5px; background: #F5F5F2; display: block; }
.ad-item-title { font-size: 12.5px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ad-item-sub { font-family: var(--mono); font-size: 9.5px; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
.ad-actions { display: flex; flex-wrap: wrap; gap: 5px; justify-content: flex-end; }
.ad-stat-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border-radius: 7px; background: #050706; border: 1px solid var(--hair); font-family: var(--mono); font-size: 10px; color: var(--ink-2); }
.ad-stat-bar b { color: var(--gold-bright); }

.speaker-pills-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.voice-rack {
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 8px;
  padding: 10px 11px;
  display: grid;
  gap: 8px;
}
.voice-audio-el { width: 100%; height: 34px; display: none; }
.voice-audio-el.show { display: block; }
.pl-chip { cursor: pointer; }
.pl-chip:hover { border-color: var(--gold); color: var(--gold-bright); }

.card {
  background: linear-gradient(180deg, rgba(14, 21, 18, 0.92), rgba(9, 14, 12, 0.95));
  border: 1px solid var(--hair);
  border-radius: 12px;
  padding: 14px 16px;
  display: grid;
  gap: 12px;
  min-width: 0;
  box-shadow: inset 0 1px 0 rgba(244, 208, 111, 0.10), 0 10px 26px rgba(0, 0, 0, 0.42);
}
.card.gold-edge { border-color: var(--gold-dim); }
.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--hair);
}
.card-head h2 {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold-bright);
}
.card-head span {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--dim);
  letter-spacing: 0.08em;
}
.head-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.seg-toggle {
  display: inline-flex;
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 7px;
  padding: 2px;
  gap: 2px;
}
.seg-toggle button {
  min-height: 30px;
  padding: 0 10px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.seg-toggle button.active {
  background: var(--gold);
  color: #050706;
}
.monitor-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: #050706;
  border: 1px solid rgba(212, 175, 55, 0.36);
}
.monitor-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 1280px;
  height: 720px;
  border: 0;
  transform-origin: top left;
  pointer-events: none;
}
.monitor-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: none;
}
.monitor-shell.mode-snap .monitor-iframe { display: none; }
.monitor-shell.mode-snap .monitor-img { display: block; }

/* ATEM DUAL-MONITOR STUDIO SPLIT (PREVIEW A | PROGRAM B) */
.monitors-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.monitors-wrap.split-ab {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}
.pvw-box { display: none; min-width: 0; }
.monitors-wrap.split-ab .pvw-box { display: grid; gap: 6px; }
.pgm-box { display: grid; gap: 6px; min-width: 0; }
.tally-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 4px 9px;
  border-radius: 6px;
}
.tally-bar.pvw { background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.44); color: var(--em); }
.tally-bar.pgm { background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.5); color: #FECACA; }
.monitor-shell.pvw-edge { border-color: rgba(52, 211, 153, 0.55); }
.cut-bar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 11px;
  border-radius: 8px;
  background: rgba(212, 175, 55, 0.08);
  border: 1px solid var(--gold-dim);
}
.cut-bar.show { display: flex; flex-wrap: wrap; }
.cut-bar span { font-family: var(--mono); font-size: 10px; color: var(--ink-2); }
.cut-bar b { color: var(--gold-bright); }

/* LIVE DUAL TELEMETRY SPARKLINE BAR */
.spark-strip {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.spark-card {
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 8px;
  padding: 7px 10px;
  display: grid;
  gap: 5px;
  min-width: 0;
}
.spark-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--dim);
  letter-spacing: 0.08em;
}
.spark-card-head b { color: var(--em); font-variant-numeric: tabular-nums; }
.spark-card canvas { width: 100%; height: 34px; display: block; }

/* SHOW RUNDOWN SEQUENCER */
.rundown-box {
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 8px;
  padding: 9px 11px;
  display: grid;
  gap: 8px;
}
.rundown-box.live { border-color: var(--cyan); box-shadow: 0 0 14px rgba(56, 189, 248, 0.14); }
.rundown-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-family: var(--mono);
  font-size: 10px;
  color: var(--cyan);
  letter-spacing: 0.1em;
}
.rundown-presets { display: grid; gap: 5px; }
.rd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--surf2);
  border: 1px solid var(--hair);
  font-size: 11.5px;
}
.rd-row small { display: block; font-family: var(--mono); font-size: 9px; color: var(--dim); margin-top: 1px; }

/* CHYRON PRESET CHIPS */
.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.preset-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 28px;
  padding: 0 8px;
  border-radius: 5px;
  background: #050706;
  border: 1px solid var(--hair);
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 9.2px;
  cursor: pointer;
}
.preset-chip:hover { border-color: var(--gold); color: var(--gold-bright); }
.preset-chip i { width: 6px; height: 6px; border-radius: 50%; background: var(--gold); }
.preset-chip.style-cyan i { background: var(--cyan); }
.preset-chip.style-em i { background: var(--em); }
.preset-chip.style-crimson i { background: var(--red); }
.monitor-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--mono);
  font-size: 10.5px;
  color: var(--dim);
}
.pipe-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.pipe-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 5px;
  background: var(--surf2);
  border: 1px solid var(--hair);
  font-family: var(--mono);
  font-size: 10px;
  color: var(--ink-2);
}
.pipe-pill i { width: 6px; height: 6px; border-radius: 50%; background: var(--dim); }
.pipe-pill.ok { border-color: rgba(52, 211, 153, 0.35); color: var(--em); }
.pipe-pill.ok i { background: var(--em); box-shadow: 0 0 6px var(--em); }

/* SCENE DIRECTOR */
.scene-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.scene-btn {
  min-height: 46px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--surf2);
  border: 1px solid var(--hair);
  color: var(--ink);
  font-family: var(--mono);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  transition: all 0.2s ease;
}
.scene-btn.span-all { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; }
.scene-btn small { font-size: 9px; font-weight: 500; color: var(--dim); letter-spacing: 0.04em; }
.scene-btn:hover { border-color: var(--gold); }
.scene-btn.active {
  background: linear-gradient(135deg, rgba(244, 208, 111, 0.22), rgba(212, 175, 55, 0.08));
  border-color: var(--gold-bright);
  color: var(--gold-bright);
  box-shadow: 0 0 14px rgba(212, 175, 55, 0.18);
}
.scene-btn.active small { color: var(--ink-2); }
.hotkey-hint {
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--dim);
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 6px;
  padding: 6px 9px;
}
.hotkey-hint kbd {
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.12);
  padding: 1px 4px;
  border-radius: 3px;
}
.macro-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.macro-btn {
  min-height: 36px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--hair);
  background: #050706;
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 9.6px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
}
.macro-btn:hover { border-color: var(--gold); color: var(--gold-bright); background: var(--surf2); }
.macro-btn.span-all { grid-column: 1 / -1; border-color: rgba(52, 211, 153, 0.4); color: var(--em); }
.log-box {
  background: #050706;
  border: 1px solid var(--hair);
  border-radius: 8px;
  padding: 9px 11px;
  font-family: var(--mono);
  font-size: 10px;
  line-height: 1.48;
  color: var(--ink-2);
  max-height: 280px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
.cadence-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.cadence-row label {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--dim);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.cadence-pills { display: flex; gap: 5px; flex-wrap: wrap; }
.cadence-pills button {
  min-height: 32px;
  min-width: 40px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}
.cadence-pills button.active { border-color: var(--gold-bright); color: var(--gold-bright); background: rgba(212, 175, 55, 0.14); }

/* PBR 16-PACK SPOTLIGHT DIRECTOR */
.pbr-picker {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 7px;
}
.pbr-pick {
  position: relative;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid var(--hair);
  background: #050706;
  cursor: pointer;
  padding: 0;
  color: var(--ink-2);
  display: grid;
  grid-template-rows: 52px auto;
  text-align: center;
  transition: border-color 0.2s ease, transform 0.15s ease;
}
.pbr-pick:hover { border-color: var(--gold); transform: translateY(-1px); }
.pbr-pick.pinned { border-color: var(--gold-bright); box-shadow: 0 0 12px rgba(244, 208, 111, 0.32); }
.pbr-pick img { width: 100%; height: 52px; object-fit: cover; display: block; }
.pbr-pick span {
  font-family: var(--mono);
  font-size: 8.4px;
  padding: 4px 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pbr-pick.pinned::after {
  content: "PIN";
  position: absolute;
  top: 3px;
  right: 3px;
  font-family: var(--mono);
  font-size: 7px;
  font-weight: 700;
  background: var(--gold-bright);
  color: #050706;
  padding: 1px 4px;
  border-radius: 3px;
}

/* AUDIO DECK & CO-HOST PRODUCER */
.audio-now {
  background: var(--surf2);
  border: 1px solid var(--hair);
  border-radius: 9px;
  padding: 10px 12px;
  display: grid;
  gap: 7px;
}
.audio-now-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.audio-now-title { font-weight: 700; font-size: 13.5px; color: var(--ink); }
.audio-now-meta { font-family: var(--mono); font-size: 10px; color: var(--cyan); }
.audio-prog { height: 4px; background: rgba(245, 245, 242, 0.08); border-radius: 99px; overflow: hidden; }
.audio-prog i { display: block; height: 100%; width: 10%; background: linear-gradient(90deg, var(--gold), var(--em)); transition: width 0.35s linear; }
.playlist-strip {
  display: flex;
  gap: 5px;
  overflow-x: auto;
  padding-bottom: 5px;
  scrollbar-width: thin;
  scrollbar-color: rgba(212, 175, 55, 0.42) #050706;
}
.playlist-strip::-webkit-scrollbar,
.transcript-list::-webkit-scrollbar,
.ops-list::-webkit-scrollbar { height: 5px; width: 5px; }
.playlist-strip::-webkit-scrollbar-track,
.transcript-list::-webkit-scrollbar-track,
.ops-list::-webkit-scrollbar-track { background: #050706; border-radius: 99px; }
.playlist-strip::-webkit-scrollbar-thumb,
.transcript-list::-webkit-scrollbar-thumb,
.ops-list::-webkit-scrollbar-thumb { background: rgba(212, 175, 55, 0.42); border-radius: 99px; }
.preview-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}
.preview-bar span {
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--dim);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-right: 4px;
}
.prev-pill {
  min-height: 28px;
  padding: 0 8px;
  border-radius: 5px;
  border: 1px solid var(--hair);
  background: #050706;
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  cursor: pointer;
}
.prev-pill.active { border-color: var(--cyan); color: var(--cyan); background: rgba(56, 189, 248, 0.12); }
.pl-chip {
  flex: 0 0 auto;
  padding: 4px 8px;
  border-radius: 5px;
  background: #050706;
  border: 1px solid var(--hair);
  font-family: var(--mono);
  font-size: 9.2px;
  color: var(--dim);
  white-space: nowrap;
}
.pl-chip.now {
  border-color: var(--em);
  color: var(--em);
  background: rgba(52, 211, 153, 0.1);
}

.live-quote {
  background: rgba(5, 7, 6, 0.72);
  border: 1px solid var(--hair);
  border-left: 3px solid var(--gold);
  border-radius: 7px;
  padding: 9px 11px;
  display: grid;
  gap: 4px;
}
.live-quote.ghost { border-left-color: var(--cyan); }
.live-quote-head {
  display: flex;
  justify-content: space-between;
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
}
.live-quote.ghost .live-quote-head { color: var(--cyan); }
.live-quote p { font-size: 12px; line-height: 1.4; color: var(--ink-2); }
.transcript-list {
  display: grid;
  gap: 5px;
  max-height: 112px;
  overflow-y: auto;
}
.tx-line {
  font-size: 11px;
  line-height: 1.35;
  color: var(--dim);
  padding: 5px 8px;
  border-radius: 5px;
  background: rgba(5, 7, 6, 0.55);
}
.tx-line b { font-family: var(--mono); font-size: 9.5px; color: var(--gold-bright); margin-right: 5px; }
.tx-line.ghost b { color: var(--cyan); }

.speaker-pills {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}
.sp-pill {
  min-height: 38px;
  border-radius: 7px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}
.sp-pill.active-gold { border-color: var(--gold-bright); color: var(--gold-bright); background: rgba(212, 175, 55, 0.14); }
.sp-pill.active-cyan { border-color: var(--cyan); color: var(--cyan); background: rgba(56, 189, 248, 0.14); }

.field-group { display: grid; gap: 7px; }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--mono);
  font-size: 10px;
  color: var(--dim);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
input[type="text"], textarea, select {
  width: 100%;
  min-height: 40px;
  padding: 8px 11px;
  border-radius: 8px;
  border: 1px solid rgba(245, 245, 242, 0.14);
  background: #050706;
  color: var(--ink);
  font-family: var(--sans);
  font-size: 13px;
  outline: none;
}
textarea { min-height: 66px; resize: vertical; line-height: 1.38; }
input:focus, textarea:focus, select:focus { border-color: var(--gold); }
.btn-row { display: flex; flex-wrap: wrap; gap: 8px; }
.btn-row .btn { flex: 1; }

/* CHYRON LIVE PREVIEW */
.chyron-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 7px;
  background: #050706;
  border: 1px solid var(--gold);
  font-size: 11.5px;
  overflow: hidden;
  white-space: nowrap;
}
.chyron-preview.style-cyan { border-color: var(--cyan); }
.chyron-preview.style-em { border-color: var(--em); }
.chyron-preview.style-crimson { border-color: #F87171; }
.chyron-preview b {
  font-family: var(--mono);
  font-size: 9px;
  padding: 2px 6px;
  border-radius: 3px;
  background: var(--gold);
  color: #050706;
  flex-shrink: 0;
}
.chyron-preview.style-cyan b { background: var(--cyan); }
.chyron-preview.style-em b { background: var(--em); }
.chyron-preview.style-crimson b { background: #EF4444; color: #FFF; }
.chyron-preview strong { font-family: var(--display); font-size: 12px; color: var(--ink); overflow: hidden; text-overflow: ellipsis; }
.chyron-preview span { font-family: var(--mono); font-size: 10px; color: var(--cyan); overflow: hidden; text-overflow: ellipsis; }
.style-pills { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; }
.style-pills button {
  min-height: 32px;
  border-radius: 6px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--ink-2);
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 700;
  cursor: pointer;
}
.style-pills button.active { border-color: var(--gold-bright); color: var(--gold-bright); background: rgba(212, 175, 55, 0.14); }

/* OPS INSPECTOR TABS */
.ops-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.ops-tab {
  min-height: 34px;
  padding: 0 11px;
  border-radius: 7px;
  border: 1px solid var(--hair);
  background: var(--surf2);
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.ops-tab.active { border-color: var(--gold-bright); color: #050706; background: var(--gold-bright); }
.ops-pane { display: none; }
.ops-pane.active { display: block; }

.fleet-table {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
.fleet-mini {
  background: var(--surf2);
  border: 1px solid var(--hair);
  border-radius: 7px;
  padding: 8px 10px;
  display: grid;
  gap: 3px;
  min-width: 0;
}
.fleet-mini.running { border-color: rgba(244, 208, 111, 0.55); }
.fleet-mini-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
}
.fleet-mini-top span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fleet-mini-top b { font-family: var(--mono); font-size: 10px; color: var(--gold-bright); flex-shrink: 0; }
.fleet-mini-sub {
  font-family: var(--mono);
  font-size: 9.8px;
  color: var(--dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ops-list { display: grid; gap: 6px; max-height: 310px; overflow-y: auto; }
.ops-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 7px;
  background: var(--surf2);
  border: 1px solid var(--hair);
  font-family: var(--mono);
  font-size: 10.5px;
}
.ops-row a { color: var(--cyan); text-decoration: none; }
.ops-row a:hover { text-decoration: underline; }
.badge-pill {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 9px;
  font-weight: 700;
  background: rgba(52, 211, 153, 0.14);
  color: var(--em);
}
.badge-pill.gold { background: rgba(212, 175, 55, 0.16); color: var(--gold-bright); }

.site-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.site-chip {
  background: var(--surf2);
  border: 1px solid var(--hair);
  border-radius: 7px;
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 10.5px;
  min-width: 0;
}
.site-chip b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); }
.site-chip span { color: var(--em); flex-shrink: 0; font-variant-numeric: tabular-nums; }

.studio-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--hair);
  font-family: var(--mono);
  font-size: 10.5px;
  color: var(--dim);
}
.studio-footer a { color: var(--gold-bright); text-decoration: none; }
.studio-footer a:hover { text-decoration: underline; }
.toast-msg {
  position: fixed;
  bottom: 18px;
  right: 18px;
  z-index: 60;
  padding: 10px 15px;
  border-radius: 8px;
  background: rgba(11, 16, 14, 0.96);
  border: 1px solid var(--gold);
  color: var(--ink);
  font-family: var(--mono);
  font-size: 11px;
  opacity: 0;
  transform: translateY(10px);
  pointer-events: none;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-msg.show { opacity: 1; transform: translateY(0); }

@media (max-width: 1119px) {
  .desk-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "monitor"
      "director"
      "world"
      "art"
      "ads"
      "audio"
      "chyron"
      "pbr"
      "ops"
      "ticker";
  }
  .desk-col-main, .desk-col-side { display: contents; }
  .area-monitor { grid-area: monitor; }
  .area-director { grid-area: director; }
  .area-world { grid-area: world; }
  .area-art { grid-area: art; }
  .area-ads { grid-area: ads; }
  .area-pbr { grid-area: pbr; }
  .area-audio { grid-area: audio; }
  .area-ops { grid-area: ops; grid-column: auto; }
  .area-chyron { grid-area: chyron; }
  .area-ticker { grid-area: ticker; }
  .monitors-wrap.split-ab { grid-template-columns: minmax(0, 1fr); }
  .art-picker { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pbr-picker { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .fleet-table { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .wrap { padding: 12px 12px 24px; gap: 12px; }
  .field-row { grid-template-columns: minmax(0, 1fr); }
  .spark-strip { grid-template-columns: minmax(0, 1fr); }
  .speaker-pills-3 { grid-template-columns: minmax(0, 1fr); }
  .art-picker { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ad-item { grid-template-columns: 40px minmax(0, 1fr); }
  .ad-actions { grid-column: 1 / -1; justify-content: flex-start; }
  .pbr-picker { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .fleet-table { grid-template-columns: minmax(0, 1fr); }
  .site-strip { grid-template-columns: minmax(0, 1fr); }
}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <div class="brand">
      <span class="air-pill" id="airPill"><i></i><span id="airTxt">CHECKING</span></span>
      <div class="brand-txt">
        <h1>VPS STUDIO <span>DIRECTOR</span></h1>
        <p>Sovereign 24/7 X Broadcast Console · v11.0 3D World of Zoth + Velvet Voices</p>
      </div>
    </div>
    <div class="top-right">
      <span class="metric-chip">LOAD <b id="mLoad">--</b></span>
      <span class="metric-chip">RAM <b id="mRam">--</b></span>
      <span class="metric-chip">CLOCK <b class="em" id="mClock">--:--</b></span>
      <a class="btn" href="/" target="_blank" rel="noopener">Raw HUD</a>
      <a class="btn" href="/api/snapshot.png?download=1">Save PNG</a>
      <button class="btn cyan" type="button" id="btnReloadKiosk">Reload On-Air</button>
    </div>
  </header>

  <main class="desk-layout">
    <div class="desk-col-main">
    <!-- PROGRAM & PREVIEW MONITOR (SINGLE OR ATEM SPLIT A/B) -->
    <section class="card gold-edge area-monitor">
      <div class="card-head">
        <h2>Broadcast Monitor · 1280×720</h2>
        <div class="head-controls">
          <div class="seg-toggle" role="tablist" aria-label="Layout Mode">
            <button type="button" class="active" id="layoutSingleBtn">Single</button>
            <button type="button" id="layoutSplitBtn">Studio A/B</button>
          </div>
          <div class="seg-toggle" role="tablist" aria-label="Monitor Source">
            <button type="button" class="active" id="modeIframeBtn">Live HUD</button>
            <button type="button" id="modeSnapBtn">Xvfb Frame</button>
          </div>
        </div>
      </div>
      <div class="monitors-wrap" id="monitorsWrap">
        <div class="pvw-box">
          <div class="tally-bar pvw"><span>PREVIEW BUS (LOCAL)</span><span id="pvwSceneTag">01 BRIDGE</span></div>
          <div class="monitor-shell pvw-edge" id="pvwShell">
            <iframe class="monitor-iframe" id="pvwIframe" src="/?scene=bridge" title="Preview Bus Stage"></iframe>
          </div>
        </div>
        <div class="pgm-box">
          <div class="tally-bar pgm" id="pgmTallyBar" style="display:none"><span>PROGRAM · ON AIR</span><span id="pgmSceneTag">AUTO</span></div>
          <div class="monitor-shell" id="monitorShell">
            <iframe class="monitor-iframe" id="monitorIframe" src="/" title="Live VPS Broadcast HUD Preview"></iframe>
            <img class="monitor-img" id="monitorImg" alt="Live Xvfb 1280x720 Broadcast Frame">
          </div>
        </div>
      </div>
      <div class="cut-bar" id="cutBar">
        <span>STAGED IN PREVIEW: <b id="cutTargetLabel">01 BRIDGE</b></span>
        <button type="button" class="btn gold sm" id="btnCutToAir">Cut Preview To Air</button>
      </div>
      <div class="preview-bar" id="previewBar">
        <span>Preview Bus</span>
        <button type="button" class="prev-pill active" data-prev="">Follow Air</button>
        <button type="button" class="prev-pill" data-prev="bridge">01 Bridge</button>
        <button type="button" class="prev-pill" data-prev="empire">02 Empire</button>
        <button type="button" class="prev-pill" data-prev="forge">03 Forge</button>
        <button type="button" class="prev-pill" data-prev="topology">04 Topo</button>
        <button type="button" class="prev-pill" data-prev="velocity">05 Velocity</button>
        <button type="button" class="prev-pill" data-prev="ecosystem">06 Apps</button>
        <button type="button" class="prev-pill" data-prev="art">07 Art Lab</button>
        <button type="button" class="prev-pill" data-prev="sponsor">08 Sponsor</button>
      </div>
      <div class="spark-strip">
        <div class="spark-card">
          <div class="spark-card-head"><span>EPYC CPU LOAD (ROLLING)</span><b id="sparkLoadVal">--</b></div>
          <canvas id="studioCpuCanvas" width="360" height="68"></canvas>
        </div>
        <div class="spark-card">
          <div class="spark-card-head"><span>CO-HOST MIC &amp; VOICE LEVEL</span><b id="sparkMicVal" style="color:var(--gold-bright)">STANDBY</b></div>
          <canvas id="studioMicCanvas" width="360" height="68"></canvas>
        </div>
      </div>
      <div class="monitor-foot">
        <div class="pipe-pills">
          <span class="pipe-pill" id="pFfmpeg"><i></i>FFmpeg RTMP</span>
          <span class="pipe-pill" id="pAudio"><i></i>Audio Engine</span>
          <span class="pipe-pill" id="pChrome"><i></i>Chromium Kiosk</span>
          <span class="pipe-pill" id="pXvfb"><i></i>Xvfb :99</span>
        </div>
        <span id="streamEtime">ENC UPTIME: --</span>
      </div>
    </section>

    <!-- 3D WORLD OF ZOTH DIRECTOR (CAMERA, POP-UP WINDOWS & CREW FOCUS) -->
    <section class="card gold-edge area-world">
      <div class="card-head">
        <h2>3D World of Zoth · Camera &amp; Narration Pop-Up Director</h2>
        <div class="head-controls">
          <button type="button" class="btn sm gold" id="btnWorldCelebrate">★ Skybeam Celebrate</button>
          <button type="button" class="btn sm" id="btnWorldBadges">Badges: ON</button>
        </div>
      </div>
      <div class="mode-pills" id="worldPopupPills">
        <button type="button" class="mode-pill active" data-wpop="auto_narration">Narration-Synced Pop-Ups</button>
        <button type="button" class="mode-pill" data-wpop="always_open">Always-Open Spatial Cards</button>
        <button type="button" class="mode-pill" data-wpop="ambient_clean">Pure 3D World (Hide Pop-Ups)</button>
      </div>
      <div class="field-row">
        <select id="worldCamSelect" aria-label="3D World Camera Preset">
          <option value="auto">Camera: Auto Narration &amp; Tour</option>
          <option value="plaza">Camera: Pantheon Plaza &amp; Hearth</option>
          <option value="hosts">Camera: Hosts Close-Up (1nc0gn30 × GhostByte)</option>
          <option value="citadel">Camera: Citadel Sentinel Towers</option>
          <option value="forge">Camera: GPU Forge &amp; PBR Orb</option>
          <option value="art">Camera: Quadro P1000 Art Monolith</option>
          <option value="velocity">Camera: Release Hangar &amp; Spires</option>
          <option value="topology">Camera: High Sovereign Lattice</option>
          <option value="sponsor">Camera: Sponsor Sky-Billboard</option>
          <option value="gate">Camera: Zoth Stargate Portal (Hero)</option>
          <option value="drone_cam">Camera: DRONE-01 Live Aerial Flyover</option>
          <option value="phone_cam">Camera: Agent Zoomed-In Live Phone Cam</option>
        </select>
        <select id="worldCharSelect" aria-label="Focus 1nc0gn30 or Pantheon Character">
          <option value="auto">Crew Focus: Auto Active Speaker</option>
          <option value="1nc0gn30">Follow: 1NC0GN30 (Host)</option>
          <option value="ghostbyte">Follow: GHOSTBYTE (Co-Host)</option>
          <option value="athena">Follow: ATHENA (AEO Sentinel)</option>
          <option value="lycan">Follow: LYCAN (CI Security)</option>
          <option value="mercury">Follow: MERCURY (PR Release)</option>
          <option value="ignis">Follow: IGNIS (Refactor Engine)</option>
          <option value="kitsune">Follow: KITSUNE (GPU Art)</option>
          <option value="nexus">Follow: NEXUS (PBR Forge)</option>
          <option value="chronos">Follow: CHRONOS (ZothOS)</option>
          <option value="aether">Follow: AETHER (Swarm)</option>
          <option value="shiba">Follow: PIXEL-SHIBA</option>
          <option value="neko">Follow: PIXEL-NEKO</option>
        </select>
        <select id="worldAtmSelect" aria-label="Colab CUDA 3D World Skybox Atmosphere">
          <option value="auto">Colab CUDA Skybox: Auto District Sync</option>
          <option value="obsidian_aurora">Skybox: Obsidian Aurora Sanctuary</option>
          <option value="solar_forge">Skybox: Solar GPU Forge Horizon</option>
          <option value="cyber_eclipse">Skybox: Quantum Cyber Eclipse</option>
          <option value="emerald_citadel">Skybox: Emerald Citadel Skyline</option>
        </select>
      </div>
      <div class="mode-pills" id="worldEventDeck" style="margin-top:8px">
        <button type="button" class="btn sm gold" data-wevent="pulse_wave">⚡ Lattice Pulse</button>
        <button type="button" class="btn sm cyan" data-wevent="ghostbyte_aurora">👻 GhostByte Aurora</button>
        <button type="button" class="btn sm cyan" data-wevent="cursorz_phone_cam">📱 Live Phone Cam</button>
        <button type="button" class="btn sm cyan" data-wevent="colab_forge_drop">🛸 Colab T4 Drop</button>
        <button type="button" class="btn sm cyan" data-wevent="stargate_warp">🌀 Stargate Warp</button>
        <button type="button" class="btn sm gold" data-wevent="meteor_shower">☄ Meteor Shower</button>
        <button type="button" class="btn sm gold" data-wevent="sponsor_blimp">🎈 Sponsor Blimp</button>
        <button type="button" class="btn sm gold" data-wevent="crew_huddle">◉ War-Room Huddle</button>
        <button type="button" class="btn sm" data-wevent="pr_launch">★ PR Rocket</button>
        <button type="button" class="btn sm em" data-wevent="sentinel_sweep">📡 Citadel Radar</button>
      </div>
    </section>

    <!-- GPU DIGITAL ART LAB DIRECTOR -->
    <section class="card gold-edge area-art">
      <div class="card-head">
        <h2>GPU Digital Art Lab · Quadro P1000 + Procedural Shaders</h2>
        <div class="head-controls">
          <button type="button" class="btn sm cyan" id="btnArtFullscreen">Full-Canvas Cinema: OFF</button>
          <button type="button" class="btn sm" id="btnArtDither">Bayer Dither: OFF</button>
          <button type="button" class="btn sm" id="btnArtAuto">Auto Rotate</button>
        </div>
      </div>
      <div class="mode-pills" id="artModePills">
        <button type="button" class="mode-pill active" data-art-mode="gpu_gallery">GPU 3D Gallery (6 Loops)</button>
        <button type="button" class="mode-pill" data-art-mode="clifford">Clifford Strange Attractor</button>
        <button type="button" class="mode-pill" data-art-mode="mandala">Sacred Cymatics Mandala</button>
        <button type="button" class="mode-pill" data-art-mode="flow_silk">Liquid Gold Flow Silk</button>
      </div>
      <div class="art-picker" id="artPicker"></div>
    </section>

    <!-- BROADCAST AD SPACES & SPONSOR MANAGER -->
    <section class="card gold-edge area-ads">
      <div class="card-head">
        <h2>Broadcast Ad Spaces &amp; Sponsor Manager</h2>
        <div class="head-controls">
          <button type="button" class="btn sm em" id="btnCornerAdToggle">Corner Dock: ON</button>
          <button type="button" class="btn sm danger" id="btnClearAds">Clear Live Ad</button>
        </div>
      </div>
      <div class="ad-stat-bar">
        <span>IMPRESSIONS <b id="adImpTotal">0</b> · BREAKS <b id="adBrkTotal">0</b></span>
        <div style="display:flex;align-items:center;gap:6px">
          <span>AUTO BREAK:</span>
          <select id="adAutoMin" aria-label="Auto Commercial Break Interval" style="min-height:28px;width:auto;padding:2px 8px;font-size:11px">
            <option value="0">Off (Manual)</option>
            <option value="5">Every 5 min</option>
            <option value="10">Every 10 min</option>
            <option value="15">Every 15 min</option>
          </select>
        </div>
      </div>
      <div class="ad-list" id="adList"></div>
      <details style="background:#050706;border:1px solid var(--hair);border-radius:8px;padding:9px 11px">
        <summary style="cursor:pointer;font-family:var(--mono);font-size:10.5px;color:var(--gold-bright);letter-spacing:0.09em">+ CREATE NEW SPONSOR AD / MEDIA SLOT</summary>
        <div class="field-group" style="margin-top:9px">
          <div class="field-row">
            <input id="newAdBrand" type="text" placeholder="Brand (e.g. Acme AI)" maxlength="36">
            <input id="newAdTag" type="text" placeholder="Tag (e.g. SPONSORED)" value="SPONSORED" maxlength="20">
          </div>
          <input id="newAdHead" type="text" placeholder="Headline (max 72 chars)" maxlength="72">
          <input id="newAdSub" type="text" placeholder="Tagline / Offer summary" maxlength="110">
          <div class="field-row">
            <input id="newAdUrl" type="text" placeholder="Target URL (auto-generates QR)" maxlength="100">
            <select id="newAdAccent" aria-label="Ad Accent Color">
              <option value="gold">24K Gold</option>
              <option value="cyan">Electric Cyan</option>
              <option value="em">Emerald Green</option>
              <option value="violet">Royal Violet</option>
              <option value="crimson">Crimson Alert</option>
            </select>
          </div>
          <input id="newAdBullets" type="text" placeholder="3 bullets separated by | (e.g. Free trial | 24/7 support | Scan QR)">
          <textarea id="newAdVoice" maxlength="320" placeholder="Optional Studio Announcer Voice Commercial Read script..."></textarea>
          <button type="button" class="btn gold sm" id="btnCreateAd">Save Sponsor Ad Creative</button>
        </div>
      </details>
    </section>

    <!-- QUEST 3S 16-PACK PBR MATERIAL SPOTLIGHT -->
    <section class="card area-pbr">
      <div class="card-head">
        <h2>Quest 3S PBR Spotlight Director</h2>
        <div class="head-controls">
          <span id="pbrPinLabel">AUTO ROTATE (16 PACKS)</span>
          <button type="button" class="btn sm" id="btnPbrAuto">Auto Rotate</button>
        </div>
      </div>
      <div class="pbr-picker" id="pbrPicker"></div>
    </section>
    </div>

    <div class="desk-col-side">
    <!-- SCENE DIRECTOR -->
    <section class="card gold-edge area-director">
      <div class="card-head">
        <h2>8-Scene Director</h2>
        <span id="sceneStatus">MODE: AUTO</span>
      </div>
      <div class="scene-grid" id="sceneGrid">
        <button type="button" class="scene-btn span-all" data-scene="auto"><span>AUTO CYCLE ALL 8 SCENES</span><small>Hands-free broadcast</small></button>
        <button type="button" class="scene-btn" data-scene="bridge">01 BRIDGE<small>Astrolabe + 3D PBR</small></button>
        <button type="button" class="scene-btn" data-scene="empire">02 EMPIRE<small>8-Site Matrix</small></button>
        <button type="button" class="scene-btn" data-scene="forge">03 FORGE<small>Rings + 16 PBR</small></button>
        <button type="button" class="scene-btn" data-scene="topology">04 TOPOLOGY<small>Mesh Canvas</small></button>
        <button type="button" class="scene-btn" data-scene="velocity">05 VELOCITY<small>24H Stacked Ops</small></button>
        <button type="button" class="scene-btn" data-scene="ecosystem">06 APPS<small>Android + Quest 3S</small></button>
        <button type="button" class="scene-btn" data-scene="art">07 ART LAB<small>Quadro GPU Shaders</small></button>
        <button type="button" class="scene-btn" data-scene="sponsor">08 SPONSOR<small>Commercial + QR</small></button>
        <button type="button" class="scene-btn span-all" data-scene="phone">09 LIVE PHONE SWARM<small>Zoth Cursorz × Muse Orchestration</small></button>
      </div>
      <div class="cadence-row">
        <label>Cycle Cadence</label>
        <div class="cadence-pills" id="cadencePills">
          <button type="button" data-sec="10">10s</button>
          <button type="button" data-sec="15">15s</button>
          <button type="button" data-sec="20" class="active">20s</button>
          <button type="button" data-sec="30">30s</button>
          <button type="button" data-sec="45">45s</button>
        </div>
      </div>
      <div class="hotkey-hint">Hotkeys: <kbd>0</kbd> Auto · <kbd>1</kbd>–<kbd>8</kbd> Scenes · <kbd>K</kbd> Skip Track · <kbd>R</kbd> Reload HUD</div>
      <div class="field-label-row"><span>1-Tap Show Macros (Scene + Chyron)</span></div>
      <div class="macro-grid" id="macroGrid">
        <button type="button" class="macro-btn" data-macro="ship_spotlight">Ship Spotlight</button>
        <button type="button" class="macro-btn" data-macro="pbr_showcase">PBR Showcase</button>
        <button type="button" class="macro-btn" data-macro="empire_green">Empire Green</button>
        <button type="button" class="macro-btn" data-macro="velocity_pulse">Velocity Pulse</button>
        <button type="button" class="macro-btn span-all" data-macro="return_auto">Clear Overlays &amp; Resume Auto Cycle</button>
      </div>
      <div class="rundown-box" id="rundownBox">
        <div class="rundown-head">
          <span>TIMED SHOW RUNDOWN SEQUENCER</span>
          <span id="rundownStatus">IDLE</span>
        </div>
        <div id="rundownActiveBar" style="display:none;gap:7px;align-items:center;justify-content:space-between">
          <span id="rundownStepTxt" style="font-family:var(--mono);font-size:10.5px;color:var(--ink)">Cue 1/6</span>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn sm cyan" id="btnRdNext">Next Cue</button>
            <button type="button" class="btn sm danger" id="btnRdStop">Stop</button>
          </div>
        </div>
        <div class="rundown-presets" id="rundownPresets"></div>
      </div>
    </section>

    <!-- AUDIO DECK & CO-HOST PRODUCER -->
    <section class="card area-audio">
      <div class="card-head">
        <h2>Audio Deck &amp; Co-Host Producer</h2>
        <span id="audioTrackIdx">01/12</span>
      </div>
      <div class="audio-now">
        <div class="audio-now-top">
          <div>
            <div class="audio-now-title" id="aTitle">Syncing Track...</div>
            <div class="audio-now-meta" id="aMeta">-- BPM</div>
          </div>
          <button type="button" class="btn em sm" id="btnSkipTrack">Skip Track</button>
        </div>
        <div class="audio-prog"><i id="aProg"></i></div>
        <div class="playlist-strip" id="playlistStrip"></div>
      </div>
      <div class="live-quote" id="liveQuoteBox">
        <div class="live-quote-head"><b id="aSpeaker">1NC0GN30 × GHOSTBYTE</b><span id="aState">STANDBY</span></div>
        <p id="aLine">Syncing live studio voice feed...</p>
      </div>
      <div class="transcript-list" id="txList"></div>
      <div class="field-group">
        <div class="speaker-pills-3">
          <button type="button" class="sp-pill active-gold" id="spIncog" data-sp="1nc0gn30">1NC0GN30 · Host</button>
          <button type="button" class="sp-pill" id="spGhost" data-sp="ghostbyte">GHOSTBYTE · AI</button>
          <button type="button" class="sp-pill" id="spAnn" data-sp="announcer">ANNOUNCER · Ads</button>
        </div>
        <div class="field-row">
          <select id="sayPreset" aria-label="Quick Studio Voice Cue">
            <option value="">Insert quick cue...</option>
            <option value="Welcome to the 24/7 Sovereign VPS livestream! All Zoth Studio tools are open-access and running live right now.">Welcome Intro</option>
            <option value="Check out our live NVIDIA GPU Art Lab and Quest 3S PBR forge streaming right now at zoth.nullai.tech.">GPU Art Spotlight</option>
            <option value="Want to advertise your startup or developer tool on our 24/7 broadcast? Scan the Sponsor QR code on screen or visit nealfrazier.tech.">Sponsor Read</option>
          </select>
          <select id="sayStinger" aria-label="Broadcast Intro Stinger">
            <option value="">No Stinger</option>
            <option value="ad_stinger">Gold Ad Chime</option>
            <option value="breaking_chime">Breaking Alert Chime</option>
          </select>
        </div>
        <div class="field-label-row">
          <label for="sayText">On-Air TTS Shoutout / Ad Read</label>
          <span id="sayCounter">0/320</span>
        </div>
        <textarea id="sayText" maxlength="320" placeholder="Type a live announcement or commercial read..."></textarea>
        <div class="btn-row">
          <button type="button" class="btn cyan" id="btnAuditionVoice">Audition Headphones</button>
          <button type="button" class="btn gold" id="btnQueueVoice">Queue On Air</button>
        </div>
        <audio id="voiceAuditionPlayer" class="voice-audio-el" controls></audio>

        <div class="voice-rack">
          <div class="field-label-row"><span>Studio Radio Voice Mastering · <b id="vRackPersona" style="color:var(--gold-bright)">1NC0GN30</b></span><span>-16 LUFS · DE-ESSED</span></div>
          <select id="vVoiceSelect" aria-label="Neural Voice Selection"></select>
          <div class="field-row">
            <select id="vDspSelect" aria-label="Broadcast DSP Mastering Preset">
              <option value="velvet_cohost">DSP: Velvet Co-Host (Warm De-Essed)</option>
              <option value="broadcast_warm">DSP: Broadcast Warm</option>
              <option value="cinema_deep">DSP: Cinema Deep</option>
              <option value="crisp_studio">DSP: Crisp Studio (Smooth)</option>
              <option value="natural_clean">DSP: Natural Clean</option>
            </select>
            <select id="vRateSelect" aria-label="Speaking Rate">
              <option value="-6%">Pace: -6% Deliberate</option>
              <option value="-4%">Pace: -4% Cinema</option>
              <option value="-2%">Pace: -2% Velvet</option>
              <option value="-1%">Pace: -1% Natural</option>
              <option value="+0%">Pace: 0% Standard</option>
              <option value="+2%">Pace: +2% Crisp</option>
            </select>
          </div>
          <div class="field-row">
            <select id="vPitchSelect" aria-label="Voice Pitch">
              <option value="-8Hz">Pitch: -8Hz Velvet Warm</option>
              <option value="-6Hz">Pitch: -6Hz Smooth</option>
              <option value="-3Hz">Pitch: -3Hz Deep</option>
              <option value="-1Hz">Pitch: -1Hz Warm</option>
              <option value="+0Hz">Pitch: 0Hz Natural</option>
            </select>
            <button type="button" class="btn em sm" id="btnSaveVoiceCfg">Save Live Voice</button>
          </div>
        </div>
      </div>
    </section>

    <!-- BROADCAST CHYRON / LOWER-THIRD STUDIO -->
    <section class="card area-chyron">
      <div class="card-head">
        <h2>Broadcast Chyron Studio</h2>
        <span id="alertState">IDLE</span>
      </div>
      <div class="chyron-preview" id="chyronPrev">
        <b id="prevBadge">BREAKING SHIP</b>
        <strong id="prevTitle">HELD v3.3 + QUEST 3S VR SHIPPED</strong>
        <span id="prevDetail">Tailscale App Hub · 10 Apps Live</span>
      </div>
      <div class="field-label-row"><span>Saved Chyron Presets (Click to Load)</span><button type="button" class="btn sm" id="btnSavePreset">+ Save Current</button></div>
      <div class="preset-chips" id="presetChips"></div>
      <div class="style-pills" id="stylePills">
        <button type="button" data-style="gold" class="active">GOLD</button>
        <button type="button" data-style="cyan">CYAN</button>
        <button type="button" data-style="em">EMERALD</button>
        <button type="button" data-style="crimson">ALERT</button>
      </div>
      <div class="field-group">
        <div class="field-row">
          <div>
            <div class="field-label-row"><label for="alertBadge">Badge</label></div>
            <input id="alertBadge" type="text" value="BREAKING SHIP" maxlength="24">
          </div>
          <div>
            <div class="field-label-row"><label for="alertDur">Duration</label></div>
            <select id="alertDur">
              <option value="15">15 seconds</option>
              <option value="25" selected>25 seconds</option>
              <option value="45">45 seconds</option>
              <option value="90">90 seconds</option>
            </select>
          </div>
        </div>
        <div class="field-label-row"><label for="alertTitle">Headline</label></div>
        <input id="alertTitle" type="text" placeholder="e.g. HELD v3.3 + QUEST 3S VR APPS SHIPPED" maxlength="84">
        <div class="field-label-row"><label for="alertDetail">Detail Subline</label></div>
        <input id="alertDetail" type="text" placeholder="e.g. Tailscale App Hub · 10 Apps Live" maxlength="96">
        <div class="btn-row">
          <button type="button" class="btn gold" id="btnFireAlert">Fire Chyron</button>
          <button type="button" class="btn danger" id="btnClearAlert">Clear Now</button>
        </div>
      </div>
    </section>

    <!-- TICKER BULLETIN OVERRIDE -->
    <section class="card area-ticker">
      <div class="card-head">
        <h2>Bottom Ship Log Ticker Bulletin</h2>
        <span id="tickerState">AUTO SHIP LOG</span>
      </div>
      <div class="field-group">
        <input id="tickerInput" type="text" maxlength="240" placeholder="Optional pinned bulletin prepended to the bottom marquee...">
        <div class="btn-row">
          <button type="button" class="btn em" id="btnSetTicker">Pin Bulletin</button>
          <button type="button" class="btn" id="btnClearTicker">Reset Auto</button>
        </div>
      </div>
    </section>
    </div>

    <!-- LIVE OPS INSPECTOR (6 TABS) -->
    <section class="card area-ops">
      <div class="card-head">
        <h2>Live Telemetry Inspector</h2>
        <span id="opsSummary">SYNCING LEDGER</span>
      </div>
      <div class="ops-tabs" role="tablist">
        <button type="button" class="ops-tab active" data-tab="fleet">Fleet (12)</button>
        <button type="button" class="ops-tab" data-tab="stream">Execution Log</button>
        <button type="button" class="ops-tab" data-tab="prs">Shipped PRs</button>
        <button type="button" class="ops-tab" data-tab="sites">Endpoints (8)</button>
        <button type="button" class="ops-tab" data-tab="apps">Scene 06 Apps</button>
        <button type="button" class="ops-tab" data-tab="logs">Broadcast Logs</button>
      </div>
      <div class="ops-pane active" id="pane-fleet"><div class="fleet-table" id="studioFleet"></div></div>
      <div class="ops-pane" id="pane-stream"><div class="ops-list" id="studioStream"></div></div>
      <div class="ops-pane" id="pane-prs"><div class="ops-list" id="studioPrs"></div></div>
      <div class="ops-pane" id="pane-sites"><div class="site-strip" id="studioSites"></div></div>
      <div class="ops-pane" id="pane-apps">
        <div class="ops-list" id="studioApps" style="margin-bottom:8px"></div>
        <div class="field-group">
          <div class="field-row">
            <input id="appName" type="text" placeholder="App name (e.g. Held)" maxlength="36">
            <input id="appVer" type="text" placeholder="Version (e.g. v3.4.0)" maxlength="16">
          </div>
          <div class="field-row">
            <input id="appPlat" type="text" placeholder="Platform (e.g. ANDROID · PLAY)" maxlength="24">
            <input id="appDetail" type="text" placeholder="Short status note" maxlength="56">
          </div>
          <div class="btn-row">
            <button type="button" class="btn em sm" id="btnAddApp">Add / Update App Card</button>
            <button type="button" class="btn sm" id="btnResetApps">Reset Default 8</button>
          </div>
        </div>
      </div>
      <div class="ops-pane" id="pane-logs">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px">
          <span style="font-family:var(--mono);font-size:10px;color:var(--dim)">AUDIO ENGINE &amp; KIOSK LOGS (SECRETS REDACTED)</span>
          <button type="button" class="btn sm" id="btnRefreshLogs">Refresh Logs</button>
        </div>
        <div class="log-box" id="studioLogs">Select tab or click Refresh Logs...</div>
      </div>
    </section>
  </main>

  <footer class="studio-footer">
    <span>Engineered by Neal Frazier Tech (@1nc0gn30) · NullAI Platform</span>
    <span>
      <a href="https://nullai.tech" target="_blank" rel="noopener">nullai.tech</a> ·
      <a href="https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X" target="_blank" rel="noopener">Buy Us a Coffee</a>
    </span>
  </footer>
</div>
<div class="toast-msg" id="toastMsg"></div>
<script>
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
let currentSceneMode = 'auto';
let currentCycleSec = 20;
let currentSpeaker = '1nc0gn30';
let currentAlertStyle = 'gold';
let currentPbrPin = null;
let monitorMode = 'iframe';
let splitLayout = false;
let stagedPreviewScene = 'bridge';
let playlistCache = [];
let ecosystemCache = [];
let presetsCache = [];
let voiceCatalog = [];
let voiceCfgCache = null;
let artStateCache = { mode: 'gpu_gallery', pieceId: null, fullscreen: false, ditherOverlay: false };
let adsStateCache = null;
let toastTimer = null;
const cpuHist = Array.from({ length: 40 }, () => 0.4);
const micHist = Array.from({ length: 40 }, () => ({ lvl: 0.04, sp: null }));

function notify(msg) {
  const el = document.getElementById('toastMsg');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function scaleMonitor() {
  const shell = document.getElementById('monitorShell');
  const frame = document.getElementById('monitorIframe');
  if (shell && frame && shell.clientWidth > 0) {
    frame.style.transform = 'scale(' + (shell.clientWidth / 1280).toFixed(5) + ')';
  }
  const pShell = document.getElementById('pvwShell');
  const pFrame = document.getElementById('pvwIframe');
  if (pShell && pFrame && pShell.clientWidth > 0) {
    pFrame.style.transform = 'scale(' + (pShell.clientWidth / 1280).toFixed(5) + ')';
  }
}
const monRo = new ResizeObserver(scaleMonitor);
monRo.observe(document.getElementById('monitorShell'));
monRo.observe(document.getElementById('pvwShell'));
scaleMonitor();

function setLayoutMode(isSplit) {
  splitLayout = isSplit;
  document.getElementById('monitorsWrap').classList.toggle('split-ab', isSplit);
  document.getElementById('layoutSingleBtn').classList.toggle('active', !isSplit);
  document.getElementById('layoutSplitBtn').classList.toggle('active', isSplit);
  document.getElementById('pgmTallyBar').style.display = isSplit ? 'flex' : 'none';
  document.getElementById('cutBar').classList.toggle('show', isSplit);
  if (isSplit) {
    const pgmFrame = document.getElementById('monitorIframe');
    if (pgmFrame && pgmFrame.getAttribute('src') !== '/') pgmFrame.src = '/';
    const pvwFrame = document.getElementById('pvwIframe');
    const want = '/?scene=' + encodeURIComponent(stagedPreviewScene);
    if (pvwFrame && pvwFrame.getAttribute('src') !== want) pvwFrame.src = want;
  }
  setTimeout(scaleMonitor, 30);
}
document.getElementById('layoutSingleBtn').addEventListener('click', () => setLayoutMode(false));
document.getElementById('layoutSplitBtn').addEventListener('click', () => setLayoutMode(true));

document.getElementById('btnCutToAir').addEventListener('click', () => {
  setScene(stagedPreviewScene, currentCycleSec);
});

function drawStudioSparks() {
  const c1 = document.getElementById('studioCpuCanvas');
  if (c1) {
    const ctx = c1.getContext('2d');
    const W = c1.width, H = c1.height;
    ctx.clearRect(0, 0, W, H);
    const maxV = Math.max(1.5, ...cpuHist);
    ctx.beginPath();
    cpuHist.forEach((v, i) => {
      const x = (i / (cpuHist.length - 1)) * W;
      const y = H - 6 - (v / maxV) * (H - 12);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
    g.addColorStop(1, 'rgba(52, 211, 153, 0.0)');
    ctx.fillStyle = g;
    ctx.fill();
  }
  const c2 = document.getElementById('studioMicCanvas');
  if (c2) {
    const ctx = c2.getContext('2d');
    const W = c2.width, H = c2.height;
    ctx.clearRect(0, 0, W, H);
    const barW = Math.max(4, Math.floor((W - 40 * 2) / 40));
    micHist.forEach((m, i) => {
      const h = Math.max(4, Math.round(Math.min(1, m.lvl) * (H - 8)));
      const x = i * (W / 40);
      ctx.fillStyle = m.sp === 'ghostbyte' ? '#38BDF8' : (m.sp === '1nc0gn30' ? '#F4D06F' : 'rgba(245, 245, 242, 0.16)');
      ctx.fillRect(x, H - h, barW, h);
    });
  }
}

function refreshSnapshot() {
  if (monitorMode !== 'snap') return;
  document.getElementById('monitorImg').src = '/api/snapshot.png?t=' + Date.now();
}
document.getElementById('monitorImg').addEventListener('error', () => {
  if (monitorMode === 'snap') {
    setMonitorMode('iframe');
    notify('Xvfb frame unavailable; switched to Live HUD preview');
  }
});
function setMonitorMode(mode) {
  monitorMode = mode;
  document.getElementById('monitorShell').classList.toggle('mode-snap', mode === 'snap');
  document.getElementById('modeIframeBtn').classList.toggle('active', mode === 'iframe');
  document.getElementById('modeSnapBtn').classList.toggle('active', mode === 'snap');
  if (mode === 'snap') refreshSnapshot();
}
document.getElementById('modeIframeBtn').addEventListener('click', () => setMonitorMode('iframe'));
document.getElementById('modeSnapBtn').addEventListener('click', () => setMonitorMode('snap'));
setInterval(refreshSnapshot, 3500);

// Local Preview Bus (inspect any scene privately in Monitor or Preview Bus before Cutting to Air)
document.querySelectorAll('#previewBar .prev-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sc = btn.dataset.prev;
    document.querySelectorAll('#previewBar .prev-pill').forEach((b) => b.classList.toggle('active', b === btn));
    if (sc) {
      stagedPreviewScene = sc;
      document.getElementById('pvwSceneTag').textContent = sc.toUpperCase();
      document.getElementById('cutTargetLabel').textContent = sc.toUpperCase();
    }
    if (splitLayout) {
      document.getElementById('pvwIframe').src = '/?scene=' + encodeURIComponent(sc || stagedPreviewScene);
      notify('Staged ' + (sc || stagedPreviewScene).toUpperCase() + ' in Preview Bus');
    } else {
      setMonitorMode('iframe');
      document.getElementById('monitorIframe').src = sc ? ('/?scene=' + encodeURIComponent(sc)) : '/';
      notify(sc ? ('Previewing ' + sc.toUpperCase() + ' locally (air unchanged)') : 'Monitor synced to On-Air feed');
    }
  });
});

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

async function setScene(mode, cycleSec) {
  try {
    await postJson('/api/control/scene', { mode, cycleSec: cycleSec || currentCycleSec });
    currentSceneMode = mode;
    if (cycleSec) currentCycleSec = cycleSec;
    updateSceneButtons();
    updateCadenceButtons();
    notify('Broadcast scene -> ' + mode.toUpperCase());
  } catch (e) { notify('Scene switch error: ' + e.message); }
}

document.querySelectorAll('#sceneGrid .scene-btn').forEach((btn) => {
  btn.addEventListener('click', () => setScene(btn.dataset.scene, currentCycleSec));
});
document.querySelectorAll('#cadencePills button').forEach((btn) => {
  btn.addEventListener('click', () => setScene(currentSceneMode, Number(btn.dataset.sec || 20)));
});

function updateSceneButtons() {
  document.querySelectorAll('#sceneGrid .scene-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.scene === currentSceneMode);
  });
  document.getElementById('sceneStatus').textContent = 'MODE: ' + currentSceneMode.toUpperCase() + (currentSceneMode === 'auto' ? (' · ' + currentCycleSec + 'S') : ' · PINNED');
}
function updateCadenceButtons() {
  document.querySelectorAll('#cadencePills button').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.sec) === currentCycleSec);
  });
}

// 3D World of Zoth Controls (Camera, Pop-Up Mode, Crew Focus, Badges, Celebrate)
let worldStateCache = { camera: 'auto', focusChar: null, popupMode: 'auto_narration', showBadges: true };
async function updateWorld(patch) {
  try {
    const out = await postJson('/api/control/world', patch);
    if (out.state) worldStateCache = out.state;
    syncWorldUi();
    notify('3D World updated');
  } catch (e) { notify('World error: ' + e.message); }
}
function syncWorldUi() {
  document.querySelectorAll('#worldPopupPills .mode-pill').forEach((b) => {
    b.classList.toggle('active', b.dataset.wpop === (worldStateCache.popupMode || 'auto_narration'));
  });
  const camSel = document.getElementById('worldCamSelect');
  if (camSel) camSel.value = worldStateCache.camera || 'auto';
  const chSel = document.getElementById('worldCharSelect');
  if (chSel) chSel.value = worldStateCache.focusChar || 'auto';
  const atmSel = document.getElementById('worldAtmSelect');
  if (atmSel) atmSel.value = worldStateCache.atmosphere || 'auto';
  const bgBtn = document.getElementById('btnWorldBadges');
  if (bgBtn) bgBtn.textContent = 'Badges: ' + (worldStateCache.showBadges !== false ? 'ON' : 'OFF');
}
document.querySelectorAll('#worldPopupPills .mode-pill').forEach((b) => {
  b.addEventListener('click', () => updateWorld({ popupMode: b.dataset.wpop }));
});
document.getElementById('worldCamSelect').addEventListener('change', (e) => updateWorld({ camera: e.target.value }));
document.getElementById('worldCharSelect').addEventListener('change', (e) => updateWorld({ focusChar: e.target.value === 'auto' ? null : e.target.value }));
document.getElementById('worldAtmSelect').addEventListener('change', (e) => updateWorld({ atmosphere: e.target.value }));
document.getElementById('btnWorldBadges').addEventListener('click', () => updateWorld({ showBadges: worldStateCache.showBadges === false }));
document.getElementById('btnWorldCelebrate').addEventListener('click', () => updateWorld({ celebrate: true }));
document.querySelectorAll('#worldEventDeck [data-wevent]').forEach((b) => {
  b.addEventListener('click', async () => {
    try {
      await postJson('/api/control/world/event', { event: b.dataset.wevent });
      notify('World event triggered: ' + b.dataset.wevent);
    } catch (e) { notify('World event error: ' + e.message); }
  });
});

// PBR Material Spotlight Picker
document.getElementById('btnPbrAuto').addEventListener('click', async () => {
  try {
    await postJson('/api/control/pbr', { slug: null });
    currentPbrPin = null;
    notify('PBR Showcase -> Auto Rotate');
  } catch (e) { notify('PBR error: ' + e.message); }
});

// Co-Host Speaker Pills (3 Personas) & Studio Voice Mastering Rack
function syncVoiceRackUi() {
  if (!voiceCfgCache || !voiceCfgCache.personas) return;
  const p = voiceCfgCache.personas[currentSpeaker] || voiceCfgCache.personas['1nc0gn30'];
  document.getElementById('vRackPersona').textContent = currentSpeaker.toUpperCase();
  if (p.voice) document.getElementById('vVoiceSelect').value = p.voice;
  if (p.dsp) document.getElementById('vDspSelect').value = p.dsp;
  if (p.rate) document.getElementById('vRateSelect').value = p.rate;
  if (p.pitch) document.getElementById('vPitchSelect').value = p.pitch;
}
function selectSpeaker(sp) {
  currentSpeaker = sp;
  document.getElementById('spIncog').className = 'sp-pill' + (sp === '1nc0gn30' ? ' active-gold' : '');
  document.getElementById('spGhost').className = 'sp-pill' + (sp === 'ghostbyte' ? ' active-cyan' : '');
  document.getElementById('spAnn').className = 'sp-pill' + (sp === 'announcer' ? ' active-gold' : '');
  syncVoiceRackUi();
}
document.getElementById('spIncog').addEventListener('click', () => selectSpeaker('1nc0gn30'));
document.getElementById('spGhost').addEventListener('click', () => selectSpeaker('ghostbyte'));
document.getElementById('spAnn').addEventListener('click', () => selectSpeaker('announcer'));

async function loadVoiceStudio() {
  try {
    const r = await fetch('/api/voice').then((x) => x.json());
    voiceCatalog = r.catalog || [];
    voiceCfgCache = r.config || null;
    const sel = document.getElementById('vVoiceSelect');
    sel.innerHTML = voiceCatalog.map((v) => '<option value="' + esc(v.id) + '">' + esc(v.label) + '</option>').join('');
    syncVoiceRackUi();
  } catch {}
}

document.getElementById('btnSaveVoiceCfg').addEventListener('click', async () => {
  try {
    const personas = {};
    personas[currentSpeaker] = {
      voice: document.getElementById('vVoiceSelect').value,
      dsp: document.getElementById('vDspSelect').value,
      rate: document.getElementById('vRateSelect').value,
      pitch: document.getElementById('vPitchSelect').value,
    };
    const r = await postJson('/api/control/voice', { personas });
    voiceCfgCache = r.config;
    notify('Live voice saved for ' + currentSpeaker.toUpperCase());
  } catch (e) { notify('Voice save error: ' + e.message); }
});

document.getElementById('btnAuditionVoice').addEventListener('click', async () => {
  const text = document.getElementById('sayText').value.trim() || ('Testing studio broadcast voice for ' + currentSpeaker + ' on the Sovereign VPS.');
  const btn = document.getElementById('btnAuditionVoice');
  btn.disabled = true;
  btn.textContent = 'Mastering...';
  try {
    const res = await fetch('/api/voice/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        speaker: currentSpeaker,
        text,
        voice: document.getElementById('vVoiceSelect').value,
        dsp: document.getElementById('vDspSelect').value,
        rate: document.getElementById('vRateSelect').value,
        pitch: document.getElementById('vPitchSelect').value,
      }),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blob = await res.blob();
    const audioEl = document.getElementById('voiceAuditionPlayer');
    audioEl.src = URL.createObjectURL(blob);
    audioEl.classList.add('show');
    audioEl.play().catch(() => {});
    notify('Playing mastered -14 LUFS voice audition');
  } catch (e) { notify('Audition error: ' + e.message); }
  finally { btn.disabled = false; btn.textContent = 'Audition Headphones'; }
});

// GPU Digital Art Lab Director Controls
async function updateArt(patch) {
  try {
    const r = await postJson('/api/control/art', patch);
    artStateCache = r.state;
    notify('Art Lab updated -> ' + (artStateCache.fullscreen ? 'CINEMA FULLSCREEN' : artStateCache.mode.toUpperCase()));
  } catch (e) { notify('Art error: ' + e.message); }
}
document.querySelectorAll('#artModePills .mode-pill').forEach((btn) => {
  btn.addEventListener('click', () => updateArt({ mode: btn.dataset.artMode }));
});
document.getElementById('btnArtFullscreen').addEventListener('click', () => updateArt({ fullscreen: !artStateCache.fullscreen }));
document.getElementById('btnArtDither').addEventListener('click', () => updateArt({ ditherOverlay: !artStateCache.ditherOverlay }));
document.getElementById('btnArtAuto').addEventListener('click', () => updateArt({ pieceId: null, mode: 'gpu_gallery' }));

// Broadcast Ad Spaces & Commercial Manager Controls
document.getElementById('btnCornerAdToggle').addEventListener('click', async () => {
  try {
    const next = !(adsStateCache && adsStateCache.cornerEnabled);
    await postJson('/api/control/ads', { action: 'config', cornerEnabled: next });
    notify('Corner Sponsor Dock -> ' + (next ? 'ON' : 'OFF'));
  } catch (e) { notify('Ad config error: ' + e.message); }
});
document.getElementById('adAutoMin').addEventListener('change', async (e) => {
  try {
    await postJson('/api/control/ads', { action: 'config', autoBreakMin: Number(e.target.value || 0) });
    notify('Auto Commercial Break -> ' + (Number(e.target.value) ? ('Every ' + e.target.value + 'm') : 'Manual'));
  } catch (err) { notify('Auto break error: ' + err.message); }
});
document.getElementById('btnClearAds').addEventListener('click', async () => {
  try {
    await Promise.all([
      postJson('/api/control/ad-banner', { action: 'clear' }),
      postJson('/api/control/ad-break', { action: 'clear' }),
    ]);
    notify('Cleared active on-air ad overlays');
  } catch (e) { notify('Clear ad error: ' + e.message); }
});
document.getElementById('btnCreateAd').addEventListener('click', async () => {
  const brand = document.getElementById('newAdBrand').value.trim();
  const headline = document.getElementById('newAdHead').value.trim();
  if (!brand || !headline) return notify('Brand and headline required');
  try {
    await postJson('/api/control/ads', {
      action: 'upsert',
      brand,
      tag: document.getElementById('newAdTag').value.trim() || 'SPONSORED',
      headline,
      tagline: document.getElementById('newAdSub').value.trim(),
      url: document.getElementById('newAdUrl').value.trim() || 'https://nullai.tech',
      accent: document.getElementById('newAdAccent').value,
      bullets: document.getElementById('newAdBullets').value.trim(),
      voiceScript: document.getElementById('newAdVoice').value.trim(),
      voiceSpeaker: currentSpeaker,
    });
    ['newAdBrand', 'newAdHead', 'newAdSub', 'newAdUrl', 'newAdBullets', 'newAdVoice'].forEach((id) => { document.getElementById(id).value = ''; });
    notify('Saved Sponsor Ad -> ' + brand);
  } catch (e) { notify('Ad save error: ' + e.message); }
});

document.getElementById('sayText').addEventListener('input', (e) => {
  document.getElementById('sayCounter').textContent = e.target.value.length + '/320';
});
document.getElementById('sayPreset').addEventListener('change', (e) => {
  if (e.target.value) {
    const el = document.getElementById('sayText');
    el.value = e.target.value;
    document.getElementById('sayCounter').textContent = el.value.length + '/320';
  }
});

document.getElementById('btnSkipTrack').addEventListener('click', async () => {
  try {
    await postJson('/api/control/audio', { action: 'skip' });
    notify('Track skip sent to live audio-engine');
  } catch (e) { notify('Skip error: ' + e.message); }
});

document.getElementById('btnQueueVoice').addEventListener('click', async () => {
  const text = document.getElementById('sayText').value.trim();
  if (!text) return notify('Enter a message first');
  const stinger = document.getElementById('sayStinger').value || undefined;
  try {
    await postJson('/api/control/audio', { action: 'say', speaker: currentSpeaker, text, ...(stinger ? { stinger } : {}) });
    document.getElementById('sayText').value = '';
    document.getElementById('sayPreset').value = '';
    document.getElementById('sayCounter').textContent = '0/320';
    notify('Queued live voice for ' + currentSpeaker.toUpperCase());
  } catch (e) { notify('Voice queue error: ' + e.message); }
});

// Chyron Live Preview & Style Pills
function updateChyronPreview() {
  const box = document.getElementById('chyronPrev');
  box.className = 'chyron-preview style-' + currentAlertStyle;
  document.getElementById('prevBadge').textContent = document.getElementById('alertBadge').value.trim() || 'BREAKING SHIP';
  document.getElementById('prevTitle').textContent = document.getElementById('alertTitle').value.trim() || 'HELD v3.3 + QUEST 3S VR SHIPPED';
  document.getElementById('prevDetail').textContent = document.getElementById('alertDetail').value.trim() || 'Tailscale App Hub · 10 Apps Live';
}
['alertBadge', 'alertTitle', 'alertDetail'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updateChyronPreview);
});
document.querySelectorAll('#stylePills button').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentAlertStyle = btn.dataset.style;
    document.querySelectorAll('#stylePills button').forEach((b) => b.classList.toggle('active', b === btn));
    updateChyronPreview();
  });
});

document.getElementById('btnFireAlert').addEventListener('click', async () => {
  const badge = document.getElementById('alertBadge').value.trim() || 'BREAKING SHIP';
  const title = document.getElementById('alertTitle').value.trim();
  const detail = document.getElementById('alertDetail').value.trim();
  const durationSec = Number(document.getElementById('alertDur').value || 25);
  if (!title) return notify('Enter a chyron headline first');
  try {
    await postJson('/api/control/alert', { action: 'show', badge, title, detail, style: currentAlertStyle, durationSec });
    notify('Chyron live on air for ' + durationSec + 's');
  } catch (e) { notify('Alert error: ' + e.message); }
});
document.getElementById('btnClearAlert').addEventListener('click', async () => {
  try {
    await postJson('/api/control/alert', { action: 'clear' });
    notify('Chyron cleared');
  } catch (e) { notify('Clear error: ' + e.message); }
});

// Saved Chyron Presets
async function loadChyronPresets() {
  try {
    const res = await fetch('/api/presets').then((r) => r.json());
    presetsCache = res.presets || [];
    const box = document.getElementById('presetChips');
    box.innerHTML = presetsCache.map((p) =>
      '<button type="button" class="preset-chip style-' + esc(p.style || 'gold') + '" data-pid="' + esc(p.id) + '" title="' + esc(p.title) + '"><i></i>' + esc(p.badge) + '</button>'
    ).join('');
    box.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presetsCache.find((x) => x.id === btn.dataset.pid);
        if (!p) return;
        document.getElementById('alertBadge').value = p.badge || 'BREAKING SHIP';
        document.getElementById('alertTitle').value = p.title || '';
        document.getElementById('alertDetail').value = p.detail || '';
        document.getElementById('alertDur').value = String(p.durationSec || 25);
        currentAlertStyle = p.style || 'gold';
        document.querySelectorAll('#stylePills button').forEach((b) => b.classList.toggle('active', b.dataset.style === currentAlertStyle));
        updateChyronPreview();
        notify('Loaded preset: ' + p.badge);
      });
    });
  } catch {}
}
document.getElementById('btnSavePreset').addEventListener('click', async () => {
  const title = document.getElementById('alertTitle').value.trim();
  if (!title) return notify('Enter a headline to save preset');
  try {
    await postJson('/api/control/presets', {
      badge: document.getElementById('alertBadge').value.trim() || 'CUSTOM',
      title,
      detail: document.getElementById('alertDetail').value.trim(),
      style: currentAlertStyle,
      durationSec: Number(document.getElementById('alertDur').value || 25),
    });
    await loadChyronPresets();
    notify('Saved Chyron Preset');
  } catch (e) { notify('Preset save error: ' + e.message); }
});

// Rundown Controls
document.getElementById('btnRdNext').addEventListener('click', async () => {
  try { await postJson('/api/control/rundown', { action: 'next' }); notify('Advanced to next show cue'); }
  catch (e) { notify('Rundown error: ' + e.message); }
});
document.getElementById('btnRdStop').addEventListener('click', async () => {
  try { await postJson('/api/control/rundown', { action: 'stop', restoreAuto: true }); notify('Rundown stopped · Auto Cycle resumed'); }
  catch (e) { notify('Rundown error: ' + e.message); }
});

let lastRdPresetsSig = '';
function renderRundownState(rd) {
  if (!rd) return;
  const box = document.getElementById('rundownBox');
  box.classList.toggle('live', Boolean(rd.active));
  document.getElementById('rundownStatus').textContent = rd.active ? ('LIVE · ' + rd.remainingSec + 'S LEFT') : 'IDLE';
  const actBar = document.getElementById('rundownActiveBar');
  actBar.style.display = rd.active ? 'flex' : 'none';
  if (rd.active) {
    document.getElementById('rundownStepTxt').textContent = 'CUE ' + (rd.stepIndex + 1) + '/' + rd.totalSteps + ': ' + (rd.currentLabel || '');
  }
  const presets = rd.presets || [];
  const sig = presets.map((p) => p.id).join('|');
  if (sig !== lastRdPresetsSig) {
    lastRdPresetsSig = sig;
    const pBox = document.getElementById('rundownPresets');
    pBox.innerHTML = presets.map((p) =>
      '<div class="rd-row"><div><b>' + esc(p.name) + '</b><small>' + esc(p.description) + '</small></div>'
      + '<button type="button" class="btn sm cyan" data-rd-start="' + esc(p.id) + '">Run</button></div>'
    ).join('');
    pBox.querySelectorAll('[data-rd-start]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await postJson('/api/control/rundown', { action: 'start', preset: btn.dataset.rdStart });
          notify('Show Rundown started on air');
        } catch (e) { notify('Rundown error: ' + e.message); }
      });
    });
  }
}

// Ticker Bulletin Override
document.getElementById('btnSetTicker').addEventListener('click', async () => {
  const text = document.getElementById('tickerInput').value.trim();
  if (!text) return notify('Enter bulletin text first');
  try {
    await postJson('/api/control/ticker', { text });
    notify('Pinned bottom ticker bulletin');
  } catch (e) { notify('Ticker error: ' + e.message); }
});
document.getElementById('btnClearTicker').addEventListener('click', async () => {
  try {
    await postJson('/api/control/ticker', { text: '' });
    document.getElementById('tickerInput').value = '';
    notify('Ticker reset to Auto Ship Log');
  } catch (e) { notify('Ticker error: ' + e.message); }
});

// Scene 06 Ecosystem App Cards Editor
document.getElementById('btnAddApp').addEventListener('click', async () => {
  const name = document.getElementById('appName').value.trim();
  const version = document.getElementById('appVer').value.trim() || 'v1.0';
  const platform = document.getElementById('appPlat').value.trim() || 'ANDROID';
  const detail = document.getElementById('appDetail').value.trim() || 'Verified release';
  if (!name) return notify('Enter an app name first');
  const next = ecosystemCache.filter((a) => a.name.toLowerCase() !== name.toLowerCase());
  next.unshift({ name, version, platform: platform.toUpperCase(), detail, status: 'LIVE', accent: 'gold' });
  try {
    await postJson('/api/control/ecosystem', { apps: next.slice(0, 8) });
    document.getElementById('appName').value = '';
    document.getElementById('appVer').value = '';
    document.getElementById('appPlat').value = '';
    document.getElementById('appDetail').value = '';
    notify('Updated Scene 06 Apps -> ' + name);
  } catch (e) { notify('Apps update error: ' + e.message); }
});
document.getElementById('btnResetApps').addEventListener('click', async () => {
  try {
    await postJson('/api/control/ecosystem', { reset: true });
    notify('Scene 06 Apps reset to defaults');
  } catch (e) { notify('Reset error: ' + e.message); }
});

// Zero-downtime Reload
document.getElementById('btnReloadKiosk').addEventListener('click', async () => {
  try {
    await postJson('/api/control/reload', {});
    document.getElementById('monitorIframe').src = '/?t=' + Date.now();
    notify('Zero-downtime HUD reload triggered');
  } catch (e) { notify('Reload error: ' + e.message); }
});

// 1-Tap Show Macros
document.querySelectorAll('#macroGrid .macro-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const macro = btn.dataset.macro;
    try {
      await postJson('/api/control/macro', { macro });
      notify('Show Macro executed -> ' + macro.replace(/_/g, ' ').toUpperCase());
    } catch (e) { notify('Macro error: ' + e.message); }
  });
});

async function refreshBroadcastLogs() {
  try {
    const d = await fetch('/api/logs').then((r) => r.json());
    const lines = (d.audioLog || []).length ? d.audioLog : ['No audio-engine log entries yet.'];
    document.getElementById('studioLogs').textContent = lines.join('\\n');
  } catch (e) {
    document.getElementById('studioLogs').textContent = 'Log fetch error: ' + e.message;
  }
}
document.getElementById('btnRefreshLogs').addEventListener('click', refreshBroadcastLogs);

// Ops Inspector Tabs
document.querySelectorAll('.ops-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('.ops-tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.ops-pane').forEach((p) => p.classList.toggle('active', p.id === 'pane-' + t));
    if (t === 'logs') refreshBroadcastLogs();
  });
});

// Keyboard Director Hotkeys (ignored while typing)
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
  const map = { '0': 'auto', '1': 'bridge', '2': 'empire', '3': 'forge', '4': 'topology', '5': 'velocity', '6': 'ecosystem', '7': 'art', '8': 'sponsor' };
  if (map[e.key]) { e.preventDefault(); setScene(map[e.key]); }
  else if (e.key.toLowerCase() === 'k') { e.preventDefault(); document.getElementById('btnSkipTrack').click(); }
  else if (e.key.toLowerCase() === 'r') { e.preventDefault(); document.getElementById('btnReloadKiosk').click(); }
});

async function loadPlaylist() {
  try {
    playlistCache = await fetch('/api/playlist').then((r) => r.json());
  } catch {}
}

let lastPbrSig = '';
let lastArtPickSig = '';
let lastAdsSig = '';
async function pollStudio() {
  try {
    const d = await fetch('/api/telemetry').then((r) => r.json());
    const loadNum = Number(d.sys.load1 || 0);
    document.getElementById('mLoad').textContent = loadNum.toFixed(2);
    document.getElementById('sparkLoadVal').textContent = loadNum.toFixed(2) + ' · RAM ' + d.sys.memPct + '%';
    cpuHist.push(Math.max(0.05, loadNum));
    if (cpuHist.length > 40) cpuHist.shift();
    drawStudioSparks();
    document.getElementById('mRam').textContent = d.sys.memUsedGb + '/' + d.sys.memTotalGb + 'G';
    document.getElementById('mClock').textContent = d.etTime;
    const pgmTag = document.getElementById('pgmSceneTag');
    if (pgmTag) pgmTag.textContent = (d.sceneMode || 'auto').toUpperCase();
    renderRundownState(d.rundown);

    // Sync GPU Art Lab picker
    if (d.artState) {
      artStateCache = d.artState;
      document.getElementById('btnArtFullscreen').textContent = 'Full-Canvas Cinema: ' + (artStateCache.fullscreen ? 'ON' : 'OFF');
      document.getElementById('btnArtFullscreen').className = 'btn sm ' + (artStateCache.fullscreen ? 'gold' : 'cyan');
      document.getElementById('btnArtDither').textContent = 'Bayer Dither: ' + (artStateCache.ditherOverlay ? 'ON' : 'OFF');
      document.querySelectorAll('#artModePills .mode-pill').forEach((b) => b.classList.toggle('active', b.dataset.artMode === artStateCache.mode));
    }
    const artG = d.artGallery || [];
    const artSig = artG.map((a) => a.id).join('|') + '#' + (artStateCache.pieceId || '');
    if (artSig !== lastArtPickSig && artG.length) {
      lastArtPickSig = artSig;
      const box = document.getElementById('artPicker');
      box.innerHTML = artG.map((a) =>
        '<button type="button" class="art-pick' + (artStateCache.pieceId === a.id ? ' pinned' : '') + '" data-art-id="' + esc(a.id) + '" title="' + esc(a.title + ' (' + a.gpu + ')') + '">'
        + '<img src="' + esc(a.stillUrl || a.loopUrl) + '" alt="' + esc(a.title) + '">'
        + '<span>' + esc(a.title.split(' ').slice(0, 2).join(' ')) + '</span>'
        + '</button>'
      ).join('');
      box.querySelectorAll('.art-pick').forEach((btn) => {
        btn.addEventListener('click', () => updateArt({ mode: 'gpu_gallery', pieceId: btn.dataset.artId }));
      });
    }

    // Sync 3D World of Zoth Controls
    if (d.worldState) {
      worldStateCache = d.worldState;
      syncWorldUi();
    }

    // Sync Broadcast Ad Spaces & Inventory Manager
    if (d.ads) {
      adsStateCache = d.ads;
      document.getElementById('adImpTotal').textContent = String(d.ads.totalImpressions || 0);
      document.getElementById('adBrkTotal').textContent = String(d.ads.totalBreaks || 0);
      document.getElementById('btnCornerAdToggle').textContent = 'Corner Dock: ' + (d.ads.cornerEnabled ? 'ON' : 'OFF');
      document.getElementById('adAutoMin').value = String(d.ads.autoBreakMin || 0);
      const aSig = (d.ads.ads || []).map((x) => x.id + ':' + x.active + ':' + x.impressions + ':' + x.breaksRun).join('|');
      if (aSig !== lastAdsSig) {
        lastAdsSig = aSig;
        const aBox = document.getElementById('adList');
        aBox.innerHTML = (d.ads.ads || []).map((ad) =>
          '<div class="ad-item' + (ad.active ? '' : ' paused') + '">'
          + '<img src="' + esc(ad.qrUrl) + '" alt="QR for ' + esc(ad.brand) + '">'
          + '<div style="min-width:0">'
          + '<div class="ad-item-title">' + esc(ad.brand) + ' · <span style="color:var(--gold-bright)">' + esc(ad.tag) + '</span></div>'
          + '<div class="ad-item-sub">' + esc(ad.headline) + ' · ' + (ad.impressions || 0) + ' imp</div>'
          + '</div>'
          + '<div class="ad-actions">'
          + '<button type="button" class="btn sm" data-ad-lbar="' + esc(ad.id) + '">L-Bar</button>'
          + '<button type="button" class="btn sm cyan" data-ad-stage="' + esc(ad.id) + '">Stage</button>'
          + '<button type="button" class="btn sm gold" data-ad-fs="' + esc(ad.id) + '">Full Break</button>'
          + '<button type="button" class="btn sm" data-ad-toggle="' + esc(ad.id) + '" data-ad-next="' + (ad.active ? '0' : '1') + '">' + (ad.active ? 'Pause' : 'Enable') + '</button>'
          + '</div>'
          + '</div>'
        ).join('');
        aBox.querySelectorAll('[data-ad-lbar]').forEach((b) => b.addEventListener('click', () => postJson('/api/control/ad-banner', { adId: b.dataset.adLbar, durationSec: 22 }).then(() => notify('L-Bar Sponsor Ad live for 22s'))));
        aBox.querySelectorAll('[data-ad-stage]').forEach((b) => b.addEventListener('click', () => postJson('/api/control/ad-break', { adId: b.dataset.adStage, durationSec: 24, fullScreen: false, withVoice: true }).then(() => notify('Stage Sponsor Break + Voice Read live'))));
        aBox.querySelectorAll('[data-ad-fs]').forEach((b) => b.addEventListener('click', () => postJson('/api/control/ad-break', { adId: b.dataset.adFs, durationSec: 24, fullScreen: true, withVoice: true }).then(() => notify('Full-Screen Commercial Break + Voice Read live'))));
        aBox.querySelectorAll('[data-ad-toggle]').forEach((b) => b.addEventListener('click', () => postJson('/api/control/ads', { action: 'toggle', id: b.dataset.adToggle, active: b.dataset.adNext === '1' }).then(() => notify('Updated sponsor ad status'))));
      }
    }

    const p = d.pipeline || {};
    const air = document.getElementById('airPill');
    air.classList.toggle('offline', !p.ffmpeg);
    document.getElementById('airTxt').textContent = p.ffmpeg ? 'ON AIR' : 'STANDBY';
    document.getElementById('pFfmpeg').classList.toggle('ok', Boolean(p.ffmpeg));
    document.getElementById('pAudio').classList.toggle('ok', Boolean(p.audio));
    document.getElementById('pChrome').classList.toggle('ok', Boolean(p.chromium));
    document.getElementById('pXvfb').classList.toggle('ok', Boolean(p.xvfb));
    document.getElementById('streamEtime').textContent = 'ENC UPTIME: ' + (p.ffmpegEtime || '--');

    if (d.sceneMode) currentSceneMode = d.sceneMode;
    if (d.sceneCycleSec) currentCycleSec = d.sceneCycleSec;
    updateSceneButtons();
    updateCadenceButtons();

    currentPbrPin = d.pbrPin || null;
    document.getElementById('pbrPinLabel').textContent = currentPbrPin ? ('PINNED: ' + currentPbrPin) : ('AUTO ROTATE (' + (d.gpuMaterials || []).length + ' PACKS)');
    const mats = d.gpuMaterials || [];
    const pbrSig = mats.map((m) => m.slug).join('|') + '#' + (currentPbrPin || '');
    if (pbrSig !== lastPbrSig) {
      lastPbrSig = pbrSig;
      const box = document.getElementById('pbrPicker');
      box.innerHTML = mats.map((m) =>
        '<button type="button" class="pbr-pick' + (currentPbrPin === m.slug ? ' pinned' : '') + '" data-slug="' + esc(m.slug) + '" title="' + esc(m.displayName) + '">'
        + '<img src="' + esc(m.albedoUrl) + '" alt="' + esc(m.displayName) + '">'
        + '<span>' + esc(m.shortName || m.displayName) + '</span>'
        + '</button>'
      ).join('');
      box.querySelectorAll('.pbr-pick').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const slug = btn.dataset.slug;
          try {
            await postJson('/api/control/pbr', { slug });
            notify('Spotlight PBR -> ' + slug);
          } catch (e) { notify('PBR pin error: ' + e.message); }
        });
      });
    }

    document.getElementById('alertState').textContent = (d.alert && d.alert.title) ? ('LIVE: ' + d.alert.title.slice(0, 26)) : 'IDLE';
    document.getElementById('tickerState').textContent = d.tickerCustom ? 'CUSTOM BULLETIN LIVE' : 'AUTO SHIP LOG';

    const fl = d.fleet || [];
    document.getElementById('opsSummary').textContent = fl.length + ' TRACKS · ' + (d.totalRuns || 0) + ' RUNS · ' + (d.prTotal || 0) + ' GITHUB PRS';
    document.getElementById('studioFleet').innerHTML = fl.map((item) =>
      '<div class="fleet-mini' + (item.status === 'running' ? ' running' : '') + '">'
      + '<div class="fleet-mini-top"><span>' + esc(item.label) + '</span><b>' + (item.status === 'running' ? 'LIVE' : (item.count + '×')) + '</b></div>'
      + '<div class="fleet-mini-sub">' + esc(item.role) + '</div>'
      + '</div>'
    ).join('');

    document.getElementById('studioStream').innerHTML = (d.runs || []).slice(0, 12).map((r) =>
      '<div class="ops-row"><span><b style="color:var(--gold-bright)">' + esc(r.track) + '</b> · ' + esc(r.line || r.target) + '</span>'
      + '<span class="badge-pill' + (r.pr_url ? ' gold' : '') + '">' + esc(r.status.toUpperCase()) + (r.repeatCount > 1 ? (' ×' + r.repeatCount) : '') + '</span></div>'
    ).join('');

    document.getElementById('studioPrs').innerHTML = (d.prs || []).slice(0, 8).map((pr) =>
      '<div class="ops-row"><span><b>' + esc(pr.target) + '</b> · <a href="' + esc(pr.pr_url) + '" target="_blank" rel="noopener">' + esc(pr.pr_url.replace('https://github.com/', '')) + '</a></span>'
      + '<span class="badge-pill gold">' + esc(pr.engine) + '</span></div>'
    ).join('');

    const sites = d.sites || [];
    document.getElementById('studioSites').innerHTML = sites.map((s) =>
      '<div class="site-chip"><b>' + esc(s.domain) + '</b><span>HTTP ' + s.status + ' · ' + s.latency_ms + 'ms · SSL ' + s.ssl_days + 'd</span></div>'
    ).join('');

    ecosystemCache = Array.isArray(d.ecosystemApps) ? d.ecosystemApps : [];
    document.getElementById('studioApps').innerHTML = ecosystemCache.map((a) =>
      '<div class="ops-row"><span><b>' + esc(a.name) + '</b> ' + esc(a.version) + ' · ' + esc(a.detail) + '</span>'
      + '<span class="badge-pill gold">' + esc(a.platform) + '</span></div>'
    ).join('');
  } catch {}
}

async function pollStudioAudio() {
  try {
    const a = await fetch('/api/audio').then((r) => r.json());
    if (a.track) {
      document.getElementById('aTitle').textContent = a.track.title || 'Studio Radio';
      document.getElementById('aMeta').textContent = (a.track.genre || 'Lo-Fi') + ' · ' + (a.track.bpm || 84) + ' BPM';
      const idx = Number(a.track.index || 1);
      const tot = Number(a.track.total || 12);
      document.getElementById('audioTrackIdx').textContent = String(idx).padStart(2, '0') + '/' + String(tot).padStart(2, '0');
      document.getElementById('aProg').style.width = Math.round(Math.max(0.03, Math.min(1, Number(a.track.progress || 0))) * 100) + '%';
      if (playlistCache.length) {
        const plEl = document.getElementById('playlistStrip');
        plEl.innerHTML = playlistCache.map((t) =>
          '<button type="button" class="pl-chip' + (t.index === idx ? ' now' : '') + '" data-trk-idx="' + t.index + '">' + String(t.index).padStart(2, '0') + ' · ' + esc(t.title) + '</button>'
        ).join('');
        plEl.querySelectorAll('[data-trk-idx]').forEach((btn) => {
          btn.addEventListener('click', () => postJson('/api/control/audio', { action: 'track', index: Number(btn.dataset.trkIdx) }).then(() => notify('Jumping to track #' + btn.dataset.trkIdx)));
        });
      }
    }
    if (a.host) {
      const box = document.getElementById('liveQuoteBox');
      box.classList.toggle('ghost', a.host.speaker === 'ghostbyte');
      document.getElementById('aSpeaker').textContent = a.host.displayName || '1NC0GN30 × GHOSTBYTE';
      document.getElementById('aState').textContent = a.host.speaking ? 'ON MIC LIVE' : 'MUSIC BREAK';
      document.getElementById('sparkMicVal').textContent = a.host.speaking ? (a.host.displayName + ' ON MIC') : 'MUSIC BREAK';
      micHist.push({ lvl: a.host.speaking ? Math.max(0.28, Number(a.host.level || 0.55)) : 0.08, sp: a.host.speaking ? a.host.speaker : null });
      if (micHist.length > 40) micHist.shift();
      drawStudioSparks();
      if (a.host.line) document.getElementById('aLine').textContent = a.host.line;
      const rec = Array.isArray(a.host.recent) ? a.host.recent.slice(-3).reverse() : [];
      document.getElementById('txList').innerHTML = rec.map((item) =>
        '<div class="tx-line' + (item.speaker === 'ghostbyte' ? ' ghost' : '') + '"><b>' + esc((item.speaker || 'HOST').toUpperCase()) + '</b>' + esc(item.line || '') + '</div>'
      ).join('');
    }
  } catch {}
}

try {
  const es = new EventSource('/api/events');
  es.onmessage = () => { pollStudio(); };
} catch {}

loadPlaylist().then(pollStudioAudio);
loadChyronPresets();
loadVoiceStudio();
pollStudio();
setInterval(pollStudio, 3500);
setInterval(pollStudioAudio, 900);
</script>
</body></html>`;
