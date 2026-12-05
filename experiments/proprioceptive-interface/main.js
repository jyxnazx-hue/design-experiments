const ALBUMS = [
  {
    id: 'other-side',
    title: 'Other Side',
    subtitle: 'Rock the Heavenly Palace (闹天宫) · 2025',
    track: '02. Other Side',
    duration: 168, // 02:48
    current: 74,   // 01:14
    seal: '闹天宫',
    stampTitle: 'OTHER SIDE',
    stampSub: 'LAY ZHANG',
    colors: ['#9E4743', '#6E4347', '#3A353C'],
    artBg: 'radial-gradient(circle at 72% 38%, rgba(255,118,108,0.72) 0%, rgba(214,154,152,0.35) 36%, rgba(235,224,222,0.92) 78%), linear-gradient(160deg, #EFE7E5 0%, #D99B97 55%, #B85A56 100%)',
    freq: 293.66
  },
  {
    id: 'lit',
    title: 'LIT (莲)',
    subtitle: 'Double-EP Collection · 2020',
    track: '01. Lit',
    duration: 194,
    current: 52,
    seal: '莲·双生',
    stampTitle: 'LIT · LOTUS',
    stampSub: 'LAY ZHANG',
    colors: ['#9C6B30', '#5E462C', '#2B241E'],
    artBg: 'radial-gradient(circle at 68% 34%, rgba(245,188,82,0.75) 0%, rgba(168,122,60,0.4) 40%, #241C14 85%)',
    freq: 329.63
  },
  {
    id: 'namanana',
    title: 'NAMANANA',
    subtitle: 'The 3rd Album · 2018',
    track: '01. Namanana',
    duration: 211,
    current: 95,
    seal: '梦不落',
    stampTitle: 'NAMANANA',
    stampSub: 'LAY ZHANG',
    colors: ['#326B67', '#2A4B4E', '#1F2C30'],
    artBg: 'radial-gradient(circle at 60% 35%, rgba(92,208,192,0.68) 0%, rgba(44,104,100,0.45) 45%, #182528 85%)',
    freq: 392.0
  },
  {
    id: 'step',
    title: 'STEP',
    subtitle: 'Global Single · 2024',
    track: '01. Step',
    duration: 182,
    current: 61,
    seal: '步履',
    stampTitle: 'STEP',
    stampSub: 'LAY ZHANG',
    colors: ['#49587A', '#353E54', '#222633'],
    artBg: 'radial-gradient(circle at 65% 30%, rgba(132,164,235,0.72) 0%, rgba(62,78,118,0.45) 45%, #1A1F2C 85%)',
    freq: 440.0
  },
  {
    id: 'producer',
    title: 'PRODUCER',
    subtitle: 'Original Soundtrack · 2021',
    track: '03. Joker',
    duration: 176,
    current: 44,
    seal: '制作人',
    stampTitle: 'PRODUCER',
    stampSub: 'LAY ZHANG',
    colors: ['#7A3E5C', '#4E2D40', '#291D26'],
    artBg: 'radial-gradient(circle at 70% 36%, rgba(224,114,168,0.68) 0%, rgba(112,54,84,0.45) 45%, #22161E 85%)',
    freq: 349.23
  }
];

// Build 12-item deck by cycling the 5 releases
const DECK = Array.from({ length: 12 }, (_, i) => ({
  ...ALBUMS[i % ALBUMS.length],
  deckIndex: i,
  fav: false,
  pinned: false
}));

// DOM References
const phoneFrame = document.getElementById('phoneFrame');
const deckCounter = document.getElementById('deckCounter');
const activeCard = document.getElementById('activeCard');
const fanLayer = document.getElementById('fanLayer');
const coverArt = document.getElementById('coverArt');
const coverSeal = document.getElementById('coverSeal');
const stampTitle = document.getElementById('stampTitle');
const stampSub = document.getElementById('stampSub');
const albumTitle = document.getElementById('albumTitle');
const albumSubtitle = document.getElementById('albumSubtitle');
const btnFav = document.getElementById('btnFav');
const btnPin = document.getElementById('btnPin');
const btnPlay = document.getElementById('btnPlay');
const iconPlay = document.getElementById('iconPlay');
const iconPause = document.getElementById('iconPause');
const trackLabel = document.getElementById('trackLabel');
const scrubber = document.getElementById('scrubber');
const scrubberFill = document.getElementById('scrubberFill');
const scrubberKnob = document.getElementById('scrubberKnob');
const trackTime = document.getElementById('trackTime');

const glowLeft = document.getElementById('glowLeft');
const glowRight = document.getElementById('glowRight');
const glowTop = document.getElementById('glowTop');
const pillKeep = document.getElementById('pillKeep');
const pillArchive = document.getElementById('pillArchive');
const pillPin = document.getElementById('pillPin');
const pillUndo = document.getElementById('pillUndo');

const gyroPad = document.getElementById('gyroPad');
const gyroPuck = document.getElementById('gyroPuck');
const btnEnableGyro = document.getElementById('btnEnableGyro');
const clutchLock = document.getElementById('clutchLock');
const telemetryReadout = document.getElementById('telemetryReadout');

// Physics & Sensor State
const state = {
  index: 0,
  history: [],
  roll: 0,         // -35 to +35 deg (Left Keep / Right Archive)
  pitch: 0,        // -35 to +45 deg (Forward Pin / Backward Undo)
  targetRoll: 0,
  targetPitch: 0,
  clutchHeld: false,
  fanActive: false,
  commitCooldown: 0,
  isPlaying: false,
  playTime: DECK[0].current,
  audioCtx: null,
  osc: null
};

// Fit 393x852 frame cleanly inside desktop viewport
function fitViewport() {
  if (window.innerWidth <= 760) {
    phoneFrame.style.transform = 'none';
    return;
  }
  const scale = Math.min(1, (window.innerHeight - 32) / 852);
  phoneFrame.style.transform = `scale(${scale.toFixed(3)})`;
}
window.addEventListener('resize', fitViewport);
fitViewport();

// Helpers
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function triggerHaptic(pattern = 15) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function playFeedbackTone(freq = 320, duration = 0.09) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!state.audioCtx) state.audioCtx = new Ctx();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + duration);
  } catch (_) {}
}

// Render active album card + fan cards
function renderCard() {
  const item = DECK[state.index];
  deckCounter.textContent = `${String(state.index + 1).padStart(2, '0')} / ${String(DECK.length).padStart(2, '0')}`;

  activeCard.style.setProperty('--card-top', item.colors[0]);
  activeCard.style.setProperty('--card-mid', item.colors[1]);
  activeCard.style.setProperty('--card-bot', item.colors[2]);
  btnPlay.style.color = item.colors[0];

  coverArt.style.background = item.artBg;
  coverSeal.textContent = item.seal;
  stampTitle.textContent = item.stampTitle;
  stampSub.textContent = item.stampSub;
  albumTitle.textContent = item.title;
  albumSubtitle.textContent = item.subtitle;
  trackLabel.textContent = item.track;

  btnFav.classList.toggle('is-active', item.fav);
  btnPin.classList.toggle('is-active', item.pinned);

  state.playTime = item.current;
  updateScrubberUI();
  buildFanCards();
}

function buildFanCards() {
  fanLayer.innerHTML = '';
  const angles = [-8, -4, 4, 8];
  angles.forEach((angle, idx) => {
    const nextItem = DECK[(state.index + idx + 1) % DECK.length];
    const div = document.createElement('div');
    div.className = 'fan-card';
    div.dataset.angle = angle;
    div.style.setProperty('--fan-top', nextItem.colors[0]);
    div.style.setProperty('--fan-bot', nextItem.colors[2]);
    fanLayer.appendChild(div);
  });
}

function updateScrubberUI() {
  const item = DECK[state.index];
  const pct = Math.max(0, Math.min(100, (state.playTime / item.duration) * 100));
  scrubberFill.style.width = `${pct}%`;
  scrubberKnob.style.left = `${pct}%`;
  trackTime.textContent = `${formatTime(state.playTime)} / ${formatTime(item.duration)}`;
}

// Track Preview Playback & Scrubber
btnPlay.addEventListener('click', (e) => {
  e.stopPropagation();
  state.isPlaying = !state.isPlaying;
  iconPlay.hidden = state.isPlaying;
  iconPause.hidden = !state.isPlaying;
  playFeedbackTone(state.isPlaying ? 440 : 280, 0.08);
});

scrubber.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  const seek = (clientX) => {
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    state.playTime = ratio * DECK[state.index].duration;
    DECK[state.index].current = state.playTime;
    updateScrubberUI();
  };
  seek(e.clientX);
  const onMove = (ev) => seek(ev.clientX);
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
});

setInterval(() => {
  if (!state.isPlaying) return;
  const dur = DECK[state.index].duration;
  state.playTime = state.playTime + 0.25 >= dur ? 0 : state.playTime + 0.25;
  updateScrubberUI();
}, 250);

// Card Action Buttons (★ & +)
btnFav.addEventListener('click', (e) => {
  e.stopPropagation();
  DECK[state.index].fav = !DECK[state.index].fav;
  btnFav.classList.toggle('is-active', DECK[state.index].fav);
  triggerHaptic(12);
  playFeedbackTone(520, 0.07);
});

btnPin.addEventListener('click', (e) => {
  e.stopPropagation();
  DECK[state.index].pinned = !DECK[state.index].pinned;
  btnPin.classList.toggle('is-active', DECK[state.index].pinned);
  triggerHaptic(12);
  playFeedbackTone(587.33, 0.07);
});

// Bottom Navigation Dock Tabs
document.querySelectorAll('.dock-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.dock-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    triggerHaptic(10);
  });
});

// ==========================================================================
// 5. PROPRIOCEPTIVE TILT & MULTI-SELECT ENGINE
// ==========================================================================
function commitAction(action) {
  if (state.commitCooldown > 0) return;
  state.commitCooldown = 28; // ~450ms cooldown frames

  const count = state.fanActive ? 3 : 1;

  if (action === 'undo') {
    if (state.history.length === 0) return;
    const prev = state.history.pop();
    state.index = prev.index;
    triggerHaptic([14, 30, 14]);
    playFeedbackTone(261.63, 0.12);
    renderCard();
    return;
  }

  if (action === 'pin') {
    DECK[state.index].pinned = true;
    btnPin.classList.add('is-active');
    triggerHaptic([15, 25, 25]);
    playFeedbackTone(659.25, 0.11);
    return;
  }

  // Keep (Left) or Archive (Right)
  state.history.push({ index: state.index, action, count });
  state.index = (state.index + count) % DECK.length;
  triggerHaptic(action === 'keep' ? 18 : [12, 20, 12]);
  playFeedbackTone(action === 'keep' ? 440 : 330, 0.1);

  state.targetRoll = 0;
  state.targetPitch = 0;
  renderCard();
}

// Direct Card Thumb Clutch + Tilt Drag
let dragStart = null;
activeCard.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || e.target.closest('.scrubber')) return;
  dragStart = { x: e.clientX, y: e.clientY };
  state.clutchHeld = true;
  state.fanActive = e.shiftKey || clutchLock.checked;
  activeCard.setPointerCapture(e.pointerId);
});

activeCard.addEventListener('pointermove', (e) => {
  if (!dragStart) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  state.targetRoll = Math.max(-35, Math.min(35, (dx / 130) * 28));
  state.targetPitch = Math.max(-35, Math.min(48, (dy / 140) * 32));
});

activeCard.addEventListener('pointerup', () => {
  dragStart = null;
  state.clutchHeld = clutchLock.checked;
  state.fanActive = clutchLock.checked;
  state.targetRoll = 0;
  state.targetPitch = 0;
});

// External Sensor Pad Drag
let padDragging = false;
function updateFromPad(e) {
  const rect = gyroPad.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;  // -1 to +1
  const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to +1
  state.targetRoll = Math.max(-35, Math.min(35, nx * 32));
  state.targetPitch = Math.max(-35, Math.min(48, ny * 44));
}

gyroPad.addEventListener('pointerdown', (e) => {
  padDragging = true;
  state.clutchHeld = true;
  state.fanActive = e.shiftKey || clutchLock.checked;
  gyroPad.setPointerCapture(e.pointerId);
  updateFromPad(e);
});

gyroPad.addEventListener('pointermove', (e) => {
  if (padDragging) updateFromPad(e);
});

gyroPad.addEventListener('pointerup', () => {
  padDragging = false;
  state.clutchHeld = clutchLock.checked;
  state.fanActive = clutchLock.checked;
  state.targetRoll = 0;
  state.targetPitch = 0;
});

clutchLock.addEventListener('change', () => {
  state.clutchHeld = clutchLock.checked;
  state.fanActive = clutchLock.checked;
});

// Keyboard Shortcuts for Rapid Desktop Testing
window.addEventListener('keydown', (e) => {
  if (e.key === 'Shift') {
    state.clutchHeld = true;
    state.fanActive = true;
  }
  if (e.key === 'ArrowLeft') state.targetRoll = -28;
  if (e.key === 'ArrowRight') state.targetRoll = 28;
  if (e.key === 'ArrowUp') state.targetPitch = -28;
  if (e.key === 'ArrowDown') state.targetPitch = 44;
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'Shift' && !clutchLock.checked) {
    state.clutchHeld = false;
    state.fanActive = false;
  }
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) state.targetRoll = 0;
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) state.targetPitch = 0;
});

// Real Mobile Hardware Gyroscope (DeviceOrientationEvent)
btnEnableGyro.addEventListener('click', async () => {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm !== 'granted') return;
    }
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      // Neutral reading posture ~35 deg beta
      state.targetRoll = Math.max(-35, Math.min(35, e.gamma));
      state.targetPitch = Math.max(-35, Math.min(48, e.beta - 35));
    });
    btnEnableGyro.textContent = 'Gyro Live';
    btnEnableGyro.classList.add('active');
  } catch (_) {}
});

// 60 FPS Spring Physics & Visual Feedback Loop
function animate() {
  if (state.commitCooldown > 0) state.commitCooldown--;

  // Spring damping interpolation
  state.roll += (state.targetRoll - state.roll) * 0.2;
  state.pitch += (state.targetPitch - state.pitch) * 0.2;

  // 1. Card Transform (Roll -25° -> -6° rotation, Pitch -25° -> 103% scale)
  const translateX = (state.roll / 25) * 34;
  const rotateDeg = (state.roll / 25) * 6;
  const forwardRatio = Math.max(0, Math.min(1, -state.pitch / 25));
  const scale = 1 + forwardRatio * 0.03;

  activeCard.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

  // Illuminate + circle when tilting forward toward Pin (-25°)
  const isPinned = DECK[state.index].pinned || forwardRatio > 0.75;
  btnPin.classList.toggle('is-active', isPinned);

  // 2. Fan & Sweep Adjacent Cards (-8°, -4°, +4°, +8°)
  const fanCards = fanLayer.querySelectorAll('.fan-card');
  fanCards.forEach((el) => {
    const baseAngle = parseFloat(el.dataset.angle);
    if (state.fanActive) {
      el.style.opacity = '0.92';
      el.style.transform = `translate3d(${(translateX * 0.7).toFixed(1)}px, 0, 0) rotate(${(baseAngle + rotateDeg * 0.8).toFixed(2)}deg) scale(0.96)`;
    } else {
      el.style.opacity = '0';
      el.style.transform = 'rotate(0deg) scale(0.95)';
    }
  });

  // 3. Off-Card Edge Glows & Temporary Pills
  const leftRatio = Math.max(0, Math.min(1, -state.roll / 25));
  const rightRatio = Math.max(0, Math.min(1, state.roll / 25));
  const backRatio = Math.max(0, Math.min(1, state.pitch / 40));

  glowLeft.style.opacity = leftRatio.toFixed(2);
  glowRight.style.opacity = rightRatio.toFixed(2);
  glowTop.style.opacity = forwardRatio.toFixed(2);

  pillKeep.style.opacity = leftRatio > 0.35 ? leftRatio.toFixed(2) : '0';
  pillKeep.style.transform = `translateX(${(-8 + leftRatio * 8).toFixed(1)}px)`;

  pillArchive.style.opacity = rightRatio > 0.35 ? rightRatio.toFixed(2) : '0';
  pillArchive.style.transform = `translateX(${(8 - rightRatio * 8).toFixed(1)}px)`;

  pillPin.style.opacity = forwardRatio > 0.35 ? forwardRatio.toFixed(2) : '0';
  pillPin.style.transform = `translate(-50%, ${(-6 + forwardRatio * 6).toFixed(1)}px)`;

  pillUndo.style.opacity = backRatio > 0.45 ? backRatio.toFixed(2) : '0';
  pillUndo.style.transform = `translate(-50%, ${(6 - backRatio * 6).toFixed(1)}px)`;

  // 4. Threshold Commits (-25° Keep, +25° Archive, -25° Pin, +40° Undo)
  if (state.roll <= -25) commitAction('keep');
  else if (state.roll >= 25) commitAction('archive');
  else if (state.pitch <= -25) commitAction('pin');
  else if (state.pitch >= 40) commitAction('undo');

  // 5. Sensor Pad Puck & Telemetry
  const puckX = 50 + (state.roll / 35) * 42;
  const puckY = 50 + (state.pitch / 48) * 42;
  gyroPuck.style.left = `${puckX}%`;
  gyroPuck.style.top = `${puckY}%`;

  telemetryReadout.textContent = `ROLL: ${state.roll.toFixed(1)}° · PITCH: ${state.pitch.toFixed(1)}° · ${state.fanActive ? 'FAN BATCH (3x)' : 'SINGLE'}`;

  requestAnimationFrame(animate);
}

renderCard();
requestAnimationFrame(animate);
