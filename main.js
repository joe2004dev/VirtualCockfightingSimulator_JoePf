/* ═══════════════════════════════════════════════════════════════
   E-SABONG ARENA  ·  main.js
   PF302 – Event Driven Programming
   Student: [YOUR NAME]
   Instructor: Mr. Jhon Lyod M. Catalan
   Presentation: April 13, 2026

   ┌─────────────────────────────────────────────────────────┐
   │  EVENTS IMPLEMENTED                                      │
   │  1.  Button Click Event        ✓  (fight, menu, bets)   │
   │  2.  Keyboard Event            ✓  (ESC, Space, R, M, B) │
   │  3.  Form Submission Event     ✓  (bet form + validate)  │
   │  4.  Scroll Event              ✓  (parallax, header)     │
   │  5.  Window Resize Event       ✓  (canvas, layout)       │
   │  6.  Page Load Event           ✓  (loader, init)         │
   │  7.  Hover Event               ✓  (cards, CTA, buttons)  │
   │  8.  Video Events              ✓  (play, pause, ended)   │
   │  9.  Image Parallax Effect     ✓  (multi-layer scroll)   │
   │  10. Dynamic Sidebar Nav       ✓  (open/close/overlay)   │
   └─────────────────────────────────────────────────────────┘
═══════════════════════════════════════════════════════════════ */

"use strict";

// ─────────────────────────────────────────────
//  APPLICATION STATE
// ─────────────────────────────────────────────
const AppState = {
  // Fight engine state
  fight: {
    running:   false,
    paused:    false,
    winner:    null,
    animFrame: null,
    lastTs:    0,
    tick:      0,        // overall frame counter
    attackAt:  0,        // next scheduled attack tick
    particles: [],
    meron: { hp: 100, maxHp: 100, atk: 0, spd: 0, x: 0, y: 0, jump: 0 },
    wala:  { hp: 100, maxHp: 100, atk: 0, spd: 0, x: 0, y: 0, jump: 0 },
  },
  // Betting state
  bets:  [],
  stats: { fights: 0, meronWins: 0, walaWins: 0, totalBet: 0 },
  // UI state
  sidebar: false,
};

// ─────────────────────────────────────────────
//  DOM SHORTHAND HELPERS
// ─────────────────────────────────────────────
const q  = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);
const qa = sel => [...document.querySelectorAll(sel)];

// Cache frequently accessed DOM elements
const EL = {
  loader:     q('loader'),
  loaderBar:  q('loaderBar'),
  loaderLbl:  q('loaderLabel'),
  toast:      q('toast'),
  winBadge:   q('windowBadge'),
  overlay:    q('overlay'),
  sidebar:    q('sidebar'),
  closeSb:    q('closeSbBtn'),
  menuBtn:    q('menuBtn'),
  header:     q('mainHeader'),
  hdrStatus:  q('hdrStatus'),
  pxBack:     q('pxLayer1'),
  pxMid:      q('pxLayer2'),
  pxFront:    q('pxLayer3'),
  heroCta:    q('heroCta'),
  canvas:     q('fightCanvas'),
  fightOvl:   q('fightOverlay'),
  startBtn:   q('startBtn'),
  pauseBtn:   q('pauseBtn'),
  resetBtn:   q('resetBtn'),
  commText:   q('commText'),
  meronHpBar: q('meronHpBar'),
  walaHpBar:  q('walaHpBar'),
  meronHpVal: q('meronHpVal'),
  walaHpVal:  q('walaHpVal'),
  meronAtk:   q('meronAtk'),
  meronSpd:   q('meronSpd'),
  walaAtk:    q('walaAtk'),
  walaSpd:    q('walaSpd'),
  betForm:    q('betForm'),
  betName:    q('betName'),
  betAmount:  q('betAmount'),
  betSide:    q('betSide'),
  betsList:   q('betsList'),
  poolMeron:  q('poolMeron'),
  poolWala:   q('poolWala'),
  errName:    q('errName'),
  errAmount:  q('errAmount'),
  errSide:    q('errSide'),
  histList:   q('historyList'),
  video:      q('fightVideo'),
  vidPlay:    q('vidPlay'),
  vidPause:   q('vidPause'),
  vidStop:    q('vidStop'),
  vidFill:    q('vidProgFill'),
  vidTime:    q('vidTimeTxt'),
  vidState:   q('vidStateLbl'),
  vidLog:     q('vidEventLog'),
  stFights:   q('stTotalFights'),
  stMeron:    q('stMeronWins'),
  stWala:     q('stWalaWins'),
  stBets:     q('stTotalBets'),
};

const CTX = EL.canvas.getContext('2d');

// ══════════════════════════════════════════════════════════════
//  EVENT #6 — PAGE LOAD EVENT
//  Fires when the page and all its resources have fully loaded.
//  Used to run the loading animation and initialize the app.
// ══════════════════════════════════════════════════════════════
window.addEventListener('load', () => {
  const steps = [
    'Initializing arena…',
    'Loading fighters…',
    'Calibrating odds…',
    'Placing ring lights…',
    'Ready!',
  ];
  let progress = 0;
  let stepIdx  = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 4;

    // Advance loader text at milestones
    const milestone = Math.floor((progress / 100) * steps.length);
    if (milestone < steps.length && stepIdx < milestone) {
      stepIdx = milestone;
      EL.loaderLbl.textContent = steps[stepIdx];
    }

    if (progress >= 100) {
      progress = 100;
      EL.loaderBar.style.width = '100%';
      clearInterval(interval);

      // Fade out loader then start app
      setTimeout(() => {
        EL.loader.classList.add('fade-out');
setTimeout(() => {
          EL.loader.style.display = 'none';
          document.body.classList.add('loaded');
          initApp();
          showToast('🐓 Arena Ready! Select breeds & fight!', 'success');
        }, 800);
      }, 400);
    } else {
      EL.loaderBar.style.width = progress + '%';
    }
  }, 90);
});

// ══════════════════════════════════════════════════════════════
//  APPLICATION INITIALIZER
//  Called once after the page load event completes.
// ══════════════════════════════════════════════════════════════
function initApp() {
  resizeCanvas();
  initFighters();
  drawIdleArena();
  renderStats();
  checkScrollReveal(); // initial reveal check
}

// ══════════════════════════════════════════════════════════════
//  EVENT #5 — WINDOW RESIZE EVENT
//  Fired whenever the browser window changes size.
//  Canvas is redrawn; a size badge appears temporarily.
// ══════════════════════════════════════════════════════════════
let resizeTimer = null;

window.addEventListener('resize', () => {
  // Resize the fight canvas to match its wrapper
  resizeCanvas();

  // Redraw arena if fight is idle
  if (!AppState.fight.running && !AppState.fight.paused) drawIdleArena();

  // Show a temporary window-size badge (visual indicator for the event)
  EL.winBadge.textContent = `${window.innerWidth} × ${window.innerHeight}`;
  EL.winBadge.classList.add('show');
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => EL.winBadge.classList.remove('show'), 2200);
});

function resizeCanvas() {
  const wrap = EL.canvas.parentElement;
  const w    = wrap.clientWidth;
  const h    = Math.max(220, Math.min(380, w * 0.52));
  EL.canvas.width  = w;
  EL.canvas.height = h;

  // Re-position fighters based on new canvas size
  if (AppState.fight.meron) {
    AppState.fight.meron.x = w * 0.22;
    AppState.fight.meron.y = h * 0.62;
    AppState.fight.wala.x  = w * 0.78;
    AppState.fight.wala.y  = h * 0.62;
  }
}

// ══════════════════════════════════════════════════════════════
//  EVENT #4 — SCROLL EVENT  +  EVENT #9 — IMAGE PARALLAX EFFECT
//  Fired on every scroll. Updates:
//    - Header style (adds shadow when scrolled)
//    - Three parallax layers move at different rates (depth effect)
//    - Scroll-reveal animation check for stat cards
// ══════════════════════════════════════════════════════════════
window.addEventListener('scroll', onScroll, { passive: true });

function onScroll() {
  const sy = window.scrollY;

  // ── SCROLL EVENT: header style change ──
  EL.header.classList.toggle('scrolled', sy > 60);

  // ── PARALLAX EFFECT: each layer moves at a different speed ──
  //    Layer 1 (background) = slowest = creates depth illusion
  //    Layer 2 (mid)        = medium speed
  //    Layer 3 (front/stars)= fastest
  EL.pxBack.style.transform  = `translateY(${sy * 0.35}px)`;
  EL.pxMid.style.transform   = `translateY(${sy * 0.18}px)`;
  EL.pxFront.style.transform = `translateY(${sy * 0.06}px)`;

  // ── SCROLL EVENT: reveal stat cards ──
  checkScrollReveal();
}

// Reveal cards when they enter the viewport
function checkScrollReveal() {
  qa('.scroll-reveal').forEach(card => {
    const rect  = card.getBoundingClientRect();
    const delay = parseInt(card.dataset.delay) || 0;
    if (rect.top < window.innerHeight - 60) {
      setTimeout(() => card.classList.add('revealed'), delay);
    }
  });
}

// ══════════════════════════════════════════════════════════════
//  EVENT #2 — KEYBOARD EVENT
//  keydown listener on the document catches all key presses.
//  ESC: close sidebar  |  Space: fight control
//  R: reset fight       |  M: menu  |  B: focus bet form
// ══════════════════════════════════════════════════════════════
document.addEventListener('keydown', e => {
  // Ignore if focus is inside a text input or textarea
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (e.code === 'Escape') e.target.blur(); // ESC still blurs input
    return;
  }

  switch (e.code) {

    // ESC — Close the sidebar if it's open
    case 'Escape':
      if (AppState.sidebar) closeSidebar();
      break;

    // Space — Start / Pause / Resume fight
    case 'Space':
      e.preventDefault();
      toggleFight();
      break;

    // R — Reset fight
    case 'KeyR':
      if (!e.ctrlKey && !e.metaKey) resetFight();
      break;

    // M — Toggle sidebar menu
    case 'KeyM':
      AppState.sidebar ? closeSidebar() : openSidebar();
      break;

    // B — Focus bet name input and scroll to betting section
    case 'KeyB':
      document.getElementById('betting').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => EL.betName.focus(), 400);
      break;
  }
});

// ══════════════════════════════════════════════════════════════
//  EVENT #10 — DYNAMIC SIDEBAR NAVIGATION
//  Opens and closes with slide animation.
//  Triggered by: menu button, overlay click, ESC key, nav links.
// ══════════════════════════════════════════════════════════════
function openSidebar() {
  AppState.sidebar = true;
  EL.sidebar.classList.add('open');
  EL.overlay.classList.add('active');
  document.body.style.overflow = 'hidden'; // prevent background scroll
}

function closeSidebar() {
  AppState.sidebar = false;
  EL.sidebar.classList.remove('open');
  EL.overlay.classList.remove('active');
  document.body.style.overflow = '';
}

// ══════════════════════════════════════════════════════════════
//  EVENT #1 — BUTTON CLICK EVENTS
//  All interactive buttons attach click event listeners below.
// ══════════════════════════════════════════════════════════════

// --- Sidebar toggle buttons ---
EL.menuBtn.addEventListener('click', () =>
  AppState.sidebar ? closeSidebar() : openSidebar()
);
EL.closeSb.addEventListener('click', closeSidebar);
EL.overlay.addEventListener('click', closeSidebar);

// Sidebar nav links — close sidebar on click
qa('.sb-link').forEach(a => a.addEventListener('click', closeSidebar));

// NEW: Audio context for immersive sounds
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Sound toggle
let soundsEnabled = true;
function playHitSound(dmg, isCrit = false) {
  if (!soundsEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.frequency.setValueAtTime(isCrit ? 180 : 120 + dmg * 2, audioCtx.currentTime);
  osc.type = 'sawtooth';
  
  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.15);
}

function playCrowdCheer(intensity = 1) {
  if (!soundsEnabled || !audioCtx) return;
  // Simplified crowd noise - multiple oscillators
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = 80 + i * 40;
      osc.type = 'sine';
      gain.gain.setValueAtTime(intensity * 0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    }, i * 50);
  }
}

// --- Fight control buttons ---
q('startBtn').addEventListener('click', () => {
  if (!AppState.fight.running && !AppState.fight.paused) {
    showRoosterSelector();
  }
});

EL.pauseBtn.addEventListener('click', () => {
  if (AppState.fight.running) pauseFight();
  else if (AppState.fight.paused) resumeFight();
});

EL.resetBtn.addEventListener('click', resetFight);

// --- Side selection buttons (betting) ---
qa('.side-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    qa('.side-btn').forEach(b => b.classList.remove('chosen'));
    btn.classList.add('chosen');
    EL.betSide.value = btn.dataset.side;
    EL.errSide.textContent = '';
  });
});

// --- Video control buttons ---
EL.vidPlay.addEventListener('click',  () => EL.video.play());
EL.vidPause.addEventListener('click', () => EL.video.pause());
EL.vidStop.addEventListener('click',  () => {
  EL.video.pause();
  EL.video.currentTime = 0;
  logVideoEvent('⏹', 'Video stopped');
});

// ══════════════════════════════════════════════════════════════
//  EVENT #7 — HOVER EVENTS
//  mouseenter / mouseleave on fighter cards and CTA button.
// ══════════════════════════════════════════════════════════════

// Fighter card hover — show description in commentary
q('meronCard').addEventListener('mouseenter', () => {
  if (!AppState.fight.running)
    setCommentary('🔴 MERON — The red corner veteran. Known for powerful, aggressive strikes!');
});
q('meronCard').addEventListener('mouseleave', () => {
  if (!AppState.fight.running) setCommentary('Place your bets and start the fight!');
});

q('walaCard').addEventListener('mouseenter', () => {
  if (!AppState.fight.running)
    setCommentary('🔵 WALA — The blue corner challenger. Fast, evasive, and unpredictable!');
});
q('walaCard').addEventListener('mouseleave', () => {
  if (!AppState.fight.running) setCommentary('Place your bets and start the fight!');
});

// Hero CTA hover — text changes on hover
EL.heroCta.addEventListener('mouseenter', () => {
  EL.heroCta.textContent = '⚔️ LET\'S FIGHT!';
});
EL.heroCta.addEventListener('mouseleave', () => {
  EL.heroCta.textContent = 'ENTER THE ARENA';
});

// Bet form inputs — clear error on hover
[EL.betName, EL.betAmount].forEach(el => {
  el.addEventListener('mouseenter', () => el.classList.remove('input-err'));
});

// ══════════════════════════════════════════════════════════════
//  EVENT #3 — FORM SUBMISSION EVENT
//  Fires when the bet form is submitted.
//  Includes input validation before processing the bet.
// ══════════════════════════════════════════════════════════════
EL.betForm.addEventListener('submit', e => {
  e.preventDefault(); // Prevent default page reload

  // Collect form values
  const name   = EL.betName.value.trim();
  const amount = parseFloat(EL.betAmount.value);
  const side   = EL.betSide.value;
  let   valid  = true;

  // Clear all previous error messages
  EL.errName.textContent = EL.errAmount.textContent = EL.errSide.textContent = '';
  EL.betName.classList.remove('input-err');
  EL.betAmount.classList.remove('input-err');

  // --- Validation Rules ---

  if (!name) {
    EL.errName.textContent = '⚠ Please enter your name.';
    EL.betName.classList.add('input-err');
    valid = false;
  } else if (name.length < 2) {
    EL.errName.textContent = '⚠ Name must be at least 2 characters.';
    EL.betName.classList.add('input-err');
    valid = false;
  }

  if (isNaN(amount) || amount < 100) {
    EL.errAmount.textContent = '⚠ Minimum bet is ₱100.';
    EL.betAmount.classList.add('input-err');
    valid = false;
  } else if (amount > 100000) {
    EL.errAmount.textContent = '⚠ Maximum bet is ₱100,000.';
    EL.betAmount.classList.add('input-err');
    valid = false;
  }

  if (!side) {
    EL.errSide.textContent = '⚠ Please choose Meron or Wala.';
    valid = false;
  }

  if (!valid) {
    showToast('❌ Please fix the form errors.', 'error');
    return; // Stop if validation fails
  }

  // --- Process valid bet ---
  const bet = { id: Date.now(), name, amount, side };
  AppState.bets.push(bet);
  AppState.stats.totalBet += amount;

  renderBets();
  renderStats();

  // Reset form after successful submission
  EL.betForm.reset();
  EL.betSide.value = '';
  qa('.side-btn').forEach(b => b.classList.remove('chosen'));

  showToast(`✅ Bet placed! ₱${amount.toLocaleString()} on ${side.toUpperCase()}`, 'success');
});

// ══════════════════════════════════════════════════════════════
//  EVENT #8 — VIDEO EVENTS
//  Three core video events: play, pause, ended
//  Additional events: timeupdate, loadeddata, error, volumechange
// ══════════════════════════════════════════════════════════════

// VIDEO PLAY — fires when the video starts playing
EL.video.addEventListener('play', () => {
  EL.vidState.textContent      = '▶ Playing';
  EL.vidState.style.color      = '#27ae60';
  logVideoEvent('▶', 'Video play event fired — video is now playing');
  showToast('🎬 Highlights playing!', 'info');
});

// VIDEO PAUSE — fires when the video is paused
EL.video.addEventListener('pause', () => {
  EL.vidState.textContent = '⏸ Paused';
  EL.vidState.style.color = '#d4a017';
  logVideoEvent('⏸', 'Video pause event fired — video paused');
});

// VIDEO ENDED — fires when video finishes playing to the end
EL.video.addEventListener('ended', () => {
  EL.vidState.textContent    = '⏹ Ended';
  EL.vidState.style.color    = '#e74c3c';
  EL.vidFill.style.width     = '100%';
  logVideoEvent('⏹', 'Video ended event fired — playback complete');
  showToast('🎬 Highlights complete!', 'info');
});

// VIDEO TIMEUPDATE — fires frequently while video plays; used to update progress bar
EL.video.addEventListener('timeupdate', () => {
  if (EL.video.duration) {
    const pct = (EL.video.currentTime / EL.video.duration) * 100;
    EL.vidFill.style.width = pct + '%';

    // Format time as M:SS
    const s   = Math.floor(EL.video.currentTime);
    const min = Math.floor(s / 60);
    const sec = (s % 60).toString().padStart(2, '0');
    EL.vidTime.textContent = `${min}:${sec}`;
  }
});

// VIDEO LOADEDDATA — fires when enough data is loaded to play
EL.video.addEventListener('loadeddata', () => {
  logVideoEvent('📥', 'Video data loaded successfully');
});

// VIDEO ERROR — fires if video fails to load
EL.video.addEventListener('error', () => {
  logVideoEvent('❌', 'Video error — check the source URL');
  EL.vidState.textContent = 'Error';
  EL.vidState.style.color = '#e74c3c';
});

// VIDEO VOLUMECHANGE — fires when volume is changed
EL.video.addEventListener('volumechange', () => {
  logVideoEvent('🔊', `Volume changed to ${Math.round(EL.video.volume * 100)}%`);
});

// Helper: Add entry to video event log
function logVideoEvent(icon, message) {
  const now  = new Date();
  const time = now.toLocaleTimeString();
  const li   = document.createElement('li');
  li.innerHTML = `<span class="ev-tag">${icon}</span> ${message} <span class="ev-time">[${time}]</span>`;
  EL.vidLog.prepend(li);
  // Keep only 10 most recent entries
  while (EL.vidLog.children.length > 10) EL.vidLog.removeChild(EL.vidLog.lastChild);
}

// ════════════════════════════════════════════════════════════════
//  FIGHT ENGINE
//  Manages rooster initialization, game loop, attack logic,
//  canvas drawing, particle effects, and win detection.
// ════════════════════════════════════════════════════════════════

// --- Initialize fighters with random stats ---
function initFighters() {
  const cw = EL.canvas.width, ch = EL.canvas.height;
  const f  = AppState.fight;

  f.meron = generateRooster('meron', cw * 0.22, ch * 0.62);
  f.wala  = generateRooster('wala',  cw * 0.78, ch * 0.62);

  f.meron.y_base = ch * 0.62;
  f.wala.y_base  = ch * 0.62;

  f.winner    = null;
  f.running   = false;
  f.paused    = false;
  f.particles = [];
  shakeIntensity = 0;
  f.tick      = 0;
  f.attackAt  = rand(60, 120);

  // Update stat displays
  EL.meronAtk.textContent = f.meron.atk;
  EL.meronSpd.textContent = f.meron.spd;
  EL.walaAtk.textContent  = f.wala.atk;
  EL.walaSpd.textContent  = f.wala.spd;

  updateHealthBars();
}

function startFight() {
  const f = AppState.fight;
  if (f.winner || f.running) return;

  f.running = true;
  f.paused  = false;
  f.lastTs  = performance.now();

  EL.startBtn.disabled = true;
  EL.pauseBtn.disabled = false;
  EL.pauseBtn.textContent = '⏸ PAUSE';
  setStatus('⚔ FIGHT IN PROGRESS');
  setCommentary('🔔 The fight has begun! May the best rooster win!');
  showToast('⚔️ Fight started! Press SPACE to pause.', 'info');

  requestAnimationFrame(gameLoop);
}

function pauseFight() {
  const f = AppState.fight;
  f.running = false;
  f.paused  = true;
  cancelAnimationFrame(f.animFrame);
  EL.pauseBtn.textContent = '▶ RESUME';
  setStatus('⏸ PAUSED');
  setCommentary('⏸ Fight paused. Press SPACE or Resume to continue.');
  showToast('⏸ Fight paused');
}

function resumeFight() {
  const f = AppState.fight;
  f.running = true;
  f.paused  = false;
  f.lastTs  = performance.now();
  EL.pauseBtn.textContent = '⏸ PAUSE';
  setStatus('⚔ FIGHT IN PROGRESS');
  setCommentary('▶ The fight continues!');
  requestAnimationFrame(gameLoop);
}

function toggleFight() {
  const f = AppState.fight;
  if (f.winner) return;
  if (!f.running && !f.paused) startFight();
  else if (f.running)  pauseFight();
  else if (f.paused)   resumeFight();
}

function resetFight() {
  cancelAnimationFrame(AppState.fight.animFrame);
  EL.fightOvl.classList.add('hidden');
  EL.startBtn.disabled = false;
  EL.pauseBtn.disabled = true;
  EL.pauseBtn.textContent = '⏸ PAUSE';
  setStatus('● READY');
  setCommentary('Place your bets and start the fight!');
  initFighters();
  drawIdleArena();
  showToast('↺ Fight reset!');
}

// --- Main game loop using requestAnimationFrame ---
function gameLoop(ts) {
  const f = AppState.fight;
  if (!f.running) return;

  // Calculate delta time (seconds)
  const dt = Math.min((ts - f.lastTs) / 1000, 0.05);
  f.lastTs  = ts;
  f.tick   += 1;

  // Screen shake decay
  shakeIntensity *= 0.92;

  // Update fighters with physics
  [f.meron, f.wala].forEach(fighter => {
    // Jump physics (parabolic arc)
    if (fighter.jump !== 0) {
      fighter.y -= fighter.jump * dt * 60;
      fighter.jump -= dt * 420; // gravity acceleration
      if (fighter.jump < 0 && fighter.y >= f.meron.y_base) { // land
        fighter.y = fighter.y_base;
        fighter.jump = 0;
        fighter.vx *= 0.3; // momentum loss
      }
      fighter.x += fighter.vx * dt;
    } else {
      fighter.vx *= 0.88; // ground friction
    }

    // Stagger recovery
    if (fighter.stagger > 0) fighter.stagger--;

    // Fatigue (gradual stat decay over long fights)
    if (f.tick % 600 === 0) {
      fighter.atk *= 0.98;
      fighter.spd *= 0.99;
    }
  });

  // Update particles
  f.particles = f.particles.filter(p => {
    p.x  += p.vx * dt;
    p.y  += p.vy * dt;
    p.vy += 280 * dt;
    p.life -= dt / p.maxLife;
    p.rotation += p.rotSpd * dt;
    return p.life > 0 && p.y < EL.canvas.height + 50;
  });

  // Scheduled attack?
  if (f.tick >= f.attackAt) {
    performAttack();
    // Next attack: faster as fight progresses, bounded by rooster speed
    const interval = Math.max(30, 90 - (f.meron.spd + f.wala.spd) * 2);
    f.attackAt = f.tick + rand(interval * 0.6, interval * 1.4);
  }

  // Draw everything
  drawFight();

  // Check win condition
  if (f.meron.hp <= 0) { endFight('wala');  return; }
  if (f.wala.hp  <= 0) { endFight('meron'); return; }

  f.animFrame = requestAnimationFrame(gameLoop);
}

// --- Enhanced attack system with dodge/stagger ---
const COMMENTARY_LINES = [
  (a, d, dmg, dodged) => dodged ? `😤 ${d} dodges ${a}'s attack!` : `🎯 ${a} lands a precise strike on ${d}! −${dmg} HP!`,
  (a, d, dmg, dodged) => dodged ? `💨 ${d} evades!` : `💥 ${a} unleashes a powerful blow! ${d} takes ${dmg} damage!`,
  (a, d, dmg, dodged) => dodged ? `⚡ ${d} too fast!` : `⚡ Incredible speed from ${a}! ${d} is hit for ${dmg}!`,
  (a, d, dmg, dodged) => dodged ? `🛡️ ${d} blocks!` : `🔥 ${a} dominates! ${d} suffers ${dmg} damage!`,
  (a, d, dmg, dodged) => dodged ? `❌ Attack missed!` : `🐓 ${a} attacks ferociously — ${d} loses ${dmg} HP!`,
  (a, d, crit) => `💀 CRITICAL HIT! ${a} devastates ${d}!`,
];



function performAttack() {
  const f = AppState.fight;

  // Speed-weighted attacker selection
  const meronChance = f.meron.spd / (f.meron.spd + f.wala.spd);
  const attacker = Math.random() < meronChance ? f.meron : f.wala;
  const defender = attacker === f.meron ? f.wala : f.meron;

  // Dodge chance (20-40% based on defender speed)
  const dodgeChance = 0.20 + (defender.spd * 0.004);
  const dodged = Math.random() < dodgeChance;

  if (dodged) {
    // Dodge animation: defender jumps back
    defender.jump = -15; // slight hop back
    setCommentary(COMMENTARY_LINES[Math.floor(Math.random() * 5)](attacker.name, defender.name, 0, true));
    spawnParticles(defender.x, defender.y - 20, '#00ff88', 6); // green dodge sparks
    return;
  }

  // True damage: base atk + breed bonus * variance, crit chance 8%
  const crit = Math.random() < 0.08;
  const baseDmg = attacker.atk * (crit ? 2.2 : 1);
  const variance = crit ? 1.1 : (0.75 + Math.random() * 0.5);
  const dmg = Math.round(baseDmg * variance);
  
  defender.hp = Math.max(0, defender.hp - dmg);

  // Attack jump with arc physics
  attacker.vx = attacker === f.meron ? 120 : -120; // horizontal momentum
  attacker.jump = crit ? 45 : 32;

  // Stagger defender (speed/atk based duration)
  defender.stagger = Math.max(1, Math.round((dmg * 0.6) / defender.spd));

  // Enhanced particles + blood
  spawnParticles(defender.x + (Math.random()-0.5)*30, defender.y - 25, '#aa0000', 15); // blood
  spawnBloodSplat(defender.x, defender.y - 20, dmg);

  // Audio feedback + commentary
  playHitSound(dmg, crit);
  playCrowdCheer(dmg / 40);

  // Screen shake
  shakeIntensity = Math.max(shakeIntensity, dmg * 0.15);

  // Commentary
  const lineIdx = crit ? 5 : Math.floor(Math.random() * 5);
  setCommentary(COMMENTARY_LINES[lineIdx](attacker.name, defender.name, dmg, false, crit));

  updateHealthBars();
}

function endFight(winner) {
  const f = AppState.fight;
  f.running = false;
  f.winner  = winner;
  cancelAnimationFrame(f.animFrame);

  // Update statistics
  AppState.stats.fights++;
  if (winner === 'meron') AppState.stats.meronWins++;
  else                    AppState.stats.walaWins++;

  renderStats();
  addFightHistory(winner);

  // Show result overlay on canvas
  const isM    = winner === 'meron';
  const color  = isM ? '#e74c3c' : '#3498db';
  const label  = isM ? '🔴 MERON WINS!' : '🔵 WALA WINS!';
  EL.fightOvl.innerHTML = `
    <div class="fo-winner" style="color:${color}">${label}</div>
    <div class="fo-hint">Press R or click Reset to fight again</div>
  `;
  EL.fightOvl.classList.remove('hidden');

  setStatus(label);
  setCommentary(`🏆 ${label} The crowd erupts in celebration!`);
  showToast(`🏆 ${label}`, isM ? 'error' : 'info');

  EL.startBtn.disabled = true;
  EL.pauseBtn.disabled = true;

  drawFight(); // Final frame
}

// ════════════════════════════════════════════════════════════════
//  CANVAS DRAWING
//  Draws the arena background, roosters, health bars, particles.
// ════════════════════════════════════════════════════════════════
function drawFight() {
  const cw = EL.canvas.width, ch = EL.canvas.height;
  const f  = AppState.fight;

  CTX.save();
  if (shakeIntensity > 0.1) applyShake(CTX, cw, ch);
  CTX.clearRect(0, 0, cw, ch);
  drawArenaBackground(cw, ch);
  drawRooster(f.meron, cw, ch, false);
  drawRooster(f.wala,  cw, ch, true);
  drawParticles();
  drawCanvasHpBars(cw, ch);
  CTX.restore();
}

function drawIdleArena() {
  const cw = EL.canvas.width, ch = EL.canvas.height;
  const f  = AppState.fight;
  CTX.clearRect(0, 0, cw, ch);
  drawArenaBackground(cw, ch);
  if (f.meron && f.wala) {
    drawRooster(f.meron, cw, ch, false);
    drawRooster(f.wala,  cw, ch, true);
    drawCanvasHpBars(cw, ch);
  }
  // "Press Start" hint
  CTX.fillStyle = 'rgba(212,160,23,0.5)';
  CTX.font = `bold ${Math.max(11, cw * 0.022)}px "Barlow Condensed", sans-serif`;
  CTX.textAlign = 'center';
  CTX.fillText('▶ Press START FIGHT or SPACE to begin', cw / 2, ch - 12);
  CTX.textAlign = 'left';
}

function drawArenaBackground(cw, ch) {
  // Enhanced arena dirt with spotlights
  const bg = CTX.createRadialGradient(cw/2, ch*0.6, 0, cw/2, ch*0.75, cw);
  bg.addColorStop(0,   'rgba(80,40,20,0.9)');
  bg.addColorStop(0.3, '#3d2010');
  bg.addColorStop(0.7, '#2e1c08');
  bg.addColorStop(1,   '#0e0800');
  CTX.fillStyle = bg;
  CTX.fillRect(0, 0, cw, ch);

  // Arena ropes (realistic cockfighting ring)
  CTX.strokeStyle = '#d4a017';
  CTX.lineWidth = 8;
  CTX.lineCap = 'round';
  CTX.shadowColor = '#f1c40f';
  CTX.shadowBlur = 12;
  for (let i = 0; i < 3; i++) {
    const y = ch * 0.55 + i * 25;
    CTX.beginPath();
    CTX.moveTo(cw * 0.1, y);
    CTX.quadraticCurveTo(cw/2, y - 8, cw * 0.9, y);
    CTX.stroke();
  }
  CTX.shadowBlur = 0;

  // Crowd silhouettes
  CTX.fillStyle = 'rgba(20,10,5,0.6)';
  for (let side = 0; side < 2; side++) {
    const startX = side ? cw * 0.75 : 0;
    for (let i = 0; i < 8; i++) {
      const x = startX + i * 35 + Math.sin(AppState.fight.tick * 0.05 + i) * 5;
      const h = 25 + i * 3;
      CTX.fillRect(x, ch * 0.25 - h * 0.6, 18, h);
    }
  }

  // Center ring + divider
  CTX.save();
  CTX.strokeStyle = 'rgba(212,160,23,0.3)';
  CTX.lineWidth = 3;
  CTX.setLineDash([15, 10]);
  CTX.beginPath();
  CTX.ellipse(cw/2, ch*0.72, cw*0.4, ch*0.22, 0, 0, Math.PI*2);
  CTX.stroke();
  CTX.setLineDash([6, 12]);
  CTX.beginPath();
  CTX.moveTo(cw/2, 0); CTX.lineTo(cw/2, ch);
  CTX.stroke();
  CTX.setLineDash([]);
  CTX.restore();

  // Corner labels with glow
  drawLabel(CTX, 5, 0, 68, 22, '#c0392b', `🔴 ${AppState.fight.meron?.breed || 'MERON'}`);
  drawLabel(CTX, cw-80, 0, 75, 22, '#1a6ea8', `🔵 ${AppState.fight.wala?.breed || 'WALA'}`);
}

function drawLabel(c, x, y, w, h, color, text) {
  c.fillStyle = color + 'cc';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#fff';
  c.font = `bold ${Math.max(9,h*0.55)}px "Barlow Condensed", sans-serif`;
  c.fillText(text, x + 5, y + h * 0.75);
}

function drawRooster(f, cw, ch, flipped) {
  // Dynamic size based on HP and breed strength
  const sizeMod = (f.hp / f.maxHp) * 0.95 + (f.atk / 20) * 0.1;
  const S = Math.min(cw, ch) * 0.065 * sizeMod;
  
  CTX.save();
  CTX.translate(f.x + (f.stagger > 0 ? (Math.sin(f.tick * 0.3) * 3) : 0), f.y);

  if (flipped) CTX.scale(-1, 1);

  // Enhanced ground shadow with stagger wobble
  CTX.fillStyle = `rgba(0,0,0,${0.25 + f.stagger * 0.02})`;
  CTX.beginPath();
  CTX.ellipse(0, S*0.35, S*0.9, S*0.2, 0, 0, Math.PI*2);
  CTX.fill();

  // Body with stagger tint (reddened when hurt)
  const hurtTint = f.hp < 30 ? '#660000' : f.color;
  CTX.fillStyle = f.stagger > 0 ? darken(hurtTint, 0.7) : hurtTint;
  CTX.beginPath();
  CTX.ellipse(0, -S*0.5, S*0.68, S*0.44, 0.12, 0, Math.PI*2);
  CTX.fill();

  // Wing (darker shade)
  CTX.fillStyle = darken(f.color, 0.7);
  CTX.beginPath();
  CTX.ellipse(-S*0.1, -S*0.5, S*0.5, S*0.25, 0.4, 0, Math.PI*2);
  CTX.fill();

  // Tail feathers (3 layers)
  const tailC = [f.color, '#b7770d', darken(f.color, 0.6)];
  for (let i = 0; i < 3; i++) {
    CTX.save();
    CTX.rotate(-0.5 - i * 0.35);
    CTX.fillStyle = tailC[i];
    CTX.beginPath();
    CTX.ellipse(-S*0.55, -S*0.3, S*0.13, S*0.38, 0, 0, Math.PI*2);
    CTX.fill();
    CTX.restore();
  }

  // Neck
  CTX.fillStyle = darken(f.color, 0.85);
  CTX.beginPath();
  CTX.moveTo(-S*0.1, -S*0.85);
  CTX.lineTo( S*0.2, -S*0.75);
  CTX.lineTo( S*0.12,-S*0.6);
  CTX.lineTo(-S*0.15,-S*0.65);
  CTX.closePath();
  CTX.fill();

  // Head
  CTX.fillStyle = f.color;
  CTX.beginPath();
  CTX.arc(S*0.12, -S*0.98, S*0.24, 0, Math.PI*2);
  CTX.fill();

  // Comb (3 bumps)
  CTX.fillStyle = '#e74c3c';
  for (let i = 0; i < 3; i++) {
    CTX.beginPath();
    CTX.arc(S*(-0.02 + i*0.12), -S*(1.14 + i*0.05), S*0.09, 0, Math.PI*2);
    CTX.fill();
  }

  // Wattle
  CTX.fillStyle = '#c0392b';
  CTX.beginPath();
  CTX.ellipse(S*0.18, -S*0.82, S*0.07, S*0.12, 0.2, 0, Math.PI*2);
  CTX.fill();

  // Beak
  CTX.fillStyle = '#e8a020';
  CTX.beginPath();
  CTX.moveTo(S*0.33, -S*0.98);
  CTX.lineTo(S*0.54, -S*0.94);
  CTX.lineTo(S*0.33, -S*0.88);
  CTX.closePath();
  CTX.fill();

  // Eye (white + pupil)
  CTX.fillStyle = '#fff';
  CTX.beginPath();
  CTX.arc(S*0.2, -S*1.02, S*0.075, 0, Math.PI*2);
  CTX.fill();
  CTX.fillStyle = '#1a1a1a';
  CTX.beginPath();
  CTX.arc(S*0.225, -S*1.0, S*0.042, 0, Math.PI*2);
  CTX.fill();

  // Legs
  CTX.strokeStyle = '#8B5500';
  CTX.lineWidth   = S*0.1;
  CTX.lineCap     = 'round';
  const legWave   = Math.sin(AppState.fight.tick * 0.18) * 0.12;

  CTX.save(); CTX.rotate( legWave);
  CTX.beginPath();
  CTX.moveTo(-S*0.1,  0);
  CTX.lineTo(-S*0.15, S*0.28);
  CTX.lineTo(-S*0.28, S*0.38);
  CTX.stroke();
  CTX.restore();

  CTX.save(); CTX.rotate(-legWave);
  CTX.beginPath();
  CTX.moveTo(S*0.1,  0);
  CTX.lineTo(S*0.15, S*0.28);
  CTX.lineTo(S*0.05, S*0.38);
  CTX.stroke();
  CTX.restore();

  // Fighting spur (tari / gaff)
  CTX.strokeStyle = '#c8c8c8';
  CTX.lineWidth   = S*0.055;
  CTX.beginPath();
  CTX.moveTo(S*0.15, S*0.26);
  CTX.lineTo(S*0.34, S*0.1);
  CTX.stroke();

  CTX.restore();
}

function drawCanvasHpBars(cw, ch) {
  const f   = AppState.fight;
  if (!f.meron) return;
  const bw  = cw * 0.28, bh = 9, y = 26;

  // Meron bar (left)
  drawHpBar(8, y, bw, bh, f.meron.hp / f.meron.maxHp, '#e74c3c', 'Meron', false);
  // Wala bar (right, aligned to edge)
  drawHpBar(cw - 8 - bw, y, bw, bh, f.wala.hp / f.wala.maxHp, '#3498db', 'Wala', true);
}

function drawHpBar(x, y, w, h, ratio, color, label, rightAlign) {
  // Track
  CTX.fillStyle = 'rgba(0,0,0,0.55)';
  CTX.fillRect(x, y, w, h);
  // Fill
  CTX.fillStyle = color;
  CTX.fillRect(x, y, w * Math.max(0, ratio), h);
  // Border
  CTX.strokeStyle = 'rgba(255,255,255,0.18)';
  CTX.lineWidth   = 1;
  CTX.strokeRect(x, y, w, h);
  // Label
  CTX.fillStyle   = '#eee';
  CTX.font        = `bold ${Math.max(9, h + 2)}px "Barlow Condensed", sans-serif`;
  CTX.textAlign   = rightAlign ? 'right' : 'left';
  CTX.fillText(`${label} ${Math.ceil(ratio * 100)}HP`, rightAlign ? x + w : x, y - 3);
  CTX.textAlign   = 'left';
}

function drawParticles() {
  AppState.fight.particles.forEach(p => {
    CTX.save();
    CTX.globalAlpha = Math.max(0, p.life);
    CTX.translate(p.x, p.y);
    CTX.rotate(p.rotation);
    CTX.fillStyle = p.color;
    CTX.beginPath();
    // Blood drops are oval for realism
    const dropScale = p.life < 0.3 ? p.life * 2 : 1;
    CTX.ellipse(0, 0, p.size * dropScale * 0.6, p.size * dropScale * 1.8, 0, 0, Math.PI * 2);
    CTX.fill();
    CTX.restore();
  });
}

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    AppState.fight.particles.push({
      x, y,
      vx:      (Math.random() - 0.5) * 160,
      vy:      (Math.random() - 0.5) * 160 - 50,
      life:    1,
      maxLife: 0.5 + Math.random() * 0.5,
      color,
      size:    3 + Math.random() * 5,
    });
  }
}

// ════════════════════════════════════════════════════════════════
//  UI HELPERS
// ════════════════════════════════════════════════════════════════

function updateHealthBars() {
  const f = AppState.fight;
  const mr = f.meron.hp / f.meron.maxHp;
  const wr = f.wala.hp  / f.wala.maxHp;

  EL.meronHpBar.style.width = (mr * 100) + '%';
  EL.walaHpBar.style.width  = (wr * 100) + '%';
  EL.meronHpVal.textContent = Math.ceil(f.meron.hp);
  EL.walaHpVal.textContent  = Math.ceil(f.wala.hp);
}

function setCommentary(text) {
  EL.commText.textContent = text;
}

function setStatus(text) {
  EL.hdrStatus.textContent = text;
}

// Toast notification
let toastTimer = null;
function showToast(msg, type = '') {
  EL.toast.textContent = msg;
  EL.toast.className   = `show${type ? ' toast-' + type : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => EL.toast.classList.remove('show'), 3200);
}

// Render bet list
function renderBets() {
  const bets = AppState.bets;
  if (!bets.length) {
    EL.betsList.innerHTML    = '<p class="no-bets">No bets placed yet.</p>';
    EL.poolMeron.textContent = '₱0';
    EL.poolWala.textContent  = '₱0';
    return;
  }

  let mPool = 0, wPool = 0;
  EL.betsList.innerHTML = '';

  bets.forEach(b => {
    if (b.side === 'meron') mPool += b.amount;
    else                    wPool += b.amount;

    const div       = document.createElement('div');
    div.className   = 'bet-row';
    div.innerHTML   = `
      <span>${b.name}</span>
      <span class="bet-badge badge-${b.side}">${b.side.toUpperCase()}</span>
      <span>₱${b.amount.toLocaleString()}</span>
    `;
    EL.betsList.appendChild(div);
  });

  EL.poolMeron.textContent = '₱' + mPool.toLocaleString();
  EL.poolWala.textContent  = '₱' + wPool.toLocaleString();
}

function addFightHistory(winner) {
  const empty = EL.histList.querySelector('.history-empty');
  if (empty) empty.remove();

  const li = document.createElement('li');
  const icon = winner === 'meron' ? '🔴' : '🔵';
  li.textContent = `${icon} Fight #${AppState.stats.fights}: ${winner.toUpperCase()} wins`;
  EL.histList.prepend(li);

  // Keep last 10 entries
  while (EL.histList.children.length > 10) EL.histList.removeChild(EL.histList.lastChild);
}

function renderStats() {
  const s = AppState.stats;
  EL.stFights.textContent = s.fights;
  EL.stMeron.textContent  = s.meronWins;
  EL.stWala.textContent   = s.walaWins;
  EL.stBets.textContent   = '₱' + s.totalBet.toLocaleString();
}

// ────────────────────────────────────────────────
//  UTILITY FUNCTIONS - ENHANCED
// ────────────────────────────────────────────────

// NEW: Generate realistic rooster with breed stats
function generateRooster(side, baseX, baseY) {
  const breeds = {
    'Asil':      {atk: 18, spd: 7,  color: '#8B0000'},
    'Kelso':     {atk: 16, spd: 12, color: '#B22222'},
    'Hatch':     {atk: 15, spd: 14, color: '#DC143C'},
    'Roundhead': {atk: 20, spd: 6,  color: '#FF4500'},
    'Peruano':   {atk: 14, spd: 16, color: '#FF69B4'},
    'Thai':      {atk: 17, spd: 9,  color: '#FF1493'},
  };

  const breedName = Object.keys(breeds)[rand(0, 5)];
  const breed = breeds[breedName];
  const name = `${breedName} ${side.toUpperCase()}`;

  return {
    hp: 100, maxHp: 100,
    atk: breed.atk,
    spd: breed.spd,
    breed,
    color: breed.color,
    name,
    x: baseX,
    y: baseY,
    y_base: baseY,
    vx: 0,
    jump: 0,
    stagger: 0,
  };
}

// NEW: Blood splatter particles
function spawnBloodSplat(x, y, dmg) {
  const count = Math.max(8, dmg * 0.12);
  for (let i = 0; i < count; i++) {
    AppState.fight.particles.push({
      x,
      y: y - rand(5, 15),
      vx: (Math.random() - 0.5) * 200 + (Math.random() > 0.5 ? 80 : -80),
      vy: -rand(80, 220),
      life: 1,
      maxLife: 1.1 + Math.random() * 0.8,
      color: `hsl(0, 80%, ${35 + Math.random() * 15}%)`,
      size: 1.8 + Math.random() * 3.2,
      rotation: 0,
      rotSpd: (Math.random() - 0.5) * 20,
    });
  }
}

// Screen shake effect (global)
let shakeIntensity = 0;
function applyShake(ctx, cw, ch) {
  const shakeX = (Math.random() - 0.5) * shakeIntensity;
  const shakeY = (Math.random() - 0.5) * shakeIntensity;
  ctx.translate(shakeX, shakeY);
}

// NEW: Rooster selector functions
const roosterSelectEl = q('roosterSelect');
const fightCtrlEl = q('fightCtrl');
let selectedBreeds = {meron: 'random', wala: 'random'};

function showRoosterSelector() {
  roosterSelectEl.classList.remove('hidden');
  fightCtrlEl.classList.add('hidden');
  EL.startBtn.textContent = 'Select Fighters First';
}

function hideRoosterSelector() {
  roosterSelectEl.classList.add('hidden');
  fightCtrlEl.classList.remove('hidden');
}

function generateCustomRooster(side, breedName, baseX, baseY) {
  const breeds = {
    'Asil': {atk: 18, spd: 7, color: '#8B0000'},
    'Kelso': {atk: 16, spd: 12, color: '#B22222'},
    'Hatch': {atk: 15, spd: 14, color: '#DC143C'},
    'Roundhead': {atk: 20, spd: 6, color: '#FF4500'},
    'Peruano': {atk: 14, spd: 16, color: '#FF69B4'},
    'Thai': {atk: 17, spd: 9, color: '#FF1493'},
  };
  const breed = breeds[breedName] || breeds['Asil'];
  const name = `${breedName} ${side.toUpperCase()}`;
  return {
    ...generateRooster(side, baseX, baseY),
    atk: breed.atk,
    spd: breed.spd,
    color: breed.color,
    breed: breedName,
    name
  };
}

// Event listeners for rooster selector
q('meronBreed').addEventListener('change', e => selectedBreeds.meron = e.target.value);
q('walaBreed').addEventListener('change', e => selectedBreeds.wala = e.target.value);

q('confirmBreeds').addEventListener('click', () => {
  const f = AppState.fight;
  const cw = EL.canvas.width, ch = EL.canvas.height;
  f.meron = generateCustomRooster('meron', selectedBreeds.meron === 'random' ? Object.keys(breeds)[rand(0,5)] : selectedBreeds.meron, cw * 0.22, ch * 0.62);
  f.wala = generateCustomRooster('wala', selectedBreeds.wala === 'random' ? Object.keys(breeds)[rand(0,5)] : selectedBreeds.wala, cw * 0.78, ch * 0.62);
  
  f.meron.y_base = ch * 0.62;
  f.wala.y_base = ch * 0.62;
  
  EL.meronAtk.textContent = f.meron.atk;
  EL.meronSpd.textContent = f.meron.spd;
  EL.walaAtk.textContent = f.wala.atk;
  EL.walaSpd.textContent = f.wala.spd;
  
  updateHealthBars();
  hideRoosterSelector();
  startFight();
});

q('randomBtn').addEventListener('click', () => {
  q('meronBreed').value = 'random';
  q('walaBreed').value = 'random';
  selectedBreeds = {meron: 'random', wala: 'random'};
});

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function darken(hex, factor) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.floor(r * factor)},${Math.floor(g * factor)},${Math.floor(b * factor)})`;
}
