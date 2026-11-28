let actx = null, droneOn = false, stepT = 0, beatT = 0;
const sfxStep = new Audio('sfx/step.wav');
const sfxDoor = new Audio('sfx/door.wav');
const sfxHeart = new Audio('sfx/heart.wav');

function initAudio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  if (!droneOn) {
    droneOn = true;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = 52; g.gain.value = 0.04;
    o.connect(g); g.connect(actx.destination); o.start();
  }
}
function playStep() {
  const s = sfxStep.cloneNode();
  s.playbackRate = 0.92 + Math.random() * 0.16;
  s.volume = 0.85;
  s.play().catch(() => {});
}
function playDoor() {
  sfxDoor.currentTime = 0;
  sfxDoor.volume = 0.9;
  sfxDoor.play().catch(() => {});
}
function playBeat() {
  sfxHeart.currentTime = 0;
  sfxHeart.volume = 0.95;
  sfxHeart.play().catch(() => {});
}
function playScrape() { playDoor(); }
function tone(f1, f2, dur, vol, type = 'sine') {
  if (!actx) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(Math.min(0.8, vol * 2.2), t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
