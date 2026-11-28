let actx = null, masterGain = null, reverbNode = null, noiseBuffer = null, isMuted = false, audioReady = false, stepT = 0, beatT = 0;

function initAudio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = actx.createGain(); masterGain.gain.value = isMuted ? 0 : 0.9; masterGain.connect(actx.destination);

    const sr = actx.sampleRate, len = sr * 2;
    noiseBuffer = actx.createBuffer(1, len, sr);
    const nd = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;

    const rLen = sr * 3.2, rBuf = actx.createBuffer(2, rLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const rd = rBuf.getChannelData(ch);
      for (let i = 0; i < rLen; i++) rd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rLen, 2.4);
    }
    reverbNode = actx.createConvolver(); reverbNode.buffer = rBuf;
    const revGain = actx.createGain(); revGain.gain.value = 0.55;
    reverbNode.connect(revGain); revGain.connect(masterGain);
  }
  if (actx.state === 'suspended') actx.resume();
  if (!audioReady) { audioReady = true; startDarkAmbient(); schedulePianoNote(); scheduleRandomHorror(); }
}

function toggleMute() {
  initAudio(); isMuted = !isMuted;
  if (masterGain) masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.9, actx.currentTime, 0.04);
  const b = document.getElementById('muteBtn'); if (b) b.innerText = isMuted ? '🔇' : '🔊';
}

function startDarkAmbient() {
  const now = actx.currentTime, o1 = actx.createOscillator(), o2 = actx.createOscillator(), f = actx.createBiquadFilter(), lfo = actx.createOscillator(), lg = actx.createGain(), dg = actx.createGain();
  o1.type = 'sawtooth'; o1.frequency.value = 36.7; o2.type = 'triangle'; o2.frequency.value = 55.0;
  f.type = 'lowpass'; f.frequency.value = 115; f.Q.value = 3.5;
  lfo.type = 'sine'; lfo.frequency.value = 0.11; lg.gain.value = 45; lfo.connect(lg); lg.connect(f.frequency);
  dg.gain.value = 0.24; o1.connect(f); o2.connect(f); f.connect(dg); dg.connect(masterGain); dg.connect(reverbNode);
  o1.start(now); o2.start(now); lfo.start(now);
}
function schedulePianoNote() {
  const notes = [293.66, 311.13, 349.23, 415.30, 440.00, 587.33, 622.25];
  setTimeout(() => {
    if (actx && actx.state === 'running' && !isMuted) {
      const t = actx.currentTime, freq = notes[Math.floor(Math.random() * notes.length)];
      const o1 = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter();
      o1.type = 'triangle'; o1.frequency.value = freq;
      o2.type = 'sine'; o2.frequency.value = freq * 1.006;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(260, t + 2.8);
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0008, t + 3.2);
      o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(masterGain); g.connect(reverbNode);
      o1.start(t); o2.start(t); o1.stop(t + 3.2); o2.stop(t + 3.2);
    }
    schedulePianoNote();
  }, 2400 + Math.random() * 3200);
}
function scheduleRandomHorror() {
  setTimeout(() => {
    if (actx && actx.state === 'running' && !isMuted) Math.random() > 0.45 ? playMetalCreak() : playDistantThud();
    scheduleRandomHorror();
  }, 8000 + Math.random() * 7000);
}
function playMetalCreak() {
  const t = actx.currentTime, src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
  src.buffer = noiseBuffer; bp.type = 'bandpass'; bp.Q.value = 14;
  bp.frequency.setValueAtTime(620 + Math.random()*300, t); bp.frequency.linearRampToValueAtTime(1450 + Math.random()*500, t + 0.9); bp.frequency.linearRampToValueAtTime(480, t + 1.6);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.35); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
  src.connect(bp); bp.connect(g); g.connect(reverbNode); src.start(t); src.stop(t + 1.6);
}
function playDistantThud() {
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(26, t + 0.75);
  g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
  o.connect(g); g.connect(reverbNode); o.start(t); o.stop(t + 0.75);
}
function playStep() {
  if (!actx || !noiseBuffer) return;
  const t = actx.currentTime, src = actx.createBufferSource(), lp = actx.createBiquadFilter(), g = actx.createGain();
  src.buffer = noiseBuffer; lp.type = 'lowpass'; lp.frequency.value = 280 + Math.random()*90;
  g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
  src.connect(lp); lp.connect(g); g.connect(masterGain); src.start(t); src.stop(t + 0.11);
}
function playDoor() { if (actx) playMetalCreak(); }
function playBeat() {
  if (!actx) return;
  [0, 0.16].forEach((off, i) => {
    const t = actx.currentTime + off, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(i ? 72 : 92, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.14);
    g.gain.setValueAtTime(i ? 0.35 : 0.48, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 0.14);
  });
}
function playScareSound() {
  initAudio(); const t = actx.currentTime;
  [138.59, 196.0, 207.65, 277.18].forEach(freq => {
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t); o.frequency.linearRampToValueAtTime(freq * 0.88, t + 0.85);
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.28, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    o.connect(g); g.connect(masterGain); g.connect(reverbNode); o.start(t); o.stop(t + 0.85);
  });
}
function playScrape() { playScareSound(); }
function tone() {}
window.addEventListener('click', initAudio, { passive: true });
