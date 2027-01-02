// LOD pools rewrite a contiguous prefix each time. Never transfer the unused
// capacity, and replace pending ranges if a mesh was culled before upload.
function publishInstances(mesh, count, extra) {
  mesh.count = count;
  mesh.visible = count > 0;
  if (!count) return;
  const update = attribute => {
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  };
  update(mesh.instanceMatrix);
  if (mesh.instanceColor) update(mesh.instanceColor);
  if (extra) update(extra);
}
