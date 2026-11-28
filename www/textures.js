function buildPlasterTextures() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#5c5a52'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const v = 55 + Math.floor(Math.random() * 55);
    g.fillStyle = `rgba(${v},${v-2},${v-8},0.35)`; g.fillRect(Math.random()*512, Math.random()*512, 3, 3);
  }
  for (let i = 0; i < 45; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(35,38,30,0.28)' : 'rgba(115,112,102,0.22)';
    g.beginPath(); g.arc(Math.random()*512, Math.random()*512, 20 + Math.random()*55, 0, Math.PI*2); g.fill();
  }
  for (let p = 0; p < 14; p++) {
    const px = 40 + Math.random()*430, py = 40 + Math.random()*430, rw = 45 + Math.random()*75, rh = 24 + Math.random()*45;
    g.save(); g.beginPath();
    for (let a = 0; a < Math.PI*2; a += 0.4) {
      const r = 0.7 + Math.random()*0.45, x = px + Math.cos(a)*rw*r, y = py + Math.sin(a)*rh*r;
      a === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.closePath(); g.fillStyle = '#1f1a17'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#38352f'; g.stroke(); g.clip();
    for (let by = py - rh; by < py + rh; by += 16) {
      const off = (Math.floor(by/16) % 2) * 18;
      for (let bx = px - rw - 18; bx < px + rw; bx += 36) {
        g.fillStyle = Math.random() > 0.4 ? '#4a332a' : '#3a2720';
        g.fillRect(bx + off + 1, by + 1, 34, 14);
      }
    }
    g.restore();
  }
  const wt = new THREE.CanvasTexture(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping;

  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256; const fg = fc.getContext('2d');
  fg.fillStyle = '#2d3133'; fg.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) { const v = 25 + Math.floor(Math.random()*35); fg.fillStyle = `rgb(${v},${v+2},${v+3})`; fg.fillRect(Math.random()*256, Math.random()*256, 2, 2); }
  fg.strokeStyle = '#0d0f10'; fg.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) { fg.beginPath(); fg.moveTo(i, 0); fg.lineTo(i, 256); fg.stroke(); fg.beginPath(); fg.moveTo(0, i); fg.lineTo(256, i); fg.stroke(); }
  const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(9, 9);
  return { wt, ft };
}
