// Berlin Life — Rest: things that cost nothing while you cannot see them, or while they do not move.
// three.js works out the place of every object in the scene before each picture, also of hidden ones and of things that never move. Below ground that was most of the work.
const AGAIN = 2000;

/** A group that is skipped completely while it is hidden (visible = false), with everything in it. */
export function sleeper(group) {
  const place = group.updateMatrixWorld; let slept = true;
  group.updateMatrixWorld = function (force) { if (!this.visible) { slept = true; return; } place.call(this, force || slept); slept = false; };
  return group;
}
/** Nothing in this group ever moves by itself: placed once, and again when it is moved or shown again. Something new in it is noticed at once, deep inside it within two seconds. Animated things do not belong in it. */
export function still(group) {
  const place = group.updateMatrixWorld, was = group.matrix.clone(); let next = 0;
  group.traverse(o => { if (o !== group) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  group.addEventListener('childadded', () => { next = 0; });
  group.updateMatrixWorld = function (force) {
    if (!this.visible) { next = 0; return; } this.updateMatrix(); const now = performance.now(); if (!force && now < next && this.matrix.equals(was)) return;
    next = now + AGAIN + (this.id % 16) * 60; was.copy(this.matrix); place.call(this, true);
  };
  return group;
}
