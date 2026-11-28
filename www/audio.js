let actx = null, droneOn = false, stepT = 0, beatT = 0, noiseBuf = null;
function initAudio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const sr = actx.sampleRate, len = sr * 2;
    noiseBuf = actx.createBuffer(1, len, sr);
    const d = noiseBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; d[i] = (last + 0.04 * w) / 1.04; last = d[i]; d[i] *= 3.5; }
  }
  if (actx.state === 'suspended') actx.resume();
  if (!droneOn && noiseBuf) {
    droneOn = true;
    const src = actx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const flt = actx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 145; flt.Q.value = 2.5;
    const g = actx.createGain(); g.gain.value = 0.55;
    src.connect(flt); flt.connect(g); g.connect(actx.destination); src.start();
  }
}
function playStep() {
  if (!actx || !noiseBuf) return;
  const t = actx.currentTime, src = actx.createBufferSource(); src.buffer = noiseBuf;
  const flt = actx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 420 + Math.random() * 140;
  const g = actx.createGain(); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  src.connect(flt); flt.connect(g); g.connect(actx.destination); src.start(t); src.stop(t + 0.14);
}
function playBeat() {
  if (!actx) return;
  [0, 0.16].forEach((off, i) => {
    const t = actx.currentTime + off, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(i ? 125 : 150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    g.gain.setValueAtTime(i ? 0.65 : 0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.14);
  });
}
function playScrape() {
  if (!actx || !noiseBuf) return;
  const t = actx.currentTime, src = actx.createBufferSource(); src.buffer = noiseBuf;
  const flt = actx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.setValueAtTime(900, t); flt.frequency.linearRampToValueAtTime(2400, t + 0.45); flt.Q.value = 8;
  const g = actx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  src.connect(flt); flt.connect(g); g.connect(actx.destination); src.start(t); src.stop(t + 0.45);
}
function tone(f1, f2, dur, vol, type = 'sine') {
  if (!actx) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(Math.min(0.85, vol * 2.8), t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
