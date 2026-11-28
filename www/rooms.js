function buildRoomProps(group, CELL) {
  const rust = new THREE.MeshStandardMaterial({ color: 0x3b2820, metalness: 0.65, roughness: 0.65 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x291d16, roughness: 0.9 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x787a75, roughness: 0.95 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.6, transparent: true, opacity: 0.75 });

  function addDetailedBed(gx, gz, rot = 0) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 2.15), rust); frame.position.y = 0.45; g.add(frame);
    const matt = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.22, 2.0), cloth); matt.position.y = 0.58; g.add(matt);
    const blank = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 1.35), cloth); blank.position.set(0, 0.68, 0.25); blank.rotation.z = 0.04; g.add(blank);
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.38), pillowMat); pil.position.set(0, 0.72, -0.68); pil.rotation.x = 0.18; g.add(pil);
    [-1.02, 1.02].forEach(z => {
      [-0.54, 0.54].forEach(x => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05), rust); post.position.set(x, 0.52, z); g.add(post); });
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.12), rust); bar.rotation.z = Math.PI/2; bar.position.set(0, 0.98, z); g.add(bar);
      for (let bx = -0.36; bx <= 0.36; bx += 0.18) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55), rust); rod.position.set(bx, 0.7, z); g.add(rod); }
    });
    g.position.set(gx * CELL, 0, gz * CELL); g.rotation.y = rot; group.add(g);
  }
  function addNightstand(gx, gz) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.55), wood); body.position.y = 0.36; g.add(body);
    g.position.set(gx * CELL, 0, gz * CELL); group.add(g);
  }
  function addDesk(gx, gz, rot = 0) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.85), wood); top.position.y = 0.82; g.add(top);
    [[-0.75,-0.35],[0.75,-0.35],[-0.75,0.35],[0.75,0.35]].forEach(([x,z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.08), rust); l.position.set(x, 0.41, z); g.add(l); });
    g.position.set(gx * CELL, 0, gz * CELL); g.rotation.y = rot; group.add(g);
  }

  addDetailedBed(1.55, 2.35, 0); addNightstand(1.3, 1.45);
  addDetailedBed(8.5, 1.65, 0); addNightstand(7.8, 1.45);
  addDesk(2.2, 6.4, Math.PI / 2); addDesk(3.5, 7.6, 0);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 12), glass); jar.position.set(3.5 * CELL, 1.15, 7.6 * CELL); group.add(jar);
  addDesk(7.2, 6.5, 0);

  const l1 = new THREE.PointLight(0xd6d3d1, 2.2, 12); l1.position.set(2.2 * CELL, 2.9, 2.2 * CELL); group.add(l1);
  const l2 = new THREE.PointLight(0xef4444, 3.2, 11); l2.position.set(7.5 * CELL, 2.9, 2.2 * CELL); group.add(l2);
  return [l1, l2];
}
