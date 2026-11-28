window.onerror = function(m, s, l) { document.getElementById("msg").innerText = "ERR L" + l + ": " + m; };
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x030407, 0.11);
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 32);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(window.innerWidth, window.innerHeight); document.body.appendChild(renderer.domElement);
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
function makeTex(isFl) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = isFl ? '#14171c' : '#262322'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) { const v = 18 + Math.floor(Math.random() * 38); g.fillStyle = `rgb(${v},${v},${v+2})`; g.fillRect(Math.random()*256, Math.random()*256, 2, 2); }
  if (!isFl) {
    for (let y = 0; y < 256; y += 32) { const off = (y / 32) % 2 ? 32 : 0; for (let x = -32; x < 256; x += 64) { g.fillStyle = Math.random() > 0.4 ? '#362d29' : '#2b2421'; g.fillRect(x + off + 2, y + 2, 60, 28); } }
    for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(10,10,12,0.8)'; g.lineWidth = 1.5; g.beginPath(); let cx = Math.random()*256, cy = Math.random()*256; g.moveTo(cx, cy); for (let s = 0; s < 5; s++) { cx += (Math.random()-0.5)*28; cy += Math.random()*24; g.lineTo(cx, cy); } g.stroke(); }
  } else { g.strokeStyle = '#0b0d10'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (isFl) t.repeat.set(8, 8); return t;
}
const { wt: wTex, wn: wNor, ft: fTex, fn: fNor } = buildPlasterTextures();
const wallMat = new THREE.MeshStandardMaterial({ map: wTex, normalMap: wNor, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.92, metalness: 0.08 });
const floorMat = new THREE.MeshStandardMaterial({ map: fTex, normalMap: fNor, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.88 });
const ceilMat = new THREE.MeshStandardMaterial({ map: wTex, normalMap: wNor, color: 0x64605a, roughness: 0.95 }), pipeMat = new THREE.MeshStandardMaterial({ color: 0x451a03, metalness: 0.75, roughness: 0.45 });
scene.add(new THREE.AmbientLight(0x334155, 0.75));
const flash = new THREE.SpotLight(0xfef3c7, 42, 24, Math.PI / 4.2, 0.55, 1.3), fTarg = new THREE.Object3D();
scene.add(flash); scene.add(fTarg); flash.target = fTarg; let flashOn = true;
function toggleFlash() { initAudio(); flashOn = !flashOn; flash.intensity = flashOn ? 42 : 0; document.getElementById('flashBtn').style.opacity = flashOn ? '1' : '0.4'; tone(600, 300, 0.05, 0.08); }
const MAP = ["11111111111","10001000001","1000D000001","10001000001","11D11111D11","10000100001","10000D00001","10000100001","10000100002","11111111111"]; let roomLamps = [];
const CELL = 3.2; let levelGroup = new THREE.Group(); scene.add(levelGroup); let keyMeshes = [], exitDoor = null, stalker = null;
function buildStalker() {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x18181b }), skin = new THREE.MeshStandardMaterial({ color: 0x9ca3af }), hair = new THREE.MeshStandardMaterial({ color: 0x09090b });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 1.15, 8), dark); torso.position.y = 1.25; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), skin); head.position.y = 2.02; g.add(head);
  const hMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.75, 10, 1, true), hair); hMesh.position.set(0, 1.82, -0.02); g.add(hMesh);
  const eye = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.03), eye); e1.position.set(-0.07, 2.03, 0.19); g.add(e1);
  const e2 = new THREE.Mesh(new THREE.SphereGeometry(0.03), eye); e2.position.set(0.07, 2.03, 0.19); g.add(e2);
  const aL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.05), skin); aL.position.set(-0.32, 1.25, 0.15); aL.rotation.x = -0.35; g.add(aL);
  const aR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.05), skin); aR.position.set(0.32, 1.25, 0.25); aR.rotation.x = -0.6; g.add(aR);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.45), pipeMat); pipe.position.set(0.34, 0.72, 0.45); pipe.rotation.x = 0.55; g.add(pipe); return g;
}
let crouch = false; function toggleCrouch() { crouch = !crouch; document.getElementById('crouchBtn').style.opacity = crouch ? '1' : '0.5'; }
let lvl = 1, keysFound = 0, yaw = -Math.PI / 2, pitch = 0, px = CELL * 1.5, pz = CELL * 1.5, over = false, won = false;
function initLevel() {
  scene.remove(levelGroup); levelGroup = new THREE.Group(); scene.add(levelGroup);
  keyMeshes = []; keysFound = 0; over = false; won = false; px = CELL * 1.5; pz = CELL * 1.5; yaw = -Math.PI / 2; pitch = 0;
  const sz = MAP.length * CELL, fl = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), floorMat), cl = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), ceilMat);
  fl.rotation.x = -Math.PI / 2; fl.position.set(sz/2, 0, sz/2); levelGroup.add(fl); cl.rotation.x = Math.PI / 2; cl.position.set(sz/2, 3.2, sz/2); levelGroup.add(cl);
  const box = new THREE.BoxGeometry(CELL, 3.2, CELL), colGeo = new THREE.BoxGeometry(0.35, 3.2, 0.35);
  for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[r].length; c++) {
    if (MAP[r][c] === '1') { const w = new THREE.Mesh(box, wallMat); w.position.set((c+0.5)*CELL, 1.6, (r+0.5)*CELL); levelGroup.add(w); if ((r+c)%2===0) { const p = new THREE.Mesh(colGeo, pipeMat); p.position.set((c+0.5)*CELL, 1.6, (r+0.5)*CELL); levelGroup.add(p); } }
    if (MAP[r][c] === '2') { exitDoor = new THREE.Mesh(new THREE.BoxGeometry(CELL*0.85, 2.8, 0.3), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7 })); exitDoor.position.set((c+0.5)*CELL, 1.4, (r+0.5)*CELL); levelGroup.add(exitDoor); }
  }
  [[1,9],[5,1],[7,9]].forEach(([r, c]) => { const k = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4 })); k.position.set((c+0.5)*CELL, 1.1, (r+0.5)*CELL); levelGroup.add(k); keyMeshes.push(k); });
  roomLamps = buildRoomProps(levelGroup, CELL); buildDoors(levelGroup, MAP, CELL); stalker = buildStalker(); stalker.position.set(CELL * 5.5, 0, CELL * 7.5); levelGroup.add(stalker);
  document.getElementById('lvl').innerText = lvl; document.getElementById('keys').innerText = '0/3'; document.getElementById('status').innerText = 'ИЩИ ЭНЕРГО-КЛЮЧИ'; document.getElementById('msg').innerText = 'Собери 3 ключа и найди зелёный шлюз!';
}
let joyX = 0, joyY = 0, joyId = null, lookId = null, lastLX = 0, lastLY = 0;
const jb = document.getElementById('joyBase'), js = document.getElementById('joyStick');
jb.addEventListener('touchstart', e => { initAudio(); joyId = e.changedTouches[0].identifier; }, { passive: true });
jb.addEventListener('touchmove', e => { for (let t of e.changedTouches) if (t.identifier === joyId) { const rc = jb.getBoundingClientRect(), dx = t.clientX - (rc.left + 55), dy = t.clientY - (rc.top + 55), d = Math.min(36, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); joyX = (Math.cos(a) * d) / 36; joyY = (Math.sin(a) * d) / 36; js.style.transform = `translate(${Math.cos(a)*d}px, ${Math.sin(a)*d}px)`; } }, { passive: true });
jb.addEventListener('touchend', e => { for (let t of e.changedTouches) if (t.identifier === joyId) { joyId = null; joyX = joyY = 0; js.style.transform = ''; } });
window.addEventListener('touchstart', e => { initAudio(); for (let t of e.changedTouches) if (t.clientX > window.innerWidth * 0.35 && lookId === null) { lookId = t.identifier; lastLX = t.clientX; lastLY = t.clientY; } }, { passive: true });
window.addEventListener('touchmove', e => { for (let t of e.changedTouches) if (t.identifier === lookId) { yaw -= (t.clientX - lastLX) * 0.0055; pitch = Math.max(-0.6, Math.min(0.6, pitch - (t.clientY - lastLY) * 0.004)); lastLX = t.clientX; lastLY = t.clientY; } }, { passive: true });
window.addEventListener('touchend', e => { for (let t of e.changedTouches) if (t.identifier === lookId) lookId = null; });
function canWalk(nx, nz) { for (let dx of [-0.55, 0.55]) for (let dz of [-0.55, 0.55]) { const c = Math.floor((nx + dx) / CELL), r = Math.floor((nz + dz) / CELL); if (!MAP[r] || MAP[r][c] === '1') return false; if (MAP[r][c] === 'D') { const d = doors.find(x => x.r===r && x.c===c); if (d && !d.open) return false; } } return true; }
function openModal(ic, ti, su, w) { over = true; won = w; document.getElementById('mIcon').innerText = ic; document.getElementById('mTitle').innerText = ti; document.getElementById('mSub').innerText = su; document.getElementById('mBtn').innerText = w ? `🚀 Сектор ${lvl + 1}` : '🔄 Попробовать снова'; document.getElementById('modal').style.display = 'flex'; }
function nextAction() { document.getElementById('modal').style.display = 'none'; if (won) lvl++; initLevel(); }
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); const dt = Math.min(0.05, clock.getDelta()), t = clock.getElapsedTime();
  if (!over) {
    const mv = Math.hypot(joyX, joyY) > 0.15, spd = 4.2 * dt, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const mx = (fx * -joyY + rx * joyX) * spd, mz = (fz * -joyY + rz * joyX) * spd;
    if (canWalk(px + mx, pz)) px += mx; if (canWalk(px, pz + mz)) pz += mz;
    if (mv) { stepT += dt; if (stepT > 0.42) { stepT = 0; playStep(); } }
    camera.position.set(px, (crouch ? 0.95 : 1.65) + (mv ? Math.sin(t * 11) * 0.06 : 0), pz);
    camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch;
    flash.position.copy(camera.position); fTarg.position.set(px + fx * 6, 1.55 + Math.sin(pitch) * 6, pz + fz * 6);
    keyMeshes.forEach(k => { if (k.visible) { k.rotation.y += 2.5 * dt; if (Math.hypot(px - k.position.x, pz - k.position.z) < 1.15) { k.visible = false; keysFound++; tone(520, 980, 0.25, 0.15); document.getElementById('keys').innerText = `${keysFound}/3`; if (keysFound === 3) { document.getElementById('status').innerText = 'БЕГИ К ШЛЮЗУ!'; document.getElementById('msg').innerText = 'Все ключи собраны! Шлюз открыт!'; } } } });
    if (keysFound === 3 && exitDoor && Math.hypot(px - exitDoor.position.x, pz - exitDoor.position.z) < 1.8) { tone(520, 980, 0.3, 0.18); openModal('🚪', `Сектор ${lvl} пройден!`, 'Вы выбрались из бункера!', true); }
    const dist = Math.hypot(px - stalker.position.x, pz - stalker.position.z), stSpd = (dist < (crouch ? 3.5 : (flashOn ? 11 + lvl : 5.5)) ? 2.1 + lvl * 0.25 : 1.1) * dt, ang = Math.atan2(px - stalker.position.x, pz - stalker.position.z);
    if (canWalk(stalker.position.x + Math.sin(ang) * stSpd, stalker.position.z)) stalker.position.x += Math.sin(ang) * stSpd;
    if (canWalk(stalker.position.x, stalker.position.z + Math.cos(ang) * stSpd)) stalker.position.z += Math.cos(ang) * stSpd;
    stalker.rotation.y = ang; doors.forEach(d => { d.pivot.rotation.y += (d.targetRot - d.pivot.rotation.y) * 0.14; }); roomLamps.forEach((l, i) => { l.intensity = Math.sin(t * (14 + i * 5)) > -0.7 ? 2.8 : 0.3; }); stalker.position.y = Math.abs(Math.sin(t * 6)) * 0.08;
    if (dist < 8) { beatT += dt; if (beatT > Math.max(0.28, dist * 0.11)) { beatT = 0; playBeat(); if (Math.random() < 0.35) playScareSound(); } }
    document.getElementById('vig').style.boxShadow = dist < 7 ? `inset 0 0 ${Math.round((7 - dist) * 22)}px rgba(220,38,38,0.85)` : 'none';
    if (dist < 1.05) { playScareSound(); tone(220, 65, 0.7, 0.4, 'sawtooth'); openModal('👁️', 'ОНО НАШЛО ТЕБЯ', 'Совет: выключай фонарик (🔦), когда существо близко!', false); }
  }
  renderer.render(scene, camera);
}
initLevel(); animate();
