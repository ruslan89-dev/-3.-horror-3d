let doors = [];
function buildDoors(group, MAP, CELL) {
  doors = [];
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.9 });
  const dTex = new THREE.TextureLoader().load('tex/door_diff.jpg'); const doorMat = new THREE.MeshStandardMaterial({ map: dTex, roughness: 0.85, metalness: 0.1 });
  const knobMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.3 });

  for (let r = 1; r < MAP.length - 1; r++) {
    for (let c = 1; c < MAP[r].length - 1; c++) {
      if (MAP[r][c] === 'D') {
        const pivot = new THREE.Group();
        const vert = MAP[r-1][c] === '1' && MAP[r+1][c] === '1';
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(vert ? 0.35 : CELL, 0.4, vert ? CELL : 0.35), frameMat);
        frameTop.position.set((c+0.5)*CELL, 3.0, (r+0.5)*CELL); group.add(frameTop);

        const leaf = new THREE.Mesh(new THREE.BoxGeometry(CELL * 0.92, 2.75, 0.14), doorMat);
        leaf.position.set(CELL * 0.46, 1.38, 0);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07), knobMat);
        knob.position.set(CELL * 0.8, 1.3, 0.1); leaf.add(knob);
        pivot.add(leaf);

        if (vert) {
          pivot.position.set((c+0.5)*CELL, 0, r*CELL + 0.12);
          pivot.rotation.y = -Math.PI / 2;
        } else {
          pivot.position.set(c*CELL + 0.12, 0, (r+0.5)*CELL);
        }
        group.add(pivot);
        doors.push({ r, c, pivot, open: false, baseRot: pivot.rotation.y, targetRot: pivot.rotation.y });
      }
    }
  }
}
function interactDoor() {
  initAudio();
  for (let d of doors) {
    const dx = (d.c + 0.5) * CELL - px, dz = (d.r + 0.5) * CELL - pz;
    if (Math.hypot(dx, dz) < 3.4) {
      d.open = !d.open;
      d.targetRot = d.baseRot + (d.open ? Math.PI / 2.1 : 0);
      playDoor();
      document.getElementById('msg').innerText = d.open ? 'Дверь открыта' : 'Дверь закрыта';
      return;
    }
  }
}
