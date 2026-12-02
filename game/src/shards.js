// The falling shards: five kinds with their own shapes and habits, their
// spawning, their motion (including the mote that hunts anchors), and the
// moment each one meets the thread, an anchor or the ground. Outcomes are
// reported through an events object the scene wires up.

import { RULES, SHARD_KINDS, VIEW, waveFallSpeed, waveMix } from './config.js';
import { distanceToSegment } from './thread.js';

export function shardShape(rng, kind) {
  const corners = kind === 'splinter' ? 4 : rng.int(5, 7);
  const verts = [];
  for (let i = 0; i < corners; i++) {
    verts.push({ angle: (i / corners) * Math.PI * 2, scale: rng.range(0.78, 1.12) });
  }
  return verts;
}

export class ShardField {
  constructor(rng) {
    this.rng = rng;
    this.shards = [];
    this.resolvedTotal = 0;
  }

  clear() {
    this.shards = [];
  }

  spawn(wave) {
    const kind = this.rng.pickWeighted(waveMix(wave));
    const def = SHARD_KINDS[kind];
    const shard = {
      kind,
      x: this.rng.range(56, VIEW.width - 56),
      y: -44,
      vx: this.rng.range(-14, 14),
      vy: waveFallSpeed(wave) * def.speed * this.rng.range(0.85, 1.22),
      radius: def.radius * this.rng.range(0.9, 1.1),
      hp: def.hp,
      maxHp: def.hp,
      rot: this.rng.range(0, Math.PI * 2),
      rotSpeed: this.rng.range(-0.9, 0.9),
      sway: this.rng.range(0, Math.PI * 2),
      swaySpeed: this.rng.range(0.6, 1.4),
      immune: 0,
      verts: shardShape(this.rng, kind),
      fillColor: def.fill,
      edgeColor: def.edge,
    };
    this.shards.push(shard);
    return shard;
  }

  place(shard) {
    this.shards.push(shard);
    return shard;
  }

  update(dt, web, events) {
    const survivors = [];
    for (const shard of this.shards) {
      if (this.stepShard(dt, shard, web, events)) this.resolvedTotal += 1;
      else survivors.push(shard);
    }
    this.shards = survivors;
  }

  // Returns true when the shard leaves play this frame.
  stepShard(dt, shard, web, events) {
    shard.immune = Math.max(0, shard.immune - dt);
    shard.sway += shard.swaySpeed * dt;
    if (shard.kind === 'mote') this.steerMote(dt, shard, web);
    shard.x += (shard.vx + Math.sin(shard.sway) * 12) * dt;
    shard.y += shard.vy * dt;
    shard.rot += shard.rotSpeed * dt;
    if (shard.x < shard.radius) shard.x = shard.radius;
    if (shard.x > VIEW.width - shard.radius) shard.x = VIEW.width - shard.radius;

    if (shard.kind === 'mote' && this.moteTouchesAnchor(shard, web, events)) return true;
    if (shard.immune <= 0 && this.crossThread(shard, web, events)) return true;
    if (shard.y + shard.radius * 0.55 >= VIEW.groundY) {
      events.land(shard);
      return true;
    }
    return false;
  }

  steerMote(dt, shard, web) {
    const target = web.anchors[web.nearestAnchorIndex(shard.x, shard.y)];
    if (!target) return;
    const dx = target.x - shard.x;
    const dy = target.y - shard.y;
    const dist = Math.hypot(dx, dy) || 1;
    shard.vx += (dx / dist) * 130 * dt;
    shard.vx *= 0.96;
    shard.vy = Math.max(26, shard.vy - 40 * dt) + (dy > 0 ? 12 * dt : 0);
  }

  moteTouchesAnchor(shard, web, events) {
    const index = web.nearestAnchorIndex(shard.x, shard.y);
    if (index < 0) return false;
    const anchor = web.anchors[index];
    if (Math.hypot(anchor.x - shard.x, anchor.y - shard.y) < shard.radius + 13) {
      web.removeAnchor(index);
      events.anchorShattered(anchor, shard);
      return true;
    }
    return false;
  }

  crossThread(shard, web, events) {
    for (const seg of web.segments()) {
      const hit = distanceToSegment(shard.x, shard.y, seg.a.x, seg.a.y, seg.b.x, seg.b.y);
      if (hit.dist >= shard.radius * 0.92) continue;
      shard.hp -= 1;
      if (shard.hp > 0) {
        shard.immune = 0.22;
        shard.vy *= 0.55;
        events.crack(shard, hit);
        return false;
      }
      events.slice(shard, hit, seg.length, Math.atan2(seg.b.y - seg.a.y, seg.b.x - seg.a.x));
      this.tearNearbyAnchor(shard, hit, web, events);
      return true;
    }
    return false;
  }

  tearNearbyAnchor(shard, hit, web, events) {
    const index = web.nearestAnchorIndex(hit.x, hit.y);
    if (index < 0) return;
    const anchor = web.anchors[index];
    if (Math.hypot(anchor.x - hit.x, anchor.y - hit.y) < shard.radius + 18) {
      web.removeAnchor(index);
      events.anchorShattered(anchor, shard);
    }
  }
}
