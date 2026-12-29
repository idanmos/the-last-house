  // Where everything stands is worked out before each picture. Three.js does it for hidden things too, and here most are hidden: the
  // people nobody plays now, with 23 bones each. They wait until they are shown; a move of what holds them is remembered for that moment.
  const plainWorld = THREE.Object3D.prototype.updateMatrixWorld;
  function placeAll(o, force) {
    if (o.matrixAutoUpdate) o.updateMatrix();
    if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; }
    const C = o.children; for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.visible) { if (force) c.matrixWorldNeedsUpdate = true; } else if (c.updateMatrixWorld === plainWorld) placeAll(c, force); else c.updateMatrixWorld(force); } }
  scene.updateMatrixWorld = function (force) { placeAll(this, !!force); };
  humanRoot.updateMatrixWorld = function (force) { if (!this.fresh) placeAll(this, !!force); };
