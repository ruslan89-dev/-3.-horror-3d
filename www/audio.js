let stepT = 0, beatT = 0, musicStarted = false;
const sfxStep = new Audio('sfx/real_step.ogg');
const sfxDoor = new Audio('sfx/real_door.ogg');
const sfxHeart = new Audio('sfx/heart.wav');
const bgMusic = new Audio('sfx/real_music.ogg');
bgMusic.loop = true; bgMusic.volume = 0.55;

function initAudio() {
  if (!musicStarted) {
    musicStarted = true;
    bgMusic.play().catch(() => { musicStarted = false; });
  }
}
function playStep() {
  const s = sfxStep.cloneNode();
  s.playbackRate = 0.95 + Math.random() * 0.1;
  s.volume = 0.9;
  s.play().catch(() => {});
  setTimeout(() => s.pause(), 450);
}
function playDoor() {
  sfxDoor.currentTime = 0;
  sfxDoor.volume = 0.95;
  sfxDoor.play().catch(() => {});
}
function playBeat() {
  sfxHeart.currentTime = 0;
  sfxHeart.volume = 1.0;
  sfxHeart.play().catch(() => {});
}
function playScrape() { playDoor(); }
function tone() {}
