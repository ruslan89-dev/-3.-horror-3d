let actx = null, masterGain = null, noiseBuffer = null, isMuted = false, audioReady = false;
let stepT = 0, beatT = 0, scareCooldown = 0;

function initAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    masterGain = actx.createGain();
    masterGain.gain.value = isMuted ? 0 : 0.9;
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
  if (masterGain) masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.9, actx.currentTime, 0.04);
  const btn = document.getElementById('muteBtn');
  if (btn) btn.innerText = isMuted ? '🔇' : '🔊';
}
function startDarkAmbient() {
  const now = actx.currentTime;
  const osc1 = actx.createOscillator(), osc2 = actx.createOscillator();
  osc1.type = 'sawtooth'; osc1.frequency.value = 41.2;
  osc2.type = 'sine'; osc2.frequency.value = 43.8;
  const filter = actx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 135; filter.Q.value = 4.5;
  const lfo = actx.createOscillator(), lfoGain = actx.createGain();
  lfo.type = 'sine'; lfo.frequency.value = 0.14;
  lfoGain.gain.value = 65;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
  const droneGain = actx.createGain();
  droneGain.gain.value = 0.32;
  osc1.connect(filter); osc2.connect(filter);
  filter.connect(droneGain); droneGain.connect(masterGain);
  osc1.start(now); osc2.start(now); lfo.start(now);
}
