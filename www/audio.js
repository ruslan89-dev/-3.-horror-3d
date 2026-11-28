let actx = null, droneOn = false, stepT = 0, beatT = 0;
function initAudio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  if (!droneOn) {
    droneOn = true;
    const o1 = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain();
    o1.type = 'sine'; o1.frequency.value = 55;
    o2.type = 'triangle'; o2.frequency.value = 110.5;
    g.gain.value = 0.06;
    o1.connect(g); o2.connect(g); g.connect(actx.destination);
    o1.start(); o2.start();
  }
}
function playStep() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
  g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.09);
}
function playDoor() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(320, t + 0.25); o.frequency.linearRampToValueAtTime(140, t + 0.45);
  g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.45);
}
function playBeat() {
  if (!actx) return;
  [0, 0.17].forEach((off, i) => {
    const t = actx.currentTime + off, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(i ? 115 : 145, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.13);
    g.gain.setValueAtTime(i ? 0.65 : 0.85, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.13);
  });
}
function playScrape() { playDoor(); }
function tone(f1, f2, dur, vol, type = 'sine') {
  if (!actx) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(Math.min(0.85, vol * 2.5), t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
