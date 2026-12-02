// The golden thread itself: a polyline that runs from the Loom's warp
// point, through every anchor the player has planted, to the shuttle the
// pointer steers. All the slicing geometry lives here.

import { RULES, VIEW } from './config.js';

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  const x = ax + t * dx;
  const y = ay + t * dy;
  return { dist: Math.hypot(px - x, py - y), x, y };
}

export class ThreadWeb {
  constructor() {
    this.anchors = [];
    this.shuttle = { x: 640, y: 300 };
    this.warp = { x: VIEW.width / 2, y: VIEW.loomY - 8 };
  }

  plantAnchor() {
    const anchor = { x: this.shuttle.x, y: this.shuttle.y };
    this.anchors.push(anchor);
    if (this.anchors.length > RULES.maxAnchors) this.anchors.shift();
    return anchor;
  }

  points() {
    return [this.warp, ...this.anchors, this.shuttle];
  }

  segments() {
    const pts = this.points();
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      segs.push({ a, b, length: Math.hypot(b.x - a.x, b.y - a.y) });
    }
    return segs;
  }

  totalLength() {
    return this.segments().reduce((sum, seg) => sum + seg.length, 0);
  }

  nearestAnchorIndex(x, y) {
    let best = -1;
    let bestDist = Infinity;
    this.anchors.forEach((anchor, i) => {
      const d = Math.hypot(anchor.x - x, anchor.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  }

  removeAnchor(index) {
    this.anchors.splice(index, 1);
  }

  clear() {
    this.anchors = [];
  }
}
