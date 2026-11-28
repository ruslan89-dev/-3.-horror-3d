function buildPlasterTextures() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#6b685e'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 45000; i++) {
    const v = 50 + Math.floor(Math.random() * 65);
    g.fillStyle = `rgba(${v},${v-3},${v-10},0.45)`; g.fillRect(Math.random()*1024, Math.random()*1024, 2, 2);
  }
  for (let p = 0; p < 18; p++) {
    const px = 80 + Math.random()*860, py = 80 + Math.random()*860, rw = 85 + Math.random()*130, rh = 45 + Math.random()*85;
    g.save(); g.beginPath();
    for (let a = 0; a < Math.PI*2; a += 0.35) {
      const r = 0.72 + Math.random()*0.4, x = px + Math.cos(a)*rw*r, y = py + Math.sin(a)*rh*r;
      a === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.closePath(); g.fillStyle = '#171311'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#33302b'; g.stroke(); g.clip();
    for (let by = py - rh; by < py + rh; by += 26) {
      const off = (Math.floor(by/26) % 2) * 32;
      for (let bx = px - rw - 32; bx < px + rw; bx += 64) {
        g.fillStyle = Math.random() > 0.4 ? '#523429' : '#3d261d';
        g.fillRect(bx + off + 2, by + 2, 60, 22);
      }
    }
    g.restore();
  }
  for (let i = 0; i < 28; i++) {
    g.strokeStyle = 'rgba(20,18,16,0.85)'; g.lineWidth = 2; g.beginPath();
    let cx = Math.random()*1024, cy = Math.random()*1024; g.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) { cx += (Math.random()-0.5)*55; cy += Math.random()*45; g.lineTo(cx, cy); }
    g.stroke();
  }
  const wt = new THREE.CanvasTexture(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.anisotropy = 8;

  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 512; const fg = fc.getContext('2d');
  fg.fillStyle = '#2a2e30'; fg.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) { const v = 22 + Math.floor(Math.random()*42); fg.fillStyle = `rgb(${v},${v+2},${v+4})`; fg.fillRect(Math.random()*512, Math.random()*512, 2, 2); }
  fg.strokeStyle = '#090a0b'; fg.lineWidth = 6;
  for (let i = 0; i <= 512; i += 128) { fg.beginPath(); fg.moveTo(i, 0); fg.lineTo(i, 512); fg.stroke(); fg.beginPath(); fg.moveTo(0, i); fg.lineTo(512, i); fg.stroke(); }
  const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(9, 9); ft.anisotropy = 8;
  return { wt, ft };
}
