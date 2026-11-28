let actx = null, masterGain = null, noiseBuffer = null, isMuted = false, audioReady = false;
let stepT = 0, beatT = 0, scareCooldown = 0;

function initAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    masterGain = actx.createGain();
    masterGain.gain.value = isMuted ? 0 : 0.85;
    masterGain.connect(actx.destination);

    const len = actx.sampleRate * 2;
    noiseBuffer = actx.createBuffer(1, len, actx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  if (actx.state === 'suspended') actx.resume();
  if (!audioReady) {
    audioReady = true;
    startDarkAmbient();
    scheduleRandomHorror();
  }
}

function toggleMute() {
  initAudio();
  isMuted = !isMuted;
  if (masterGain) masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.85, actx.currentTime, 0.04);
  const btn = document.getElementById('muteBtn');
  if (btn) btn.innerText = isMuted ? '🔇' : '🔊';
}

function startDarkAmbient() {
  const now = actx.currentTime;
  const osc1 = actx.createOscillator(), osc2 = actx.createOscillator();
  osc1.type = 'sawtooth'; osc1.frequency.value = 41.2;
  osc2.type = 'sine'; osc2.frequency.value = 43.8;

  const filter = actx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 130; filter.Q.value = 4.5;

  const lfo = actx.createOscillator(), lfoGain = actx.createGain();
  lfo.type = 'sine'; lfo.frequency.value = 0.14;
  lfoGain.gain.value = 65;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency);

  const droneGain = actx.createGain();
  droneGain.gain.value = 0.28;

  osc1.connect(filter); osc2.connect(filter);
  filter.connect(droneGain); droneGain.connect(masterGain);
  osc1.start(now); osc2.start(now); lfo.start(now);
}
function scheduleRandomHorror() {
  const delay = 8000 + Math.random() * 7000;
  setTimeout(() => {
    if (actx && actx.state === 'running' && !isMuted) {
      Math.random() > 0.45 ? playMetalCreak() : playDistantThud();
    }
    scheduleRandomHorror();
  }, delay);
}

function playMetalCreak() {
  const t = actx.currentTime, src = actx.createBufferSource();
  src.buffer = noiseBuffer;
  const bp = actx.createBiquadFilter();
  bp.type = 'bandpass'; bp.Q.value = 14;
  bp.frequency.setValueAtTime(620 + Math.random() * 300, t);
  bp.frequency.linearRampToValueAtTime(1450 + Math.random() * 500, t + 0.9);
  bp.frequency.linearRampToValueAtTime(480, t + 1.6);
  const g = actx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
  src.connect(bp); bp.connect(g); g.connect(masterGain);
  src.start(t); src.stop(t + 1.6);
}

function playDistantThud() {
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(85, t);
  o.frequency.exponentialRampToValueAtTime(26, t + 0.75);
  g.gain.setValueAtTime(0.45, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
  o.connect(g); g.connect(masterGain);
  o.start(t); o.stop(t + 0.75);
}

function playStep() {
  if (!actx || !noiseBuffer) return;
  const t = actx.currentTime, src = actx.createBufferSource();
  src.buffer = noiseBuffer;
  const lp = actx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 280 + Math.random() * 90;
  const g = actx.createGain();
  g.gain.setValueAtTime(0.32, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
  src.connect(lp); lp.connect(g); g.connect(masterGain);
  src.start(t); src.stop(t + 0.11);
}

function playDoor() {
  if (!actx) return;
  playMetalCreak();
}

function playBeat() {
  if (!actx) return;
  [0, 0.16].forEach((off, i) => {
    const t = actx.currentTime + off, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(i ? 72 : 92, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 0.14);
    g.gain.setValueAtTime(i ? 0.35 : 0.48, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(masterGain);
    o.start(t); o.stop(t + 0.14);
  });
}

function playScareSound() {
  initAudio();
  const t = actx.currentTime;
  [138.59, 196.0, 207.65, 277.18].forEach(freq => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.linearRampToValueAtTime(freq * 0.88, t + 0.85);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    o.connect(g); g.connect(masterGain);
    o.start(t); o.stop(t + 0.85);
  });
}

function playScrape() { playScareSound(); }
function tone() {}
window.addEventListener('click', initAudio, { passive: true });
