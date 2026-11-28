function buildPlasterTextures() {
  const loader = new THREE.TextureLoader();
  const prep = (url, rep) => {
    const t = loader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rep > 1) t.repeat.set(rep, rep);
    return t;
  };
  return {
    wt: prep('tex/wall_diff.jpg', 1),
    wn: prep('tex/wall_nor.jpg', 1),
    ft: prep('tex/floor_diff.jpg', 9),
    fn: prep('tex/floor_nor.jpg', 9),
    dt: prep('tex/door_diff.jpg', 1)
  };
}
