(function () {
  const OWNER = 'ext-ishvarikumar-collab';
  const REPO = 'Send-WhatsApp-Post';

  // Dynamic Background Slideshow URLs (Raw GitHub URLs)
  const BG_IMAGES = [
    'https://raw.githubusercontent.com/ext-ishvarikumar-collab/backgound/main/p2.jpg',
    'https://raw.githubusercontent.com/ext-ishvarikumar-collab/backgound/main/p3.jpg',
    'https://raw.githubusercontent.com/ext-ishvarikumar-collab/backgound/main/p4.jpg',
    'https://raw.githubusercontent.com/ext-ishvarikumar-collab/backgound/main/p5.jpg',
    'https://raw.githubusercontent.com/ext-ishvarikumar-collab/backgound/main/p1.jpg',
  ];

  const existing = document.getElementById('gh-wa-cyber');
  if (existing) existing.remove();

  let token = localStorage.getItem('gh_wa_token');
  if (!token) {
    token = prompt('GitHub PAT Token:');
    if (!token) return;
    token = token.trim();
    localStorage.setItem('gh_wa_token', token);
  }

  const getPinned = () => JSON.parse(localStorage.getItem('gh_wa_pinned') || '[]');
  const setPinned = (list) => localStorage.setItem('gh_wa_pinned', JSON.stringify(list));

  const host = document.createElement('div');
  host.id = 'gh-wa-cyber';
  Object.assign(host.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '2147483647',
  });
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&family=Rajdhani:wght@500;600;700&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .app {
        display: flex; flex-direction: column; width: 100vw; height: 100vh;
        background:
          radial-gradient(circle at 15% 20%, rgba(0, 240, 255, 0.09), transparent 40%),
          radial-gradient(circle at 85% 75%, rgba(139, 92, 246, 0.16), transparent 45%),
          linear-gradient(135deg, #070b14 0%, #0d1321 55%, #060911 100%);
        color: #e2f1ff;
        font-family: 'Rajdhani', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        overflow: hidden; position: relative;
      }

      .app::before {
        content: ''; position: absolute; inset: 0; pointer-events: none;
        background-image:
          linear-gradient(rgba(0, 240, 255, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 240, 255, 0.04) 1px, transparent 1px);
        background-size: 40px 40px;
      }

      @keyframes wave { 0%, 100% { height: 4px; } 50% { height: 14px; } }
      @keyframes pulse { 0%, 100% { opacity: 1; box-shadow: 0 0 8px #10b981; } 50% { opacity: 0.45; } }
      @keyframes scan { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      @keyframes sparkDash { to { stroke-dashoffset: -48; } }
      @keyframes neuronDash { to { stroke-dashoffset: -120; } }
      @keyframes holoFloat {
        0%, 100% { transform: translate(-50%, 0px); }
        50% { transform: translate(-50%, -5px); }
      }
      @keyframes brainPulse {
        0%, 100% { filter: drop-shadow(0 0 14px rgba(0,240,255,0.45)); transform: translate(-50%, -50%) scale(1); }
        50% { filter: drop-shadow(0 0 28px rgba(217,70,239,0.65)); transform: translate(-50%, -50%) scale(1.025); }
      }
      @keyframes electronMoveX {
        0% { left: -6px; opacity: 0; }
        15% { opacity: 1; }
        85% { opacity: 1; }
        100% { left: 100%; opacity: 0; }
      }
      @keyframes borderGlow {
        0%, 100% { filter: drop-shadow(0 0 10px rgba(0,240,255,0.45)); }
        50% { filter: drop-shadow(0 0 22px rgba(217,70,239,0.55)); }
      }

      /* TOP BAR */
      .topbar {
        height: 52px; padding: 0 18px; z-index: 10;
        background: rgba(11, 17, 30, 0.82); backdrop-filter: blur(18px);
        border-bottom: 1px solid rgba(0, 240, 255, 0.32);
        display: flex; align-items: center; justify-content: space-between;
      }
      .tb-left, .tb-center, .tb-right { display: flex; align-items: center; gap: 12px; }
      .brand {
        display: flex; align-items: center; gap: 8px;
        font-family: 'Orbitron', sans-serif; font-weight: 700; font-size: 15px;
        color: #00f0ff; text-shadow: 0 0 12px rgba(0, 240, 255, 0.7);
      }
      .tb-icon {
        background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.28);
        color: #00f0ff; width: 28px; height: 28px; border-radius: 6px;
        display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 13px;
      }
      .tb-icon.gold { color: #fbbf24; border-color: rgba(251, 191, 36, 0.35); background: rgba(251, 191, 36, 0.08); }
      .dot-online { width: 8px; height: 8px; border-radius: 50%; background: #10b981; animation: pulse 2s infinite; }

      .tb-center {
        background: rgba(0, 240, 255, 0.05); border: 1px solid rgba(0, 240, 255, 0.22);
        padding: 4px 16px; clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
      }
      .active-title { font-family: 'Orbitron', sans-serif; font-size: 12px; color: #fff; }
      .badge-active { font-size: 11px; color: #10b981; font-weight: 700; }

      .waveform { display: flex; align-items: center; gap: 2px; height: 14px; }
      .waveform span { width: 2px; height: 6px; background: linear-gradient(to top, #00f0ff, #d946ef); animation: wave 1.1s ease-in-out infinite; }
      .waveform span:nth-child(2) { animation-delay: 0.15s; }
      .waveform span:nth-child(3) { animation-delay: 0.3s; }
      .waveform span:nth-child(4) { animation-delay: 0.45s; }

      .enc-pill {
        font-size: 11px; font-weight: 700; color: #10b981;
        background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.5);
        padding: 3px 10px; border-radius: 99px;
      }
      .win-btn {
        background: transparent; border: 1px solid rgba(255,255,255,0.14); color: #94a3b8;
        width: 24px; height: 24px; border-radius: 4px; cursor: pointer; font-size: 11px;
      }
      .win-btn.close:hover { color: #fb7185; border-color: #fb7185; }

      /* WORKSPACE */
      .workspace {
        flex: 1; display: flex; gap: 0; padding: 14px 18px;
        position: relative; z-index: 5; overflow: hidden;
      }

      /* LEFT SIDEBAR */
      .sidebar {
        width: 280px; flex-shrink: 0; display: flex; flex-direction: column;
        background: rgba(12, 18, 32, 0.76); backdrop-filter: blur(18px);
        border: 1px solid rgba(0, 240, 255, 0.35); border-radius: 12px;
        box-shadow: 0 0 22px rgba(0, 240, 255, 0.1);
        overflow: hidden; z-index: 6;
      }
      .search-wrap { padding: 12px; border-bottom: 1px solid rgba(0, 240, 255, 0.15); }
      .search-box {
        display: flex; align-items: center; gap: 8px;
        background: rgba(8, 12, 22, 0.85); border: 1px solid rgba(0, 240, 255, 0.45);
        padding: 7px 12px; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
      }
      .search-box input {
        flex: 1; background: transparent; border: none; outline: none;
        color: #e2f1ff; font-family: 'Rajdhani', sans-serif; font-size: 14px;
      }
      .list { flex: 1; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 7px; }
      .list::-webkit-scrollbar { width: 4px; }
      .list::-webkit-scrollbar-thumb { background: linear-gradient(#00f0ff, #8b5cf6); border-radius: 4px; }

      .card {
        padding: 10px 12px; cursor: pointer; display: flex; align-items: center; justify-content: space-between;
        background: rgba(20, 29, 47, 0.55); border: 1px solid rgba(0, 240, 255, 0.18);
        border-radius: 7px; transition: 0.18s;
      }
      .card:hover { background: rgba(0, 240, 255, 0.1); border-color: rgba(0, 240, 255, 0.5); }
      .card.active {
        background: linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(139, 92, 246, 0.28), rgba(217, 70, 239, 0.18));
        border: 1px solid #00f0ff;
        box-shadow: 0 0 16px rgba(0, 240, 255, 0.35), inset 0 0 12px rgba(217, 70, 239, 0.2);
      }
      .card-left { display: flex; align-items: center; gap: 9px; overflow: hidden; flex: 1; }
      .s-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
      .c-name { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pin-btn { background: transparent; border: none; cursor: pointer; font-size: 13px; opacity: 0.28; filter: grayscale(1); }
      .pin-btn.pinned { opacity: 1; filter: none; text-shadow: 0 0 8px #00f0ff; }

      /* SPARK CONDUIT */
      .spark-bridge {
        width: 38px; flex-shrink: 0; position: relative;
        display: flex; flex-direction: column; justify-content: space-around; padding: 60px 0;
        pointer-events: none; z-index: 4;
      }
      .spark-line {
        position: relative; height: 2px; width: 100%;
        background: linear-gradient(90deg, rgba(0,240,255,0.25), rgba(0,240,255,0.9), rgba(217,70,239,0.8));
        box-shadow: 0 0 8px rgba(0,240,255,0.6); overflow: hidden;
      }
      .electron-dot {
        position: absolute; top: -2px; width: 6px; height: 6px; border-radius: 50%;
        background: #fff; box-shadow: 0 0 8px #00f0ff, 0 0 14px #00ffcc;
        animation: electronMoveX 1.6s linear infinite;
      }
      .spark-line:nth-child(2) .electron-dot { animation-delay: 0.55s; background: #f0abfc; box-shadow: 0 0 8px #d946ef; }
      .spark-line:nth-child(3) .electron-dot { animation-delay: 1.1s; background: #6ee7b7; box-shadow: 0 0 8px #10b981; }

      /* MAIN AREA */
      .main-area {
        flex: 1; display: flex; align-items: center; justify-content: center;
        position: relative; gap: 0; overflow: hidden;
      }

      .holo-wrap {
        flex: 1; height: 100%; position: relative;
        animation: borderGlow 4s ease-in-out infinite;
      }

      .spark-svg {
        position: absolute; inset: -4px; width: calc(100% + 8px); height: calc(100% + 8px);
        pointer-events: none; z-index: 15; overflow: visible;
      }
      .spark-path {
        fill: none; stroke: #00f0ff; stroke-width: 1.5;
        stroke-dasharray: 12 36; stroke-linecap: round;
        animation: sparkDash 2.2s linear infinite;
        filter: drop-shadow(0 0 6px #00f0ff);
      }
      .spark-path.magenta {
        stroke: #d946ef; animation-duration: 3s; animation-direction: reverse;
        filter: drop-shadow(0 0 6px #d946ef);
      }

      .holo-shell {
        width: 100%; height: 100%; padding: 2px;
        background: linear-gradient(135deg, #00f0ff 0%, #38bdf8 30%, #8b5cf6 70%, #d946ef 100%);
        clip-path: polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px);
      }

      /* Central Box with Dynamic Background Slideshow (Fit to Container) */
      .holo-inner {
        width: 100%; height: 100%; display: flex; flex-direction: column;
        background-color: #070b16;
        background-image:
          linear-gradient(180deg, rgba(7, 11, 22, 0.45), rgba(7, 11, 22, 0.65)),
          url('${BG_IMAGES[0]}');
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        transition: background-image 1.2s ease-in-out;
        clip-path: polygon(15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px), 0 15px);
        position: relative; overflow: hidden;
      }

      .chat-header {
        padding: 12px 22px; z-index: 6;
        background: linear-gradient(90deg, rgba(0, 240, 255, 0.14), rgba(139, 92, 246, 0.16));
        backdrop-filter: blur(8px);
        border-bottom: 1px solid rgba(0, 240, 255, 0.28);
        display: flex; align-items: center; justify-content: space-between;
      }
      .ch-title { font-family: 'Orbitron', sans-serif; font-size: 14px; font-weight: 700; color: #fff; text-shadow: 0 0 8px rgba(0,0,0,0.8); }
      .ch-chips { display: flex; gap: 8px; }
      .chip {
        font-size: 10px; font-weight: 700; padding: 3px 10px; border-radius: 99px;
        border: 1px solid rgba(0, 240, 255, 0.45); background: rgba(7, 11, 22, 0.55); color: #7dd3fc;
      }
      .chip.cyber { border-color: rgba(16, 185, 129, 0.55); background: rgba(16, 185, 129, 0.2); color: #34d399; }

      /* BRAIN + HOLOGRAM STAGE */
      .brain-stage {
        flex: 1; position: relative; overflow: hidden;
      }

      .holo-current {
        position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
        z-index: 10; min-width: 240px; max-width: 68%;
        background: rgba(6, 18, 36, 0.58); backdrop-filter: blur(14px);
        border: 1px solid rgba(0, 240, 255, 0.72);
        box-shadow: 0 0 24px rgba(0, 240, 255, 0.28), inset 0 0 18px rgba(0, 240, 255, 0.1);
        border-radius: 10px; padding: 10px 16px; text-align: center;
        animation: holoFloat 3.6s ease-in-out infinite;
      }
      .holo-current::after {
        content: ''; position: absolute; left: 50%; bottom: -26px; width: 1.5px; height: 26px;
        background: linear-gradient(to bottom, #00f0ff, transparent);
        box-shadow: 0 0 8px #00f0ff;
      }
      .holo-label {
        font-family: 'Orbitron', sans-serif; font-size: 9px; letter-spacing: 1.5px;
        color: #00ffcc; margin-bottom: 4px;
      }
      .holo-text { font-size: 15px; color: #ffffff; font-weight: 600; white-space: pre-wrap; }
      .holo-current img { max-height: 95px; max-width: 100%; border-radius: 6px; margin: 4px auto; display: block; border: 1px solid rgba(0,240,255,0.45); }
      .holo-time { font-size: 10px; color: #7dd3fc; font-family: 'Orbitron', sans-serif; margin-top: 3px; opacity: 0.85; }

      .orbit-lines {
        position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2;
      }
      .orbit-line {
        fill: none; stroke: rgba(0, 240, 255, 0.65); stroke-width: 1.2;
        stroke-dasharray: 6 10; animation: sparkDash 2.6s linear infinite;
      }

      .brain-core {
        position: absolute; top: 58%; left: 50%; transform: translate(-50%, -50%);
        width: 270px; height: 230px; pointer-events: none; z-index: 3; opacity: 0.85;
        animation: brainPulse 5s ease-in-out infinite;
      }
      .b-outline { fill: rgba(0, 240, 255, 0.04); stroke: #00f0ff; stroke-width: 2; }
      .b-fold {
        fill: none; stroke: #d946ef; stroke-width: 1.4; stroke-linecap: round;
        stroke-dasharray: 16 24; animation: neuronDash 3.2s linear infinite;
      }
      .b-fold.c2 { stroke: #00ffcc; animation-duration: 2.4s; animation-direction: reverse; }
      .b-fold.c3 { stroke: #38bdf8; animation-duration: 4s; }

      .orbit-nodes { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
      .node-pill {
        position: absolute; pointer-events: auto; cursor: pointer;
        max-width: 150px; padding: 5px 10px;
        background: rgba(10, 20, 38, 0.65); backdrop-filter: blur(8px);
        border: 1px solid rgba(0, 240, 255, 0.55);
        border-radius: 7px; font-size: 12px; color: #e2f1ff;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        box-shadow: 0 0 12px rgba(0, 240, 255, 0.16);
        transform: translate(-50%, -50%);
        transition: 0.2s;
      }
      .node-pill:hover {
        background: rgba(0, 240, 255, 0.28); border-color: #00ffcc;
        box-shadow: 0 0 18px rgba(0, 255, 204, 0.55);
        transform: translate(-50%, -50%) scale(1.08);
        z-index: 12;
      }
      .node-pill span { font-size: 9px; color: #00f0ff; margin-left: 5px; font-family: 'Orbitron', sans-serif; }

      .chat-telemetry {
        display: flex; justify-content: space-between; align-items: center; z-index: 6;
        padding: 6px 20px; font-size: 11px; color: #7dd3fc;
        background: rgba(7, 11, 22, 0.45);
      }
      .time-badge {
        background: rgba(0, 240, 255, 0.12); border: 1px solid rgba(0, 240, 255, 0.45);
        padding: 2px 9px; border-radius: 4px; font-family: 'Orbitron', sans-serif; font-size: 10px; color: #00f0ff;
      }

      .preview {
        display: none; padding: 8px 20px; align-items: center; gap: 12px; z-index: 6;
        background: rgba(8, 12, 22, 0.88); border-top: 1px solid rgba(0, 240, 255, 0.3);
      }
      .preview img { height: 60px; border-radius: 6px; border: 1px solid #00f0ff; }
      .hd-tag {
        font-size: 10px; font-family: 'Orbitron', sans-serif; font-weight: 700;
        color: #061018; background: linear-gradient(90deg, #10b981, #00f0ff);
        padding: 3px 8px; border-radius: 4px;
      }
      .rm-img { margin-left: auto; background: rgba(251,113,133,0.18); border: 1px solid #fb7185; color: #fb7185; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; }

      .composer {
        margin: 0 16px 14px; padding: 7px 12px; z-index: 6;
        background: rgba(8, 12, 22, 0.82); backdrop-filter: blur(12px);
        border: 1px solid rgba(0, 240, 255, 0.45);
        border-radius: 10px; display: flex; align-items: center; gap: 10px;
      }
      .composer textarea {
        flex: 1; height: 38px; max-height: 110px; padding: 8px 10px;
        background: transparent; border: none; outline: none; resize: none;
        color: #e2f1ff; font-family: 'Rajdhani', sans-serif; font-size: 15px;
      }
      .util-btn {
        background: transparent; border: 1px solid rgba(0, 240, 255, 0.25);
        color: #7dd3fc; width: 32px; height: 32px; border-radius: 7px; cursor: pointer; font-size: 14px;
      }
      .send-btn {
        height: 38px; padding: 0 22px; border: none; cursor: pointer;
        font-family: 'Orbitron', sans-serif; font-weight: 700; font-size: 12px; color: #061018;
        background: linear-gradient(90deg, #10b981, #00ffcc, #00f0ff);
        box-shadow: 0 0 18px rgba(0, 255, 204, 0.45);
        clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
      }
      .send-btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }

      .hud-rail { width: 52px; display: flex; flex-direction: column; gap: 14px; align-items: center; }
      .hw {
        width: 48px; height: 48px;
        background: rgba(13, 22, 38, 0.85); border: 1px solid rgba(0, 240, 255, 0.42);
        border-radius: 10px; display: flex; align-items: center; justify-content: center;
      }
      .reticle {
        width: 24px; height: 24px; border-radius: 50%; border: 1.5px dashed #00f0ff;
        display: flex; align-items: center; justify-content: center; animation: scan 6s linear infinite;
      }
      .reticle::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #00f0ff; box-shadow: 0 0 10px #00f0ff; }
    </style>

    <div class="app">
      <!-- TOP BAR -->
      <div class="topbar">
        <div class="tb-left">
          <div class="brand">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 3L4 14H12V3Z" fill="#00F0FF"/>
              <path d="M12 6L19 14H12V6Z" fill="#8B5CF6"/>
              <path d="M3 16C6 18 10 18 12 16C14 18 18 18 21 16L19 19H5L3 16Z" fill="#00FFCC"/>
            </svg>
            BoAt WA
          </div>
          <button class="tb-icon" id="refresh" title="Refresh">↻</button>
          <button class="tb-icon gold" id="token-btn" title="Token">🔑</button>
          <span class="dot-online"></span>
        </div>

        <div class="tb-center">
          <span class="active-title" id="top-active-name">Internal save7</span>
          <span class="badge-active">● Active</span>
          <div class="waveform"><span></span><span></span><span></span><span></span></div>
        </div>

        <div class="tb-right">
          <span class="enc-pill">🔒 Mini Encryption</span>
          <button class="win-btn close" id="close">✕</button>
        </div>
      </div>

      <!-- WORKSPACE -->
      <div class="workspace">
        <div class="sidebar">
          <div class="search-wrap">
            <div class="search-box">
              <span style="color:#00f0ff;">⌕</span>
              <input id="search" type="text" placeholder="Search communications..." />
            </div>
          </div>
          <div class="list" id="list"></div>
        </div>

        <div class="spark-bridge">
          <div class="spark-line"><span class="electron-dot"></span></div>
          <div class="spark-line"><span class="electron-dot"></span></div>
          <div class="spark-line"><span class="electron-dot"></span></div>
        </div>

        <div class="main-area">
          <div class="holo-wrap">
            <svg class="spark-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <rect class="spark-path" x="0.5" y="0.5" width="99" height="99" rx="3" />
              <rect class="spark-path magenta" x="0.5" y="0.5" width="99" height="99" rx="3" />
            </svg>

            <div class="holo-shell">
              <div class="holo-inner" id="holo-bg">
                <div class="chat-header">
                  <span class="ch-title" id="active-name">Select group</span>
                  <div class="ch-chips">
                    <span class="chip">● Neural Link</span>
                    <span class="chip cyber" id="bg-indicator">● BG p2</span>
                  </div>
                </div>

                <div class="brain-stage" id="brain-stage">
                  <div class="holo-current" id="holo-current">
                    <div class="holo-label">● CURRENT HOLOGRAM</div>
                    <div class="holo-text">Select a channel to sync brain...</div>
                  </div>

                  <svg class="orbit-lines" id="orbit-lines" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>

                  <svg class="brain-core" viewBox="0 0 260 220">
                    <path class="b-outline" d="M126,35 C95,20 55,35 42,68 C22,78 18,112 32,135 C28,162 52,185 84,182 C98,195 118,192 126,178 Z" />
                    <path class="b-outline" d="M134,35 C165,20 205,35 218,68 C238,78 242,112 228,135 C232,162 208,185 176,182 C162,195 142,192 134,178 Z" />
                    <path class="b-outline" d="M122,182 L120,212 M138,182 L140,212" />
                    <path class="b-fold" d="M55,75 C80,60 95,95 122,85" />
                    <path class="b-fold c2" d="M40,115 C75,105 90,140 122,130" />
                    <path class="b-fold c3" d="M58,158 C82,145 102,165 122,155" />
                    <path class="b-fold" d="M88,48 C78,88 100,120 75,172" />
                    <path class="b-fold c2" d="M205,75 C180,60 165,95 138,85" />
                    <path class="b-fold" d="M220,115 C185,105 170,140 138,130" />
                    <path class="b-fold c3" d="M202,158 C178,145 158,165 138,155" />
                    <path class="b-fold c2" d="M172,48 C182,88 160,120 185,172" />
                    <circle cx="130" cy="108" r="5" fill="#00f0ff" />
                    <circle cx="78" cy="82" r="3" fill="#00ffcc" />
                    <circle cx="182" cy="82" r="3" fill="#d946ef" />
                    <circle cx="68" cy="138" r="3" fill="#d946ef" />
                    <circle cx="192" cy="138" r="3" fill="#00ffcc" />
                  </svg>

                  <div class="orbit-nodes" id="orbit-nodes"></div>
                </div>

                <div class="chat-telemetry">
                  <span class="time-badge" id="clock">00:00</span>
                  <span id="status">Neural Brain Ready • Secure Channel Connected</span>
                </div>

                <div class="preview" id="preview">
                  <img id="prev-img" />
                  <span class="hd-tag">IMAGE READY</span>
                  <button class="rm-img" id="rm-img">✕</button>
                </div>

                <div class="composer">
                  <textarea id="msg" placeholder="Message or Ctrl+V image..."></textarea>
                  <button class="util-btn" id="pick-img" title="Upload Image">📎</button>
                  <input type="file" id="file-input" accept="image/*" style="display:none;" />
                  <button class="util-btn" title="AI" style="color:#d946ef;">AI</button>
                  <button class="send-btn" id="send" disabled>➤ SEND</button>
                </div>
              </div>
            </div>
          </div>

          <div class="spark-bridge" style="width: 24px; padding: 80px 0;">
            <div class="spark-line"><span class="electron-dot"></span></div>
            <div class="spark-line"><span class="electron-dot"></span></div>
          </div>

          <div class="hud-rail">
            <div class="hw">
              <svg width="24" height="18" viewBox="0 0 26 20" fill="none">
                <path d="M1 10H6L9 3L13 17L17 6L20 10H25" stroke="#00F0FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="hw">
              <div style="display:flex; align-items:flex-end; gap:3px; height:16px;">
                <i style="width:3px;height:5px;background:#10b981;"></i>
                <i style="width:3px;height:9px;background:#00ffcc;"></i>
                <i style="width:3px;height:13px;background:#00f0ff;"></i>
                <i style="width:3px;height:16px;background:#8b5cf6;"></i>
              </div>
            </div>
            <div class="hw"><div class="reticle"></div></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const listEl = shadow.getElementById('list');
  const searchEl = shadow.getElementById('search');
  const activeNameEl = shadow.getElementById('active-name');
  const topActiveNameEl = shadow.getElementById('top-active-name');
  const statusEl = shadow.getElementById('status');
  const clockEl = shadow.getElementById('clock');
  const holoCurrent = shadow.getElementById('holo-current');
  const holoBg = shadow.getElementById('holo-bg');
  const bgIndicator = shadow.getElementById('bg-indicator');
  const orbitNodes = shadow.getElementById('orbit-nodes');
  const orbitLines = shadow.getElementById('orbit-lines');
  const previewEl = shadow.getElementById('preview');
  const prevImg = shadow.getElementById('prev-img');
  const msgEl = shadow.getElementById('msg');
  const sendBtn = shadow.getElementById('send');
  const fileInput = shadow.getElementById('file-input');

  // Preload all 5 background images for smooth transitions
  BG_IMAGES.forEach((url) => { const im = new Image(); im.src = url; });

  // Dynamic 30-second Background Slideshow
  let bgIndex = 0;
  const bgTimer = setInterval(() => {
    bgIndex = (bgIndex + 1) % BG_IMAGES.length;
    const nextUrl = BG_IMAGES[bgIndex];
    holoBg.style.backgroundImage = `linear-gradient(180deg, rgba(7, 11, 22, 0.45), rgba(7, 11, 22, 0.65)), url('${nextUrl}')`;
    const fileName = nextUrl.split('/').pop().replace('.jpg', '');
    bgIndicator.textContent = `● BG ${fileName}`;
  }, 30000);

  const dotColors = ['#00f0ff', '#8b5cf6', '#10b981', '#d946ef', '#38bdf8', '#fb7185'];
  const slotCoords = [
    [16, 42], [84, 42], [14, 62], [86, 62],
    [19, 81], [81, 81], [34, 88], [66, 88],
  ];

  let allGroups = [];
  let history = [];
  let selectedGroup = null;
  let imageBase64 = null;
  let imageDataUrl = null;
  let imageExt = 'png';

  const updateClock = () => {
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  updateClock();
  const clockTimer = setInterval(updateClock, 15000);

  const setStatus = (txt, color = '#7dd3fc') => {
    statusEl.style.color = color;
    statusEl.textContent = txt;
  };

  const closeApp = () => {
    clearInterval(clockTimer);
    clearInterval(bgTimer);
    host.remove();
  };
  shadow.getElementById('close').onclick = closeApp;
  shadow.getElementById('token-btn').onclick = () => { localStorage.removeItem('gh_wa_token'); closeApp(); };

  async function gh(path, method = 'GET', body = null) {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}?t=${Date.now()}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || res.status);
    return res.json();
  }

  function handleImageFile(file) {
    if (!file) return;
    imageExt = (file.type && file.type.split('/')[1]) || 'png';
    if (imageExt === 'jpeg') imageExt = 'jpg';
    const reader = new FileReader();
    reader.onload = (ev) => {
      imageDataUrl = ev.target.result;
      imageBase64 = imageDataUrl.split(',')[1];
      prevImg.src = imageDataUrl;
      previewEl.style.display = 'flex';
      setStatus('Image Ready • Secure Channel Connected', '#10b981');
    };
    reader.readAsDataURL(file);
  }

  shadow.getElementById('pick-img').onclick = () => fileInput.click();
  fileInput.onchange = (e) => handleImageFile(e.target.files[0]);

  msgEl.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        handleImageFile(item.getAsFile());
        break;
      }
    }
  });

  shadow.getElementById('rm-img').onclick = () => {
    imageBase64 = null;
    imageDataUrl = null;
    prevImg.src = '';
    fileInput.value = '';
    previewEl.style.display = 'none';
    setStatus('Secure Channel Connected');
  };

  function showHolo(m, label = '● CURRENT HOLOGRAM') {
    const src = m.localPreview || m.imageUrl;
    holoCurrent.innerHTML = `<div class="holo-label">${label}</div>`;
    if (src) {
      const im = document.createElement('img');
      im.src = src;
      im.onerror = () => { im.style.display = 'none'; };
      holoCurrent.appendChild(im);
    }
    if (m.text) {
      const t = document.createElement('div');
      t.className = 'holo-text';
      t.textContent = m.text;
      holoCurrent.appendChild(t);
    }
    const tm = document.createElement('div');
    tm.className = 'holo-time';
    tm.textContent = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    holoCurrent.appendChild(tm);
  }

  function renderChat() {
    orbitNodes.innerHTML = '';
    orbitLines.innerHTML = '';
    if (!selectedGroup) {
      holoCurrent.innerHTML = `<div class="holo-label">● CURRENT HOLOGRAM</div><div class="holo-text">Select a channel to sync brain...</div>`;
      return;
    }
    const msgs = history.filter((m) => m.groupId === selectedGroup.id).slice().reverse();
    if (!msgs.length) {
      holoCurrent.innerHTML = `<div class="holo-label">● CURRENT HOLOGRAM</div><div class="holo-text">No messages yet • Neural Core Idle</div>`;
      return;
    }

    showHolo(msgs[0], '● CURRENT HOLOGRAM');

    const rest = msgs.slice(1, 9);
    rest.forEach((m, i) => {
      const [x, y] = slotCoords[i];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'orbit-line');
      line.setAttribute('x1', '50');
      line.setAttribute('y1', '58');
      line.setAttribute('x2', String(x));
      line.setAttribute('y2', String(y));
      orbitLines.appendChild(line);

      const pill = document.createElement('div');
      pill.className = 'node-pill';
      pill.style.left = `${x}%`;
      pill.style.top = `${y}%`;
      const tm = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const labelTxt = m.text ? m.text.slice(0, 14) : '📷 Image';
      pill.innerHTML = `${labelTxt}<span>${tm}</span>`;
      pill.onclick = () => showHolo(m, '● MEMORY NODE');
      orbitNodes.appendChild(pill);
    });
  }

  function renderGroups(filter = '') {
    const pinned = getPinned();
    const q = filter.toLowerCase();
    const filtered = allGroups
      .filter((g) => (g.name || '').toLowerCase().includes(q))
      .sort((a, b) => (pinned.includes(b.id) ? 1 : 0) - (pinned.includes(a.id) ? 1 : 0));

    listEl.innerHTML = '';
    filtered.forEach((g, idx) => {
      const isPinned = pinned.includes(g.id);
      const dot = dotColors[idx % dotColors.length];
      const card = document.createElement('div');
      card.className = 'card' + (selectedGroup?.id === g.id ? ' active' : '');
      card.innerHTML = `
        <div class="card-left">
          <span class="s-dot" style="background:${dot}; box-shadow:0 0 8px ${dot};"></span>
          <span class="c-name">${g.name}</span>
        </div>
        <button class="pin-btn ${isPinned ? 'pinned' : ''}">📌</button>
      `;
      card.querySelector('.pin-btn').onclick = (e) => {
        e.stopPropagation();
        const curr = getPinned();
        setPinned(curr.includes(g.id) ? curr.filter((x) => x !== g.id) : [g.id, ...curr]);
        renderGroups(searchEl.value);
      };
      card.onclick = () => {
        selectedGroup = g;
        activeNameEl.textContent = g.name;
        topActiveNameEl.textContent = g.name;
        sendBtn.disabled = false;
        renderGroups(searchEl.value);
        renderChat();
        setStatus(`${g.name} • Neural Brain Synced`, '#00f0ff');
      };
      listEl.appendChild(card);
    });
  }

  async function loadData() {
    setStatus('Syncing neural channels...', '#00f0ff');
    try {
      const gFile = await gh('groups.json');
      allGroups = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(gFile.content.replace(/\n/g, '')), (c) => c.charCodeAt(0))));
      try {
        const hFile = await gh('history.json');
        history = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(hFile.content.replace(/\n/g, '')), (c) => c.charCodeAt(0))));
      } catch { history = []; }
      renderGroups(searchEl.value);
      renderChat();
      setStatus('Neural Brain Ready • Secure Channel Connected', '#7dd3fc');
    } catch (err) {
      setStatus(`Error: ${err.message}`, '#fb7185');
    }
  }

  searchEl.oninput = (e) => renderGroups(e.target.value);
  shadow.getElementById('refresh').onclick = loadData;

  msgEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sendBtn.disabled) sendBtn.click();
    }
  });

  sendBtn.onclick = async () => {
    if (!selectedGroup) return;
    const text = msgEl.value.trim();
    if (!text && !imageBase64) return;

    sendBtn.disabled = true;
    setStatus(`Transmitting to ${selectedGroup.name}...`, '#00f0ff');
    try {
      const ts = Date.now();
      let imageUrl = null;
      if (imageBase64) {
        const up = await gh(`images/post-${ts}.${imageExt}`, 'PUT', {
          message: `img ${ts}`,
          content: imageBase64,
        });
        imageUrl = up.content.download_url;
      }

      const payload = {
        groupId: selectedGroup.id,
        groupName: selectedGroup.name,
        text,
        imageUrl,
        sourceUrl: 'BoAt',
        timestamp: new Date().toISOString(),
      };

      const encode = (obj) =>
        btoa(Array.from(new TextEncoder().encode(JSON.stringify(obj, null, 2)), (b) => String.fromCharCode(b)).join(''));

      let postSha = null;
      try { postSha = (await gh('latest_post.json')).sha; } catch {}
      await gh('latest_post.json', 'PUT', {
        message: `Send ${selectedGroup.name} (${ts})`,
        content: encode(payload),
        ...(postSha ? { sha: postSha } : {}),
      });

      history.push({ ...payload, localPreview: imageDataUrl });
      if (history.length > 100) history = history.slice(-100);

      let histSha = null;
      try { histSha = (await gh('history.json')).sha; } catch {}
      await gh('history.json', 'PUT', {
        message: `history ${ts}`,
        content: encode(history.map(({ localPreview, ...rest }) => rest)),
        ...(histSha ? { sha: histSha } : {}),
      });

      msgEl.value = '';
      shadow.getElementById('rm-img').click();
      renderChat();
      setStatus('Transmitted • Hologram Synced', '#10b981');
    } catch (err) {
      setStatus(`Error: ${err.message}`, '#fb7185');
    } finally {
      sendBtn.disabled = false;
    }
  };

  loadData();
})();
