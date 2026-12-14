/* ============================================================================
   สภาโฟโต้ (SAPHA PHOTO BOOTH) — ธีมเดียวกับ style.css
   ไฟล์เดียวจบ (CSS + HTML + Canvas Engine + Print Reveal + ท่าโพส + แชร์)
   - พื้นหลังสว่าง (ขาว / ครีม / ทอง) ไม่มีสีกรมท่าที่พื้นหลัง
   - ฟอนต์ตามเว็บ: Anuphan / IBM Plex Sans Thai / Manrope
   - ไม่มีอิโมจิ ไม่มีเสียงอื่น มีเฉพาะเสียงปริ้นท์แนวฟิล์มตอนรูปออกจากเครื่อง
   วิธีใช้:
     1) ปุ่มเมนู: <button type="button" class="nav-link" data-photo-open>สภาโฟโต้</button>
     2) ท้าย index.html: <script src="photobooth.js"></script>
     (ไม่ต้องใช้ photobooth-plus.js แล้ว เพราะรวมไว้ในไฟล์นี้เรียบร้อย)
   ============================================================================ */
(() => {
  const PB_CSS = `
/* ----------------------------------------------------------------------------
   1. ROOT VARIABLES & MODAL BACKDROP
   ---------------------------------------------------------------------------- */
.pb-modal {
  --pb-gold: #d6b46a;
  --pb-gold-light: #ecd7a3;
  --pb-gold-dark: #a4864d;
  --pb-ink: #8b6b33;
  --pb-cream: #f7f6f1;
  --pb-cream-2: #efede4;
  --pb-parchment: #eae6da;
  --pb-card: #ffffff;
  --pb-line: rgba(9, 22, 41, 0.12);
  --pb-line-strong: rgba(9, 22, 41, 0.22);
  --pb-text: #172438;
  --pb-heading: #091629;
  --pb-soft: #3c4b61;
  --pb-muted: #768191;
  --pb-success: #2f7a52;
  --pb-font-display: 'Anuphan', 'IBM Plex Sans Thai', sans-serif;
  --pb-font-body: 'IBM Plex Sans Thai', sans-serif;
  --pb-font-latin: 'Manrope', 'IBM Plex Sans Thai', sans-serif;
  --pb-ease: cubic-bezier(0.22, 1, 0.36, 1);

  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  padding: 18px;
  font-family: var(--pb-font-body);
  background:
    radial-gradient(circle at 20% 20%, rgba(214, 180, 106, 0.16), transparent 45%),
    radial-gradient(circle at 80% 80%, rgba(214, 180, 106, 0.1), transparent 50%),
    rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  animation: pbFadeIn 0.35s var(--pb-ease);
}
.pb-modal[hidden] { display: none !important; }
.pb-modal * { box-sizing: border-box; }
.pb-modal button {
  font: inherit;
  cursor: pointer;
  border: 0;
  color: inherit;
  background: none;
}
.pb-modal :focus-visible {
  outline: 2px solid var(--pb-gold);
  outline-offset: 3px;
  border-radius: 6px;
}

@keyframes pbFadeIn {
  from { opacity: 0; transform: scale(0.98); }
  to   { opacity: 1; transform: scale(1); }
}

/* ----------------------------------------------------------------------------
   2. MAIN PANEL & HEADER
   ---------------------------------------------------------------------------- */
.pb-panel {
  position: relative;
  width: min(1100px, 100%);
  max-height: calc(100vh - 36px);
  max-height: calc(100dvh - 36px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 36px 38px 42px;
  background: #fffdf8;
  color: var(--pb-text);
  border: 1px solid rgba(214, 180, 106, 0.55);
  border-radius: 30px;
  box-shadow: 0 24px 60px rgba(9, 22, 41, 0.1), 0 0 0 6px rgba(214, 180, 106, 0.08);
  scroll-behavior: smooth;
}
.pb-panel::-webkit-scrollbar { width: 8px; }
.pb-panel::-webkit-scrollbar-track { background: transparent; }
.pb-panel::-webkit-scrollbar-thumb {
  background: rgba(214, 180, 106, 0.55);
  border-radius: 999px;
}

.pb-topbar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--pb-line);
}
.pb-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
}
.pb-title-wrap { text-align: center; }
.pb-logo-badge {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.pb-logo-badge img {
  height: 88px;
  width: auto;
  max-width: 120px;
  object-fit: contain;
  filter: drop-shadow(0 6px 10px rgba(60, 45, 15, 0.22));
}
.pb-eyebrow {
  color: var(--pb-ink);
  font: 700 10.5px/1.4 var(--pb-font-latin);
  letter-spacing: 2.4px;
  text-transform: uppercase;
}
.pb-title-wrap h2 {
  margin: 2px 0 0;
  font: 800 clamp(28px, 5vw, 42px)/1.12 var(--pb-font-display);
  color: var(--pb-heading);
  letter-spacing: -0.8px;
}
.pb-title-wrap h2::after {
  content: ".";
  color: var(--pb-gold);
}
.pb-badge-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(214, 180, 106, 0.18);
  color: var(--pb-ink);
  font-size: 11.5px;
  font-weight: 600;
}
.pb-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--pb-success);
  box-shadow: 0 0 0 3px rgba(47, 122, 82, 0.18);
}

.pb-close {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #ffffff !important;
  border: 1px solid rgba(214, 180, 106, 0.7) !important;
  color: var(--pb-ink);
  font-size: 24px;
  line-height: 1;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: transform 0.25s var(--pb-ease), background 0.2s, color 0.2s;
}
.pb-close:hover {
  background: var(--pb-gold) !important;
  color: var(--pb-heading);
  transform: rotate(90deg);
}

.pb-lead {
  margin: 0 auto 24px;
  text-align: center;
  color: var(--pb-soft);
  max-width: 680px;
  font-size: 14px;
  line-height: 1.85;
}

/* ----------------------------------------------------------------------------
   3. STUDIO VIEW
   ---------------------------------------------------------------------------- */
.pb-studio[hidden] { display: none !important; }

.pb-layout {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  gap: 34px;
  align-items: start;
}

.pb-stage-card {
  background: var(--pb-cream);
  padding: 16px;
  border-radius: 24px;
  border: 1px solid var(--pb-line);
}

.pb-stage {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 18px;
  overflow: hidden;
  background: radial-gradient(circle at center, #fbfaf6 0%, #e9e5d8 100%);
  border: 2px solid var(--pb-gold);
  box-shadow: 0 16px 38px rgba(9, 22, 41, 0.12);
}

/* กรอบเล็ง Viewfinder */
.pb-stage::before,
.pb-stage::after {
  content: "";
  position: absolute;
  inset: 14px;
  pointer-events: none;
  z-index: 2;
  border: 1px solid rgba(214, 180, 106, 0.7);
  border-radius: 10px;
}
.pb-stage::after {
  inset: auto 18px 16px auto;
  width: auto;
  height: auto;
  border: 0;
  content: "REC  4-CUT";
  font: 800 10.5px/1 var(--pb-font-latin);
  letter-spacing: 1.8px;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
}

.pb-stage video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pb-idle {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 28px;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.94), rgba(239, 237, 228, 0.98));
  color: var(--pb-soft);
  font-size: 13.5px;
  line-height: 1.8;
}
.pb-idle-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid rgba(214, 180, 106, 0.7);
  display: grid;
  place-items: center;
  box-shadow: 0 8px 20px rgba(214, 180, 106, 0.22);
  animation: pbFloat 3s ease-in-out infinite;
}
.pb-idle-icon svg {
  width: 28px;
  height: 28px;
  stroke: var(--pb-ink);
  fill: none;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}
@keyframes pbFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
.pb-idle b {
  display: block;
  font: 700 18px var(--pb-font-display);
  color: var(--pb-ink);
  margin-bottom: 6px;
}
.pb-idle[hidden],
.pb-count[hidden],
.pb-shotbar[hidden],
.pb-pose[hidden] { display: none !important; }

.pb-count {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.12);
  font: 800 clamp(96px, 18vw, 175px)/1 var(--pb-font-latin);
  color: #fff;
  text-shadow: 0 8px 30px rgba(0, 0, 0, 0.5), 0 0 40px rgba(214, 180, 106, 0.7);
  pointer-events: none;
  animation: pbCountPulse 0.85s ease-out infinite;
}
@keyframes pbCountPulse {
  0% { transform: scale(1.22); opacity: 0.4; }
  35% { transform: scale(1); opacity: 1; }
  100% { transform: scale(0.94); opacity: 0.9; }
}

.pb-pose {
  position: absolute;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  z-index: 4;
  padding: 10px 24px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  color: var(--pb-heading);
  font: 800 clamp(14px, 3vw, 20px)/1.3 var(--pb-font-display);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
  text-align: center;
  max-width: 90%;
  border: 1px solid rgba(214, 180, 106, 0.7);
  animation: pbPoseIn 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes pbPoseIn {
  from { opacity: 0; transform: translate(-50%, 16px) scale(0.85); }
  to   { opacity: 1; transform: translate(-50%, 0) scale(1); }
}

.pb-flash {
  position: absolute;
  inset: 0;
  z-index: 5;
  background: #fff;
  opacity: 0;
  pointer-events: none;
}
.pb-flash.go { animation: pbFlashAnim 0.5s ease-out; }
@keyframes pbFlashAnim {
  0% { opacity: 1; }
  100% { opacity: 0; }
}

.pb-shotbar {
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(214, 180, 106, 0.55);
}
.pb-shotbar i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid var(--pb-gold-dark);
  background: transparent;
  transition: all 0.25s;
}
.pb-shotbar i.on {
  background: var(--pb-gold);
  box-shadow: 0 0 10px var(--pb-gold);
  transform: scale(1.15);
}

.pb-controls {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.pb-btn {
  min-height: 48px;
  padding: 12px 26px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 13.5px;
  letter-spacing: 0.2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid transparent;
  transition: transform 0.2s var(--pb-ease), box-shadow 0.2s, background 0.2s, color 0.2s, border-color 0.2s;
}
.pb-btn:hover:not(:disabled) { transform: translateY(-2px); }
.pb-btn:active:not(:disabled) { transform: translateY(0); }
.pb-btn:disabled { opacity: 0.42; cursor: not-allowed; }

.pb-modal .pb-gold {
  background: linear-gradient(135deg, #d6b46a, #c8a353);
  color: var(--pb-heading);
  box-shadow: 0 8px 24px rgba(214, 180, 106, 0.28);
}
.pb-modal .pb-gold:hover:not(:disabled) {
  background: var(--pb-gold-light);
  box-shadow: 0 10px 26px rgba(214, 180, 106, 0.4);
}
.pb-modal .pb-line {
  border: 1px solid var(--pb-gold-dark);
  background: transparent;
  color: var(--pb-ink);
}
.pb-modal .pb-line:hover:not(:disabled) {
  background: var(--pb-gold-light);
  color: var(--pb-heading);
}

.pb-msg {
  margin: 10px 0 0;
  min-height: 20px;
  font-size: 12.5px;
  color: #b4432f;
}

/* ----------------------------------------------------------------------------
   4. CUSTOMIZATION CONTROLS
   ---------------------------------------------------------------------------- */
.pb-opts {
  margin-top: 20px;
  display: grid;
  gap: 20px;
  padding: 22px;
  border-radius: 22px;
  background: #fff;
  border: 1px solid var(--pb-line);
}
.pb-opt-group label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--pb-heading);
  margin-bottom: 10px;
}
.pb-opt-hint {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--pb-ink);
}

.pb-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}
.pb-modal .pb-chip {
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid var(--pb-line);
  background: #faf9f6;
  font-size: 13px;
  font-weight: 600;
  color: var(--pb-text);
  transition: all 0.2s;
}
.pb-modal .pb-chip:hover {
  border-color: var(--pb-gold);
  background: #fffdf7;
}
.pb-modal .pb-chip[aria-pressed=true] {
  background: linear-gradient(135deg, #d6b46a, #c8a353);
  border-color: var(--pb-gold-dark);
  color: var(--pb-heading);
  box-shadow: 0 6px 16px rgba(214, 180, 106, 0.3);
}

.pb-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 9px;
}
.pb-modal .pb-sw {
  padding: 8px 10px;
  border-radius: 14px;
  border: 1px solid var(--pb-line);
  background: #fff;
  display: flex;
  align-items: center;
  gap: 9px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--pb-text);
  transition: all 0.2s;
}
.pb-modal .pb-sw:hover {
  border-color: var(--pb-gold);
  transform: translateY(-1px);
}
.pb-modal .pb-sw[aria-pressed=true] {
  border: 1.5px solid var(--pb-gold-dark);
  background: #fffdf6;
  box-shadow: 0 6px 16px rgba(214, 180, 106, 0.25);
}
.pb-sw-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(9, 22, 41, 0.18);
}

.pb-opts input[type=text] {
  display: block;
  width: 100%;
  min-height: 46px;
  padding: 10px 15px;
  border-radius: 12px;
  border: 1px solid #e2dfd7;
  background: #faf9f6;
  color: var(--pb-text);
  font: inherit;
  font-size: 13.5px;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
}
.pb-opts input[type=text]:hover { border-color: #cfc9ba; }
.pb-opts input[type=text]:focus {
  outline: none;
  border-color: var(--pb-gold);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(214, 180, 106, 0.18);
}

/* ----------------------------------------------------------------------------
   5. SIDE PREVIEW
   ---------------------------------------------------------------------------- */
.pb-side-preview {
  position: sticky;
  top: 0;
  background: var(--pb-cream);
  padding: 20px 16px;
  border-radius: 24px;
  border: 1px solid var(--pb-line);
  display: grid;
  justify-items: center;
  gap: 12px;
}
.pb-side-label {
  font: 700 10.5px/1.4 var(--pb-font-latin);
  letter-spacing: 2px;
  color: var(--pb-ink);
  text-transform: uppercase;
}
.pb-strip-canvas {
  width: min(100%, 245px);
  height: auto;
  border-radius: 6px;
  box-shadow: 0 14px 34px rgba(9, 22, 41, 0.16);
  border: 1px solid rgba(9, 22, 41, 0.08);
  background: #fff;
}
.pb-strip-canvas.pb-pop { animation: pbStripPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
@keyframes pbStripPop {
  0% { transform: scale(0.94) rotate(-1.5deg); }
  60% { transform: scale(1.05) rotate(1deg); }
  100% { transform: none; }
}
.pb-note {
  font-size: 12.5px;
  color: var(--pb-soft);
  text-align: center;
  max-width: 240px;
  line-height: 1.7;
  margin: 0;
}

/* ----------------------------------------------------------------------------
   6. RESULT / PRINTER VIEW
   ---------------------------------------------------------------------------- */
.pb-result[hidden] { display: none !important; }
.pb-panel.is-result .pb-lead,
.pb-panel.is-result .pb-eyebrow { display: none; }
.pb-panel.is-result .pb-logo-badge img { height: 52px; }
.pb-panel.is-result .pb-topbar { margin-bottom: 14px; padding-bottom: 12px; }
.pb-result { animation: pbFadeIn 0.45s var(--pb-ease); }

.pb-result-grid {
  display: grid;
  grid-template-columns: minmax(0, 400px) 1fr;
  gap: 32px;
  align-items: start;
}

.pb-machine-stage {
  position: relative;
  padding: 0 0 8px;
  background: none;
  border: 0;
  box-shadow: none;
  display: grid;
  justify-items: center;
  overflow: visible;
}
.pb-machine-stage.is-printing { animation: pbRumble 0.12s linear infinite; }
@keyframes pbRumble {
  0%, 100% { transform: translate(0); }
  25% { transform: translate(1.2px, -1px); }
  75% { transform: translate(-1.2px, 1px); }
}

.pb-machine-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 14px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid rgba(214, 180, 106, 0.55);
}
.pb-machine-brand {
  font: 800 11px/1 var(--pb-font-latin);
  letter-spacing: 2px;
  color: var(--pb-ink);
}
.pb-led-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font: 800 11px/1 var(--pb-font-latin);
  letter-spacing: 1.2px;
  color: #b8860b;
}
.pb-led-status[hidden] { display: none !important; }
.pb-led-lamp {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #e0a800;
  box-shadow: 0 0 10px rgba(224, 168, 0, 0.8);
  animation: pbBlink 0.6s infinite alternate;
}
.pb-led-status.is-done { color: var(--pb-success); }
.pb-led-status.is-done .pb-led-lamp {
  background: #3aa56b;
  box-shadow: 0 0 12px rgba(58, 165, 107, 0.7);
  animation: none;
}
@keyframes pbBlink {
  from { opacity: 0.35; transform: scale(0.9); }
  to   { opacity: 1; transform: scale(1.15); }
}

.pb-progress-wrap {
  width: 100%;
  margin-bottom: 12px;
}
.pb-progress-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: var(--pb-soft);
  margin-bottom: 6px;
}
.pb-progress-bar {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: #e7e2d3;
  overflow: hidden;
}
.pb-progress-fill {
  width: 0%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--pb-gold-dark), var(--pb-gold), var(--pb-gold-light));
  transition: width 0.18s linear;
}

.pb-dispenser {
  position: relative;
  width: min(100%, 300px);
  display: grid;
  justify-items: center;
}
.pb-slot-bezel {
  width: 100%;
  height: 26px;
  border-radius: 14px;
  background: linear-gradient(180deg, #f3e8c9 0%, #d9c692 50%, #b8a06a 100%);
  border: 1px solid rgba(164, 134, 77, 0.8);
  box-shadow: 0 8px 20px rgba(139, 107, 51, 0.28);
  display: grid;
  place-items: center;
  position: relative;
  z-index: 3;
}
.pb-slot-mouth {
  width: 88%;
  height: 7px;
  border-radius: 999px;
  background: #241d10;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.9);
}

.pb-chute {
  width: 100%;
  overflow: hidden;
  margin-top: -10px;
  padding: 10px 14px 28px;
  display: grid;
  justify-items: center;
  position: relative;
  z-index: 2;
}
.pb-chute::before {
  content: "";
  position: absolute;
  top: 6px;
  left: 8%;
  right: 8%;
  height: 22px;
  background: linear-gradient(180deg, rgba(60, 45, 15, 0.35), transparent);
  z-index: 3;
  pointer-events: none;
}

#pb-final-canvas {
  height: min(56vh, 540px);
  height: min(56dvh, 540px);
  width: auto;
  max-width: 100%;
  border-radius: 4px;
  box-shadow: 0 10px 24px rgba(9, 22, 41, 0.22);
  transform: translateY(-102%);
  will-change: transform;
}
#pb-final-canvas.is-ejecting { animation: pbThermalEject 3.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
@keyframes pbThermalEject {
  0%   { transform: translateY(-102%); }
  18%  { transform: translateY(-76%); }
  24%  { transform: translateY(-78%); }
  45%  { transform: translateY(-48%); }
  52%  { transform: translateY(-50%); }
  74%  { transform: translateY(-18%); }
  80%  { transform: translateY(-20%); }
  93%  { transform: translateY(2.5%); }
  100% { transform: translateY(0%); }
}

.pb-shine {
  position: absolute;
  top: 10px;
  bottom: 28px;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: min(calc(100% - 28px), 275px);
  z-index: 4;
  pointer-events: none;
  background: linear-gradient(115deg, transparent 38%, rgba(255, 255, 255, 0.7) 50%, transparent 62%);
  transform: translateX(-130%);
}
.pb-machine-stage.is-done .pb-shine { animation: pbShine 1.5s 0.1s ease-out; }
@keyframes pbShine {
  from { transform: translateX(-130%); }
  to   { transform: translateX(130%); }
}

.pb-confetti {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  overflow: hidden;
}
.pb-confetti span {
  position: absolute;
  top: -14px;
  width: 9px;
  height: 14px;
  border-radius: 3px;
  animation: pbConfettiFall 2.2s ease-out forwards;
}
@keyframes pbConfettiFall {
  0%   { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
  100% { transform: translateY(520px) rotate(540deg) scale(0.7); opacity: 0; }
}

.pb-result-side {
  display: grid;
  gap: 18px;
}

.pb-status-banner {
  padding: 20px 22px;
  border-radius: 22px;
  background: linear-gradient(135deg, #fffdf7, #f7efd9);
  border: 1px solid rgba(214, 180, 106, 0.65);
}
.pb-status-banner h3 {
  margin: 0 0 4px;
  font: 800 20px/1.3 var(--pb-font-display);
  color: var(--pb-heading);
}
.pb-status-banner p {
  margin: 0;
  font-size: 13.5px;
  color: var(--pb-soft);
  line-height: 1.75;
}

.pb-download-box {
  padding: 20px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(214, 180, 106, 0.65);
  display: grid;
  gap: 12px;
  box-shadow: 0 16px 36px rgba(9, 22, 41, 0.08);
  animation: pbPopIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.pb-download-box[hidden] { display: none !important; }
@keyframes pbPopIn {
  from { opacity: 0; transform: translateY(14px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.pb-modal .pb-dl-main {
  width: 100%;
  min-height: 52px;
  border-radius: 999px;
  background: linear-gradient(135deg, #d6b46a, #c8a353);
  color: var(--pb-heading);
  font: 700 14.5px/1 var(--pb-font-display);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 8px 24px rgba(214, 180, 106, 0.28);
  transition: transform 0.2s var(--pb-ease), box-shadow 0.2s, background 0.2s;
}
.pb-modal .pb-dl-main:hover {
  background: var(--pb-gold-light);
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(214, 180, 106, 0.4);
}

.pb-dl-subrow {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.pb-dl-subrow [hidden] { display: none !important; }
.pb-modal .pb-dl-sec {
  min-height: 44px;
  padding: 8px 14px;
  border-radius: 999px;
  background: transparent;
  border: 1px solid var(--pb-gold-dark);
  color: var(--pb-ink);
  font-size: 12.5px;
  font-weight: 600;
  transition: background 0.2s, color 0.2s;
}
.pb-modal .pb-dl-sec:hover {
  background: var(--pb-gold-light);
  color: var(--pb-heading);
}

.pb-modal .pb-retake-btn {
  width: 100%;
  min-height: 46px;
  border-radius: 999px;
  border: 1px solid var(--pb-line-strong);
  background: #fff;
  color: var(--pb-heading);
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s;
}
.pb-modal .pb-retake-btn:hover {
  border-color: var(--pb-gold-dark);
  background: #fffaf0;
}

/* ----------------------------------------------------------------------------
   6.5 CURTAIN INTRO (ม่านขาวเปิดตอนเข้าสภาโฟโต้ เหมือนทำเนียบสภา)
   ---------------------------------------------------------------------------- */
.pb-panel.is-curtain { overflow: hidden; }
.pb-curtain {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  cursor: pointer;
}
.pb-curtain[hidden] { display: none; }
.pb-curtain-half {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50.5%;
  background: radial-gradient(circle at 50% 50%, #ffffff 40%, #f5f3ee 100%);
  transition: transform 1s cubic-bezier(0.76, 0, 0.24, 1);
}
.pb-curtain-half.left {
  left: 0;
  border-right: 1px solid rgba(184, 146, 74, 0.25);
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.04);
}
.pb-curtain-half.right {
  right: 0;
  border-left: 1px solid rgba(184, 146, 74, 0.25);
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.04);
}
.pb-curtain.is-open .pb-curtain-half.left  { transform: translateX(-100%); }
.pb-curtain.is-open .pb-curtain-half.right { transform: translateX(100%); }
.pb-curtain-inner {
  position: relative;
  z-index: 2;
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 20px;
  text-align: center;
  transition: opacity 0.45s ease, transform 0.6s ease;
}
.pb-curtain.is-open .pb-curtain-inner {
  opacity: 0;
  transform: scale(0.92);
}
.pb-curtain-inner img {
  width: 130px;
  height: 130px;
  object-fit: contain;
  filter: drop-shadow(0 12px 24px rgba(16, 36, 61, 0.14));
  animation: pbcLogo 0.9s var(--pb-ease) both;
}
.pb-curtain-inner b {
  font: 800 clamp(24px, 4vw, 34px)/1.3 var(--pb-font-display);
  letter-spacing: 3px;
  color: #9c7938;
  animation: pbcText 0.9s 0.2s both;
}
.pb-curtain-inner i {
  display: block;
  width: 64px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #c69f3b, transparent);
  animation: pbcText 0.9s 0.35s both;
}
@keyframes pbcLogo {
  from { opacity: 0; transform: scale(0.7); filter: blur(10px); }
  to   { opacity: 1; transform: none; filter: drop-shadow(0 12px 24px rgba(16, 36, 61, 0.14)); }
}
@keyframes pbcText {
  from { opacity: 0; transform: translateY(10px); letter-spacing: 8px; }
  to   { opacity: 1; transform: none; }
}

/* ----------------------------------------------------------------------------
   7. RESPONSIVE & REDUCED MOTION
   ---------------------------------------------------------------------------- */
@media (max-width: 880px) {
  .pb-layout,
  .pb-result-grid { grid-template-columns: 1fr; }
  .pb-side-preview { position: static; }
  .pb-machine-stage { width: 100%; max-width: 400px; margin: 0 auto; }
  .pb-panel { padding: 24px 18px 30px; border-radius: 24px; }
  .pb-logo-badge img { height: 64px; max-width: 90px; }
  .pb-modal { padding: 10px; }
  .pb-curtain-inner img { width: 104px; height: 104px; }
}

@media (prefers-reduced-motion: reduce) {
  .pb-modal,
  .pb-idle-icon,
  .pb-count,
  .pb-pose,
  .pb-flash.go,
  .pb-strip-canvas.pb-pop,
  .pb-machine-stage.is-printing,
  .pb-machine-stage.is-done .pb-shine,
  #pb-final-canvas.is-ejecting,
  .pb-download-box { animation: none !important; }
  #pb-final-canvas { transform: translateY(0) !important; }
}
`;

  const PB_HTML = `
<div class="pb-modal" id="pbModal" hidden role="dialog" aria-modal="true" aria-label="สภาโฟโต้">
  <div class="pb-panel is-curtain" id="pb-panel">
    <div class="pb-curtain" id="pb-curtain" hidden>
      <div class="pb-curtain-half left"></div>
      <div class="pb-curtain-half right"></div>
      <div class="pb-curtain-inner">
        <img src="logodyc.png" alt="">
        <b>สภาโฟโต้</b>
        <i></i>
      </div>
    </div>
    <div class="pb-topbar">
      <div class="pb-head">
        <div class="pb-logo-badge">
          <img src="logodyc.png" alt="CKSC">
        </div>
        <div class="pb-title-wrap">
          <div class="pb-eyebrow">CKSC PHOTO BOOTH</div>
          <h2>สภาโฟโต้</h2>
        </div>
      </div>
      <button type="button" class="pb-close" data-photo-close aria-label="ปิด">&times;</button>
    </div>

    <p class="pb-lead">ถ่ายรูปสไตล์ตู้สติกเกอร์ 4 ช่อง เลือกโทนสีกล้องและลวดลายกรอบที่ชอบ พอถ่ายครบ 4 ช็อต เครื่องจะปริ้นท์แถบรูปออกมาให้ดาวน์โหลดเก็บไว้เป็นที่ระลึกได้เลย</p>

    <!-- โหมดที่ 1: สตูดิโอถ่ายภาพ -->
    <div class="pb-studio" id="pb-studio">
      <div class="pb-layout">
        <div>
          <div class="pb-stage-card">
            <div class="pb-stage">
              <video id="pb-cam" playsinline muted></video>
              <div class="pb-idle" id="pb-idle">
                <div>
                  <div class="pb-idle-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>
                  </div>
                  <b>กดปุ่ม &ldquo;เปิดกล้อง&rdquo; ด้านล่าง</b>
                  อนุญาตให้เบราว์เซอร์เข้าถึงกล้องเพื่อเริ่มถ่ายรูป 4 ช็อต
                </div>
              </div>
              <div class="pb-shotbar" id="pb-shotbar" hidden>
                <i></i><i></i><i></i><i></i>
              </div>
              <div class="pb-count" id="pb-count" hidden></div>
              <div class="pb-pose" id="pb-pose" hidden></div>
              <div class="pb-flash" id="pb-flash"></div>
            </div>

            <div class="pb-controls">
              <button type="button" class="pb-btn pb-gold" id="pb-main">เปิดกล้อง</button>
              <button type="button" class="pb-btn pb-line" id="pb-flip" hidden>สลับกล้อง</button>
            </div>
            <p class="pb-msg" id="pb-msg" role="status"></p>
          </div>

          <div class="pb-opts">
            <div class="pb-opt-group">
              <label>
                <span>โทนสีกล้อง</span>
                <span class="pb-opt-hint">เลือกได้ 3 สไตล์</span>
              </label>
              <div class="pb-chips" id="pb-tones"></div>
            </div>

            <div class="pb-opt-group">
              <label>
                <span>สีและลวดลายกรอบ</span>
                <span class="pb-opt-hint" id="pb-frame-name">ทองคลาสสิก</span>
              </label>
              <div class="pb-swatches" id="pb-swatches"></div>
            </div>

            <div class="pb-opt-group">
              <label for="pb-cap">
                <span>ข้อความใต้แถบรูป</span>
                <span class="pb-opt-hint">สูงสุด 28 ตัวอักษร</span>
              </label>
              <input type="text" id="pb-cap" maxlength="28" value="สภาโฟโต้ CKK" placeholder="พิมพ์ข้อความใต้รูป...">
            </div>
          </div>
        </div>

        <div class="pb-side-preview">
          <span class="pb-side-label">ตัวอย่างแถบรูป</span>
          <canvas id="pb-strip" class="pb-strip-canvas"></canvas>
          <p class="pb-note" id="pb-note">รูปจะค่อย ๆ เติมลงในช่อง 1-4 และปริ้นท์ออกจากเครื่องเมื่อถ่ายครบ</p>
        </div>
      </div>
    </div>

    <!-- โหมดที่ 2: เครื่องปริ้นท์รูปออกมาเมื่อถ่ายเสร็จ -->
    <div class="pb-result" id="pb-result" hidden>
      <div class="pb-result-grid">
        <div class="pb-machine-stage" id="pb-machine">
          <div class="pb-confetti" id="pb-confetti"></div>

          <div class="pb-progress-wrap">
            <div class="pb-progress-meta">
              <span id="pb-prog-label">กำลังพิมพ์ภาพออกจากเครื่อง...</span>
              <span id="pb-prog-pct">0%</span>
            </div>
            <div class="pb-progress-bar">
              <div class="pb-progress-fill" id="pb-prog-fill"></div>
            </div>
          </div>

          <div class="pb-dispenser">
            <div class="pb-slot-bezel">
              <div class="pb-slot-mouth"></div>
            </div>
            <div class="pb-chute">
              <canvas id="pb-final-canvas"></canvas>
              <div class="pb-shine"></div>
            </div>
          </div>
        </div>

        <div class="pb-result-side">

          <div class="pb-download-box" id="pb-dl-box" hidden>
            <button type="button" class="pb-dl-main" id="pb-dl">ดาวน์โหลดรูปภาพ (PNG)</button>
            <div class="pb-dl-subrow">
              <button type="button" class="pb-dl-sec" id="pb-reprint">ปริ้นท์โชว์อีกครั้ง</button>
              <button type="button" class="pb-dl-sec" id="pb-share" hidden>แชร์ให้เพื่อน (LINE / IG)</button>
            </div>
          </div>

          <div class="pb-opts" id="pb-post-opts">
            <div class="pb-opt-group">
              <label>เปลี่ยนโทนสีภาพ</label>
              <div class="pb-chips" id="pb-tones-post"></div>
            </div>
            <div class="pb-opt-group">
              <label>
                <span>เปลี่ยนลวดลายกรอบ</span>
                <span class="pb-opt-hint" id="pb-frame-name-post">ทองคลาสสิก</span>
              </label>
              <div class="pb-swatches" id="pb-swatches-post"></div>
            </div>
            <div class="pb-opt-group">
              <label for="pb-cap-post">แก้ไขข้อความใต้แถบรูป</label>
              <input type="text" id="pb-cap-post" maxlength="28" value="สภาโฟโต้ CKK">
            </div>
          </div>

          <button type="button" class="pb-retake-btn" id="pb-retake">กลับไปถ่ายใหม่ (4 ช็อต)</button>
        </div>
      </div>
    </div>
  </div>
</div>
`;

  /* ท่าโพสที่โผล่ระหว่างนับถอยหลัง */
  const POSES = [
    "ยิ้มกว้าง ๆ เห็นฟันครบทุกซี่เลย",
    "ยิ้มหวานแบบไม่เห็นฟัน",
    "ยิ้มตาหยี เหมือนได้กินไอศกรีมอร่อย ๆ",
    "ชูสองนิ้วข้างแก้ม ยิ้มหวาน",
    "ทำมือรูปตัว V ใต้คาง",
    "ทำมือรูปหัวใจดวงใหญ่ ๆ",
    "ทำมินิฮาร์ทเล็ก ๆ น่ารัก",
    "ทำแก้มป่องเหมือนลูกโป่ง",
    "เอามือเท้าคาง เอียงคอนิด ๆ",
    "โบกมือบ๊ายบายทักทายกล้อง",
    "ชูนิ้วโป้งกดไลก์ เยี่ยมไปเลย",
    "ทำท่าจุ๊ ๆ เงียบไว้นะ",
    "เอามือปิดปากหัวเราะคิกคัก",
    "ทำท่าเขินอาย เอามือแตะแก้ม",
    "ขยิบตาหนึ่งข้าง ปิ๊ง ๆ",
    "ยักคิ้วหลิ่วตาใส่กล้อง",
    "ทำปากจู๋น่ารัก ๆ",
    "เอานิ้วจิ้มแก้มตัวเอง จึ้ก ๆ",
    "ทำท่าดอกไม้บานใต้คาง",
    "ทำมือกรอบรูปที่หน้าตัวเอง",
    "กอดอกแล้วยิ้มกว้างให้กล้อง",
    "ชูมือขึ้นฟ้า ดีใจสุด ๆ",
    "ทำท่าปรบมือรัว ๆ",
    "ทำท่าตะเบ๊ะ พร้อมรายงานตัว",
    "เอามือทำรูปดาวเหนือหัว",

    "ทำท่าแมวเหมียว ข่วนอากาศ เมี๊ยว ๆ",
    "ทำท่ากระต่ายน้อย ชูสองนิ้วเป็นหูยาว ๆ",
    "ทำท่าหมีน้อย เอามือทำหูกลม ๆ บนหัว",
    "ทำท่าลูกเสือคำราม แฮ่",
    "ทำท่าลูกหมาน้อยแลบลิ้นแฮ่ ๆ",
    "ทำท่าช้างน้อย โบกงวงไปมา",
    "ทำท่ากบน้อย อ๊บ ๆ",
    "ทำท่าเป็ดน้อย ก๊าบ ๆ",
    "ทำท่าผีเสื้อกระพือปีก",
    "ทำท่าปลาทอง ทำปากพะงาบ ๆ",
    "ทำท่าลิงน้อย เจี๊ยก ๆ",
    "ทำท่าแพนด้าน่ารัก เอามือปิดตา",
    "ทำท่าไดโนเสาร์ตัวใหญ่ แง่ม ๆ",
    "ทำท่านกน้อยกางปีกบิน",
    "ทำท่าปูหนีบ ชูมือทำก้ามปู",
    "ทำท่าปลาหมึก โบกมือยุกยิก",
    "ทำท่าสิงโตเจ้าป่าคำราม",
    "ทำท่าหนูแฮมสเตอร์เคี้ยวอาหารตุ้ย ๆ",
    "ทำท่านกฮูก ตาโต ๆ",
    "ทำท่าเต่าน้อยหดคอ",

    "ทำหน้าตลกสุด ๆ ห้ามห่วงหล่อห่วงสวย",
    "ทำตาโตตกใจสุดขีด โอ้โห",
    "ทำหน้าอ้าปากค้าง เหมือนเห็นของขวัญชิ้นใหญ่",
    "แลบลิ้นทะเล้นใส่กล้อง",
    "ทำหน้าสงสัย เอ๊ะ อะไรนะ",
    "ทำท่าคิดหนัก เหมือนกำลังแก้ปริศนา",
    "ทำหน้าง่วงนอน หาววอด ๆ",
    "ทำท่าหิวข้าว เอามือลูบท้อง",
    "ทำท่ากินขนมอร่อยที่สุดในโลก",
    "ทำหน้าเปรี้ยวจี๊ด เหมือนเพิ่งกินมะนาว",
    "ทำท่าหนาวสั่น กอดตัวเอง บรื๋อ",
    "ทำท่าร้อนจัง เอามือพัด ๆ",
    "ทำหน้าบึ้งงอนตุ๊บป่อง",
    "หัวเราะร่าเริงแบบมีความสุขสุด ๆ",
    "ทำหน้าว้าว ประทับใจมาก",
    "ทำท่าแอบมองลอดผ่านช่องนิ้วมือ",
    "ทำท่าไม่ได้ยินอะไรเลย เอามือปิดหู",
    "ทำท่ามองไม่เห็น เอามือปิดตา",
    "ทำหน้าเหมือนผีหลอก แบร่",
    "ทำหน้าอึ้งแล้วเปลี่ยนเป็นยิ้มกว้าง",

    "ทำท่าซุปเปอร์ฮีโร่เตรียมปล่อยพลัง",
    "ทำท่าเบ่งกล้ามโชว์ความแข็งแรง",
    "ทำท่านินจาซ่อนตัว ฟิ้ว ๆ",
    "ทำท่าหุ่นยนต์ขยับตัว ติ๊ด ๆ",
    "ทำท่ามนุษย์ต่างดาว บี๊บ ๆ",
    "ทำท่าเจ้าชายเจ้าหญิงแสนสง่า",
    "ทำท่าพ่อมดแม่มดน้อยร่ายเวทมนตร์",
    "ทำท่าถือไมค์ร้องเพลงโปรด",
    "ทำท่าดีดกีตาร์ร็อกแอนด์โรล",
    "ทำท่าตีกลองสุดมันส์",
    "ทำท่าถือกล้องถ่ายรูป แชะ ๆ",
    "ทำท่านักสืบส่องแว่นขยาย",
    "ทำท่าคุณครูใจดีสอนหนังสือ",
    "ทำท่านักบินอวกาศลอยในอวกาศ",
    "ทำท่ากัปตันเรือส่องกล้องทางไกล",
    "ทำท่าเชฟทำอาหารจานเด็ด",
    "ทำท่านักกีฬาชูถ้วยรางวัลชนะเลิศ",
    "ทำท่าซานตาคลอสใจดี โฮะ โฮะ โฮะ",
    "ทำท่าเป่าเทียนเค้กวันเกิด ฟู่",
    "ทำท่ากางร่มเดินเล่นวันฝนตก",

    "หันไปยิ้มให้เพื่อนข้าง ๆ",
    "ทำท่าซุบซิบกระซิบความลับกับเพื่อน",
    "ทำหัวใจคนละครึ่งกับเพื่อนข้าง ๆ",
    "โอบไหล่เพื่อนซี้ ยิ้มพร้อมกัน",
    "ทำหน้าเหมือนกันทั้งกลุ่มเลย",
    "ชูมือขึ้นพร้อมกันทั้งกลุ่ม",
    "แอบโผล่หน้ามาจากขอบจอ",
    "ชี้นิ้วมาที่กล้อง แบบ เธอนั่นแหละ",
    "ทำท่าเป่ายิ้งฉุบ ค้อน กรรไกร กระดาษ",
    "ทำท่าเต้นดุ๊กดิ๊กตามจังหวะ",
    "มองขึ้นข้างบน เหมือนกำลังนึกฝัน",
    "หันข้างนิด ๆ แล้วหันมายิ้มให้กล้อง",
    "ส่งหัวใจดวงโต ๆ ให้คนดู",
    "โพสท่าที่เท่และน่ารักที่สุดของตัวเอง",
    "ยิ้มส่งท้าย ปิดฉากสวย ๆ"
  ];

  let api = null;

  function build() {
    const st = document.createElement("style");
    st.id = "pb-style";
    st.textContent = PB_CSS;
    document.head.appendChild(st);
    document.body.insertAdjacentHTML("beforeend", PB_HTML);
    return init();
  }

  document.addEventListener("click", e => {
    if (!e.target.closest("[data-photo-open]")) return;
    e.preventDefault();
    if (!api) api = build();
    api.open();
  });

  function init() {
    const $ = id => document.getElementById("pb-" + id);
    const cam = $("cam");
    const strip = $("strip");
    const finalCanvas = $("final-canvas");
    const ctx = strip.getContext("2d");
    const fctx = finalCanvas.getContext("2d");

    /* ขนาดความละเอียดสูงสำหรับแถบรูป */
    const W = 640;
    const PW = 552;
    const PH = 414;
    const PAD = 44;
    const GAP = 24;
    const FOOT = 200;
    const H = PAD + 4 * PH + 3 * GAP + FOOT;

    strip.width = W;
    strip.height = H;
    finalCanvas.width = W;
    finalCanvas.height = H;

    /* ------------------------------------------------------------------------
       STATE
       ------------------------------------------------------------------------ */
    let photos = [];
    let tone = [];
    let toneIdx = 0;
    let stream = null;
    let facing = "user";
    let busy = false;
    let session = 0;

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    /* ------------------------------------------------------------------------
       PRINT SOUND — เสียงฟิล์มเดินออกจากเครื่อง (เสียงเดียวในระบบ)
       เสียงมอเตอร์ครางเบา ๆ + เสียงฟันเฟืองกรอฟิล์ม "แกร็ก ๆ ๆ" 4 จังหวะ
       ตรงกับจังหวะรูปไหลออกใน animation (3.1 วินาที)
       ------------------------------------------------------------------------ */
    let audioCtx = null;
    let noiseBuf = null;
    let printMaster = null;

    function getAudio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function getNoise(ac) {
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      return noiseBuf;
    }

    function stopPrintSound() {
      if (audioCtx && printMaster) {
        try {
          printMaster.gain.cancelScheduledValues(audioCtx.currentTime);
          printMaster.gain.setValueAtTime(0, audioCtx.currentTime);
        } catch (e) {}
      }
      printMaster = null;
    }

    function playPrintSound() {
      const ac = getAudio();
      if (!ac) return;
      stopPrintSound();

      const master = ac.createGain();
      master.gain.value = 1;
      master.connect(ac.destination);
      printMaster = master;

      const t0 = ac.currentTime + 0.03;
      const noise = getNoise(ac);

      // ติ๊ก เบา ๆ เหมือนฟันเฟืองของเล่น
      const tick = (t, vol) => {
        const src = ac.createBufferSource();
        src.buffer = noise;
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 3000 + Math.random() * 900;
        bp.Q.value = 2;
        const g = ac.createGain();
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.014);
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start(t, Math.random() * 0.8, 0.02);
      };

      // ตื๊ดเล็ก ๆ คล้ายระฆังจิ๋ว
      const pip = (t, freq, vol, dur) => {
        [[freq, vol], [freq * 2, vol * 0.25]].forEach(([f, v]) => {
          const osc = ac.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t);
          const g = ac.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(v, t + 0.006);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(g);
          g.connect(master);
          osc.start(t);
          osc.stop(t + dur + 0.02);
        });
      };

      // เสียงมอเตอร์จิ๋วหึ่ง ๆ แบบนุ่ม ๆ
      const purr = (t, dur) => {
        const osc = ac.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(170, t);
        osc.frequency.linearRampToValueAtTime(250, t + dur);
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 600;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + 0.05);
        g.gain.setValueAtTime(0.035, t + dur - 0.06);
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      };

      // ช่วงที่รูปเลื่อนออก ตาม keyframes ของ pbThermalEject
      const segs = [[0, 0.56], [0.74, 1.4], [1.6, 2.3], [2.48, 2.9]];
      const notes = [1046.5, 1318.5, 1568, 2093]; // โด มี ซอล โด
      segs.forEach(([a, b], idx) => {
        purr(t0 + a, b - a);
        let i = 0;
        for (let t = a; t < b; t += 0.07 + Math.random() * 0.015) {
          tick(t0 + t, i % 3 === 0 ? 0.09 : 0.05);
          i++;
        }
        pip(t0 + b - 0.04, notes[idx], 0.11, 0.16);
      });

      // จบ: ป๊อปเบา ๆ แล้วติ๊งติ๊ง
      const pt = t0 + 2.95;
      const pop = ac.createOscillator();
      const pg = ac.createGain();
      pop.type = "sine";
      pop.frequency.setValueAtTime(380, pt);
      pop.frequency.exponentialRampToValueAtTime(900, pt + 0.08);
      pg.gain.setValueAtTime(0.12, pt);
      pg.gain.exponentialRampToValueAtTime(0.001, pt + 0.1);
      pop.connect(pg);
      pg.connect(master);
      pop.start(pt);
      pop.stop(pt + 0.12);
      pip(pt + 0.07, 1568, 0.09, 0.2);
      pip(pt + 0.16, 2093, 0.09, 0.3);
    }

    /* ------------------------------------------------------------------------
       FRAMES (ไม่มีโทนกรมท่า / ไม่มีอิโมจิ)
       ------------------------------------------------------------------------ */
    const FRAMES = [
      { n: "ทองคลาสสิก",         bg: "#d6b46a", fg: "#091629", pat: "none" },
      { n: "ดำคลาสสิก",        bg: "#111111", fg: "#ffffff", pat: "none" },
      { n: "ดำฟิล์ม",           bg: "#111111", fg: "#ffffff", pat: "film",    pt: "#f7f6f1" },
      { n: "ชมพูพาสเทลลายจุด",   bg: "#ffd6e4", fg: "#8f244d", pat: "dots",    pt: "#ffffff" },
      { n: "ฟ้าลายตาราง",         bg: "#d9efff", fg: "#1b4978", pat: "gingham", pt: "rgba(255,255,255,0.7)" },
      { n: "ครีมลายหัวใจ",        bg: "#fff6e6", fg: "#c8465d", pat: "hearts",  pt: "#ff9bb3" },
      { n: "ลาเวนเดอร์ลายดาว",    bg: "#ece0ff", fg: "#4a2c75", pat: "stars",   pt: "#ffffff" },
      { n: "มิ้นต์ลายทางเฉียง",   bg: "#d7f5e3", fg: "#194d33", pat: "stripes", pt: "rgba(255,255,255,0.65)" },
      { n: "พีชลายดอกเดซี่",      bg: "#ffe6d5", fg: "#9c3d1e", pat: "daisy",   pt: "#ffffff" },
      { n: "เลมอนลายคลื่น",       bg: "#fff5c2", fg: "#755b00", pat: "waves",   pt: "#ffffff" },
      { n: "สตรอว์เบอร์รีมิลค์",   bg: "#ffeaf0", fg: "#b52b4c", pat: "berry",   pt: "#ff7597" },
      { n: "ไลแลคลายโบว์",        bg: "#f3e5f5", fg: "#5e276b", pat: "bows",    pt: "#d19fe0" },
      { n: "ท้องฟ้ายามเช้า",       bg: "#dff1ff", fg: "#1b4978", pat: "sparkle", pt: "rgba(214,180,106,0.9)" },
      { n: "ตารางหมากรุกน่ารัก",   bg: "#e8f0fe", fg: "#1e3a8a", pat: "checker", pt: "#ffffff" },
      { n: "ขาวมินิมอล",          bg: "#ffffff", fg: "#091629", pat: "none" }
    ];
    let frame = FRAMES[0];

    /* ------------------------------------------------------------------------
       3 CAMERA TONES: ปกติ, ฟิล์มวินเทจ, ขาวดำ
       ------------------------------------------------------------------------ */
    const ID = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
    const mix = (A, B, t) => A.map((r, i) => r.map((v, j) => v * t + B[i][j] * (1 - t)));
    const mul = (A, B) => A.map((r, i) => [0, 1, 2, 3].map(j =>
      r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j] + (j === 3 ? r[3] : 0)
    ));
    const SEPIA = [
      [0.393, 0.769, 0.189, 0],
      [0.349, 0.686, 0.168, 0],
      [0.272, 0.534, 0.131, 0]
    ];
    const lum = (k, o) => [
      [0.299 * k, 0.587 * k, 0.114 * k, o],
      [0.299 * k, 0.587 * k, 0.114 * k, o],
      [0.299 * k, 0.587 * k, 0.114 * k, o]
    ];

    const TONES = [
      { n: "ปกติ", m: ID, vignette: false },
      {
        n: "ฟิล์มวินเทจ",
        m: mul([[1.03, 0, 0, 0.03], [0, 0.98, 0, 0.02], [0, 0, 0.88, 0.03]], mix(SEPIA, ID, 0.68)),
        vignette: true
      },
      { n: "ขาวดำ", m: lum(1.18, -0.08), vignette: true }
    ];

    // SVG Filter สำหรับพรีวิวกล้องสด
    document.body.insertAdjacentHTML("beforeend",
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
      TONES.map((t, i) =>
        `<filter id="pbtone${i}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${
          t.m.map(r => `${r[0]} ${r[1]} ${r[2]} 0 ${r[3]}`).join(" ")
        } 0 0 0 1 0"/></filter>`
      ).join("") +
      "</svg>"
    );

    function applyTone(src) {
      const c = document.createElement("canvas");
      c.width = src.width;
      c.height = src.height;
      const g = c.getContext("2d");
      g.drawImage(src, 0, 0);

      const tObj = TONES[toneIdx];
      if (toneIdx !== 0) {
        const m = tObj.m;
        const img = g.getImageData(0, 0, c.width, c.height);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], gg = d[i + 1], b = d[i + 2];
          d[i]     = m[0][0] * r + m[0][1] * gg + m[0][2] * b + m[0][3] * 255;
          d[i + 1] = m[1][0] * r + m[1][1] * gg + m[1][2] * b + m[1][3] * 255;
          d[i + 2] = m[2][0] * r + m[2][1] * gg + m[2][2] * b + m[2][3] * 255;
        }
        g.putImageData(img, 0, 0);
      }

      if (tObj.vignette) {
        const grad = g.createRadialGradient(
          c.width / 2, c.height / 2, c.width * 0.28,
          c.width / 2, c.height / 2, c.width * 0.68
        );
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, "rgba(0,0,0,0.28)");
        g.fillStyle = grad;
        g.fillRect(0, 0, c.width, c.height);
      }
      return c;
    }

    function setTone(i) {
      toneIdx = i;
      cam.style.filter = i ? `url(#pbtone${i})` : "none";
      [...$("tones").children].forEach((c, idx) => c.setAttribute("aria-pressed", String(idx === i)));
      [...$("tones-post").children].forEach((c, idx) => c.setAttribute("aria-pressed", String(idx === i)));
      if (!busy && photos.length) {
        tone = photos.map(applyTone);
        draw();
      }
    }

    TONES.forEach((t, i) => {
      ["tones", "tones-post"].forEach(containerId => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pb-chip";
        b.textContent = t.n;
        b.setAttribute("aria-pressed", String(i === 0));
        b.onclick = () => setTone(i);
        $(containerId).appendChild(b);
      });
    });

    /* ------------------------------------------------------------------------
       CANVAS RENDERER
       ------------------------------------------------------------------------ */
    const logo = new Image();
    logo.src = "logodyc.png";
    logo.onload = draw;

    function drawHeart(g, cx, cy, s) {
      g.beginPath();
      g.moveTo(cx, cy + s * 0.9);
      g.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.4);
      g.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9);
      g.fill();
    }
    function drawStar(g, cx, cy, r, points) {
      const inner = r * 0.45;
      g.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (Math.PI / points) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath();
      g.fill();
    }
    function drawSparkle(g, cx, cy, r) {
      g.beginPath();
      g.moveTo(cx, cy - r);
      g.quadraticCurveTo(cx, cy, cx + r, cy);
      g.quadraticCurveTo(cx, cy, cx, cy + r);
      g.quadraticCurveTo(cx, cy, cx - r, cy);
      g.quadraticCurveTo(cx, cy, cx, cy - r);
      g.fill();
    }
    function drawDaisy(g, cx, cy, r, petal, center) {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        g.beginPath();
        g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.62, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = center;
      g.beginPath();
      g.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = petal;
    }
    function drawBerry(g, cx, cy, r) {
      g.beginPath();
      g.moveTo(cx - r, cy - r * 0.4);
      g.quadraticCurveTo(cx - r, cy + r * 1.1, cx, cy + r * 1.2);
      g.quadraticCurveTo(cx + r, cy + r * 1.1, cx + r, cy - r * 0.4);
      g.quadraticCurveTo(cx, cy - r * 0.9, cx - r, cy - r * 0.4);
      g.fill();
    }
    function drawBow(g, cx, cy, r) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx - r * 1.3, cy - r * 0.8);
      g.lineTo(cx - r * 1.3, cy + r * 0.8);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + r * 1.3, cy - r * 0.8);
      g.lineTo(cx + r * 1.3, cy + r * 0.8);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(cx, cy, r * 0.38, 0, Math.PI * 2);
      g.fill();
    }

    function drawPattern(g) {
      g.fillStyle = frame.bg;
      g.fillRect(0, 0, W, H);
      if (!frame.pat || frame.pat === "none") return;

      g.save();
      const p = frame.pat;
      if (p === "goldborder") {
        g.strokeStyle = "rgba(164, 134, 77, 0.75)";
        g.lineWidth = 4;
        g.strokeRect(16, 16, W - 32, H - 32);
        g.lineWidth = 1.5;
        g.strokeRect(24, 24, W - 48, H - 48);
      } else if (p === "dots") {
        g.fillStyle = frame.pt;
        for (let y = 20; y < H; y += 38) {
          for (let x = 20; x < W; x += 38) {
            const ox = (Math.floor(y / 38) % 2) * 19;
            g.beginPath();
            g.arc(x + ox, y, 5.5, 0, Math.PI * 2);
            g.fill();
          }
        }
      } else if (p === "gingham") {
        g.fillStyle = frame.pt;
        const sz = 32;
        for (let y = 0; y < H; y += sz * 2) g.fillRect(0, y, W, sz);
        for (let x = 0; x < W; x += sz * 2) g.fillRect(x, 0, sz, H);
      } else if (p === "checker") {
        g.fillStyle = frame.pt;
        const sz = 32;
        for (let y = 0; y < H; y += sz) {
          for (let x = 0; x < W; x += sz) {
            if (((x / sz) + (y / sz)) % 2 === 0) g.fillRect(x, y, sz, sz);
          }
        }
      } else if (p === "stripes") {
        g.strokeStyle = frame.pt;
        g.lineWidth = 12;
        for (let i = -H; i < W + H; i += 32) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + H, H);
          g.stroke();
        }
      } else if (p === "waves") {
        g.strokeStyle = frame.pt;
        g.lineWidth = 4;
        for (let y = 24; y < H; y += 36) {
          g.beginPath();
          for (let x = 0; x <= W; x += 16) {
            const wy = y + Math.sin(x * 0.08) * 6;
            x === 0 ? g.moveTo(x, wy) : g.lineTo(x, wy);
          }
          g.stroke();
        }
      } else if (p === "film") {
        g.fillStyle = frame.pt;
        const hw = 14, hh = 22;
        for (let y = 18; y < H - hh; y += 44) {
          [14, W - 14 - hw].forEach(hx => {
            g.beginPath();
            if (g.roundRect) g.roundRect(hx, y, hw, hh, 4);
            else g.rect(hx, y, hw, hh);
            g.fill();
          });
        }
      } else {
        g.fillStyle = frame.pt;
        for (let y = 24; y < H; y += 48) {
          for (let x = 24; x < W; x += 48) {
            const ox = (Math.floor(y / 48) % 2) * 24;
            const cx = x + ox;
            if (p === "hearts") drawHeart(g, cx, y, 7);
            else if (p === "stars") drawStar(g, cx, y, 9, 5);
            else if (p === "daisy") drawDaisy(g, cx, y, 5, frame.pt, "#f2b84b");
            else if (p === "berry") drawBerry(g, cx, y, 8);
            else if (p === "bows") drawBow(g, cx, y, 8);
            else if (p === "sparkle") drawSparkle(g, cx, y, 9);
          }
        }
      }
      g.restore();
    }

    function draw() {
      drawPattern(ctx);
      const x = (W - PW) / 2;

      for (let i = 0; i < 4; i++) {
        const y = PAD + i * (PH + GAP);
        if (tone[i]) {
          ctx.save();
          ctx.shadowColor = "rgba(9, 22, 41, 0.14)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x - 6, y - 6, PW + 12, PH + 12);
          ctx.restore();
          ctx.drawImage(tone[i], x, y);
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
          ctx.fillRect(x, y, PW, PH);
          ctx.strokeStyle = frame.fg + "33";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, PW, PH);

          ctx.fillStyle = frame.fg + "55";
          ctx.font = "800 92px Manrope, Anuphan, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(i + 1), W / 2, y + PH / 2);
        }
      }

      /* ส่วนท้าย: โลโก้ + ข้อความ + วันที่ */
      const fy = PAD + 4 * PH + 3 * GAP;

      ctx.save();
      ctx.strokeStyle = frame.fg + "26";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 60, fy + 10);
      ctx.lineTo(x + PW - 60, fy + 10);
      ctx.stroke();
      ctx.restore();

      if (logo.complete && logo.naturalWidth) {
        const box = 100;
        const ratio = logo.naturalWidth / logo.naturalHeight;
        const lw = ratio >= 1 ? box : box * ratio;
        const lh = ratio >= 1 ? box / ratio : box;
        ctx.save();
        ctx.shadowColor = "rgba(60, 45, 15, 0.22)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(logo, W / 2 - lw / 2, fy + 22 + (box - lh) / 2, lw, lh);
        ctx.restore();
      }

      const capText = ($("cap").value || "").trim() || "CKSC Student Council";
      ctx.fillStyle = frame.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = "800 31px Anuphan, sans-serif";
      ctx.fillText(capText, W / 2, fy + 166);


      fctx.clearRect(0, 0, W, H);
      fctx.drawImage(strip, 0, 0);
    }

    /* ------------------------------------------------------------------------
       FRAME SWATCHES & CAPTION SYNC
       ------------------------------------------------------------------------ */
    function selectFrame(idx) {
      frame = FRAMES[idx];
      $("frame-name").textContent = frame.n;
      $("frame-name-post").textContent = frame.n;
      [...$("swatches").children].forEach((c, i) => c.setAttribute("aria-pressed", String(i === idx)));
      [...$("swatches-post").children].forEach((c, i) => c.setAttribute("aria-pressed", String(i === idx)));
      draw();
    }

    FRAMES.forEach((f, i) => {
      ["swatches", "swatches-post"].forEach(containerId => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pb-sw";
        b.setAttribute("aria-pressed", String(i === 0));
        b.title = f.n;

        const dot = document.createElement("span");
        dot.className = "pb-sw-dot";
        dot.style.background = f.bg;

        const txt = document.createElement("span");
        txt.textContent = f.n;

        b.appendChild(dot);
        b.appendChild(txt);
        b.onclick = () => selectFrame(i);
        $(containerId).appendChild(b);
      });
    });

    function syncCaption(val) {
      $("cap").value = val;
      $("cap-post").value = val;
      draw();
    }
    $("cap").addEventListener("input", e => syncCaption(e.target.value));
    $("cap-post").addEventListener("input", e => syncCaption(e.target.value));

    /* ------------------------------------------------------------------------
       CAMERA & CAPTURE FLOW
       ------------------------------------------------------------------------ */
    async function openCam() {
      $("msg").textContent = "";
      try {
        stream?.getTracks().forEach(t => t.stop());
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false
        });
        cam.srcObject = stream;
        await cam.play();
        cam.style.transform = facing === "user" ? "scaleX(-1)" : "none";
        $("idle").hidden = true;
        $("main").textContent = "เริ่มถ่าย 4 ภาพ";
        $("flip").hidden = false;
      } catch (e) {
        $("msg").textContent = "เปิดกล้องไม่ได้ กรุณากดอนุญาตการใช้กล้องในเบราว์เซอร์ แล้วลองใหม่ (ต้องเปิดผ่าน https)";
      }
    }

    function capture() {
      const c = document.createElement("canvas");
      c.width = PW;
      c.height = PH;
      const g = c.getContext("2d");
      const vw = cam.videoWidth;
      const vh = cam.videoHeight;
      const r = PW / PH;
      let sw = vw;
      let sh = vw / r;
      if (sh > vh) {
        sh = vh;
        sw = vh * r;
      }
      if (facing === "user") {
        g.translate(PW, 0);
        g.scale(-1, 1);
      }
      g.drawImage(cam, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, PW, PH);
      return c;
    }

    /* ------------------------------------------------------------------------
       CONFETTI & PRINT REVEAL
       ------------------------------------------------------------------------ */
    function launchConfetti() {
      const box = $("confetti");
      box.innerHTML = "";
      const colors = ["#d6b46a", "#ecd7a3", "#a4864d", "#f3dfa6", "#f2b8c6", "#9bd8b8"];
      for (let i = 0; i < 36; i++) {
        const p = document.createElement("span");
        p.style.left = Math.random() * 100 + "%";
        p.style.background = colors[i % colors.length];
        p.style.animationDelay = (Math.random() * 0.45) + "s";
        p.style.animationDuration = (1.6 + Math.random() * 1) + "s";
        box.appendChild(p);
      }
      setTimeout(() => { box.innerHTML = ""; }, 3000);
    }

    async function runPrintSequence(mySession) {
      const machine = $("machine");

      $("studio").hidden = true;
      $("result").hidden = false;
      $("panel").classList.add("is-result");
      $("dl-box").hidden = true;
      $("panel").scrollTop = 0;

      $("prog-label").textContent = "กำลังพิมพ์ภาพออกจากเครื่อง...";
      $("prog-pct").textContent = "0%";
      $("prog-fill").style.width = "0%";
      machine.classList.remove("is-done");
      machine.classList.add("is-printing");
      const shineEl = machine.querySelector(".pb-shine");
      if (shineEl) shineEl.style.width = finalCanvas.offsetWidth + "px";

      draw();

      finalCanvas.classList.remove("is-ejecting");
      void finalCanvas.offsetWidth;
      finalCanvas.classList.add("is-ejecting");
      playPrintSound();

      const totalMs = 3100;
      const start = performance.now();
      while (true) {
        if (mySession !== session) return;
        const elapsed = performance.now() - start;
        const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
        $("prog-pct").textContent = pct + "%";
        $("prog-fill").style.width = pct + "%";
        if (pct >= 100) break;
        await sleep(50);
      }
      if (mySession !== session) return;

      machine.classList.remove("is-printing");
      machine.classList.add("is-done");
      $("prog-label").textContent = "พิมพ์เสร็จสมบูรณ์";
      $("dl-box").hidden = false;

      launchConfetti();
    }

    async function runCapture() {
      const my = ++session;
      busy = true;
      photos = [];
      tone = [];
      draw();

      ["main", "flip"].forEach(id => { $(id).disabled = true; });
      $("shotbar").hidden = false;
      const dots = [...$("shotbar").children];
      dots.forEach(d => d.classList.remove("on"));

      const pose = $("pose");
      const used = new Set();

      for (let i = 0; i < 4; i++) {
        let k;
        do { k = Math.floor(Math.random() * POSES.length); } while (used.has(k));
        used.add(k);
        pose.textContent = `ช็อต ${i + 1}/4 - ${POSES[k]}`;
        pose.style.animation = "none";
        void pose.offsetWidth;
        pose.style.animation = "";
        pose.hidden = false;

        $("count").hidden = false;
        for (let n = 3; n >= 1; n--) {
          $("count").textContent = n;
          await sleep(880);
          if (my !== session) return;
        }
        $("count").hidden = true;
        pose.hidden = true;

        $("flash").classList.remove("go");
        void $("flash").offsetWidth;
        $("flash").classList.add("go");
        navigator.vibrate?.(35);

        const p = capture();
        photos.push(p);
        tone.push(applyTone(p));
        dots[i].classList.add("on");
        draw();

        strip.classList.remove("pb-pop");
        void strip.offsetWidth;
        strip.classList.add("pb-pop");

        await sleep(550);
        if (my !== session) return;
      }

      busy = false;
      $("main").disabled = false;
      $("flip").disabled = false;

      await runPrintSequence(my);
    }

    /* ------------------------------------------------------------------------
       BUTTON EVENTS
       ------------------------------------------------------------------------ */
    $("main").onclick = () => {
      if (busy) return;
      getAudio(); // ปลดล็อกระบบเสียงจากการกดของผู้ใช้ เพื่อให้เสียงปริ้นท์เล่นได้
      stream ? runCapture() : openCam();
    };

    $("flip").onclick = () => {
      facing = facing === "user" ? "environment" : "user";
      openCam();
    };

    $("dl").onclick = () => {
      finalCanvas.toBlob(b => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = `sapha-photo-${Date.now()}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2500);
      }, "image/png");
    };

    $("reprint").onclick = () => {
      getAudio();
      const my = ++session;
      runPrintSequence(my);
    };

    /* ปุ่มแชร์ (LINE / IG) — แสดงเฉพาะอุปกรณ์ที่รองรับ */
    try {
      const probe = new File([""], "a.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [probe] })) {
        $("share").hidden = false;
        $("share").onclick = () => finalCanvas.toBlob(blob => {
          const file = new File([blob], "sapha-photo.png", { type: "image/png" });
          navigator.share({
            files: [file],
            title: "สภาโฟโต้",
            text: "ถ่ายจากสภาโฟโต้ โรงเรียนจักรคำคณาทร"
          }).catch(() => {});
        }, "image/png");
      }
    } catch (e) {}

    $("retake").onclick = () => {
      session++;
      busy = false;
      photos = [];
      tone = [];
      stopPrintSound();
      $("machine").classList.remove("is-printing", "is-done");
      $("result").hidden = true;
      $("panel").classList.remove("is-result");
      $("studio").hidden = false;
      $("shotbar").hidden = true;
      $("pose").hidden = true;
      [...$("shotbar").children].forEach(d => d.classList.remove("on"));
      $("main").textContent = stream ? "เริ่มถ่าย 4 ภาพ" : "เปิดกล้อง";
      $("main").disabled = false;
      $("flip").disabled = false;
      $("panel").scrollTop = 0;
      draw();
    };

    /* โหลดฟอนต์แล้ววาดรอบแรก */
    (document.fonts?.load
      ? Promise.all([
          document.fonts.load("800 31px Anuphan"),
          document.fonts.load("500 22px 'IBM Plex Sans Thai'"),
          document.fonts.load("800 92px Manrope")
        ])
      : Promise.resolve()
    ).catch(() => {}).then(draw);
    draw();

    /* ------------------------------------------------------------------------
       MODAL OPEN / CLOSE
       ------------------------------------------------------------------------ */
    const modal = document.getElementById("pbModal");

    function resetBooth() {
      session++;
      busy = false;
      stopPrintSound();
      stream?.getTracks().forEach(t => t.stop());
      stream = null;
      cam.srcObject = null;
      photos = [];
      tone = [];

      $("studio").hidden = false;
      $("result").hidden = true;
      $("panel").classList.remove("is-result");
      $("dl-box").hidden = true;
      $("machine").classList.remove("is-printing", "is-done");
      $("idle").hidden = false;
      $("count").hidden = true;
      $("pose").hidden = true;
      $("shotbar").hidden = true;
      [...$("shotbar").children].forEach(d => d.classList.remove("on"));
      $("main").textContent = "เปิดกล้อง";
      $("main").disabled = false;
      $("flip").hidden = true;
      $("flip").disabled = false;
      $("msg").textContent = "";
      draw();
    }

    /* ม่านขาวเปิดตอนเข้าสภาโฟโต้ (คลิกเพื่อเปิดทันทีได้) */
    const curtain = $("curtain");
    let curtainAuto = null;
    let curtainHide = null;

    function curtainOpen() {
      clearTimeout(curtainAuto);
      if (curtain.classList.contains("is-open")) return;
      curtain.classList.add("is-open");
      clearTimeout(curtainHide);
      curtainHide = setTimeout(() => {
        curtain.hidden = true;
        $("panel").classList.remove("is-curtain");
      }, 1100);
    }

    function playCurtain() {
      clearTimeout(curtainAuto);
      clearTimeout(curtainHide);
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        curtain.hidden = true;
        $("panel").classList.remove("is-curtain");
        return;
      }
      curtain.classList.remove("is-open");
      curtain.hidden = false;
      $("panel").classList.add("is-curtain");
      curtainAuto = setTimeout(curtainOpen, 1700);
    }
    curtain.addEventListener("click", curtainOpen);

    function openModal() {
      document.getElementById("navLinks")?.classList.remove("open");
      document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("panel").scrollTop = 0;
      playCurtain();
      draw();
    }

    function closeModal() {
      clearTimeout(curtainAuto);
      clearTimeout(curtainHide);
      modal.hidden = true;
      document.body.style.overflow = "";
      resetBooth();
    }

    modal.addEventListener("click", e => {
      if (e.target.closest("[data-photo-close]") || e.target === modal) closeModal();
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    return { open: openModal };
  }
})();